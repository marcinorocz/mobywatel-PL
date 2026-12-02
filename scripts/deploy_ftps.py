#!/usr/bin/env python3
"""
Skrypt bezpiecznego wdrożenia FTPS i rozpakowania paczki wyłącznie do podkatalogu mobywatel/
na serwerze home.pl (docelowo: https://orocz.com/ai/mobywatel/).

Zasady bezpieczeństwa:
- Sekrety (config.php z kluczem LLM_API_KEY) nigdy nie trafiają do pliku deploy_bundle.zip.
- Skrypt pracuje wyłącznie w zdalnym katalogu mobywatel/ i nie modyfikuje plików nadrzędnej platformy orocz.com/ai.
- Blok finally gwarantuje usunięcie zdalnych plików tymczasowych (deploy_bundle.zip oraz _extract_*.php).
"""

from __future__ import annotations

import ftplib
import io
import json
import os
import secrets
import ssl
import sys
import urllib.request
import zipfile
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
OAAS_ENV_FALLBACK = Path("/Users/mo/Documents/antigravity/oaas_platform/.env")

HTACCESS_DENY = (
    "Options -Indexes\n"
    "<IfModule mod_authz_core.c>\n    Require all denied\n</IfModule>\n"
    "<IfModule !mod_authz_core.c>\n    Order Deny,Allow\n    Deny from all\n</IfModule>\n"
)


def parse_env_file(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.exists():
        return values
    with path.open("r", encoding="utf-8") as handle:
        for raw_line in handle:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            values[key.strip()] = val.strip().strip("'\"")
    return values


def load_env(path: Path) -> dict[str, str]:
    env = parse_env_file(path)
    # Zapasowy odczyt danych dostępowych FTP z projektu nadrzędnego orocz.com/ai, jeśli nie ma ich lokalnie.
    fallback_env = parse_env_file(OAAS_ENV_FALLBACK)
    for ftp_key in ("HOMEPL_FTP_SERVER", "HOMEPL_FTP_USERNAME", "HOMEPL_FTP_PASSWORD", "HOMEPL_FTP_PORT"):
        if not env.get(ftp_key) and fallback_env.get(ftp_key):
            env[ftp_key] = fallback_env[ftp_key]

    for key in (
        "HOMEPL_FTP_SERVER",
        "HOMEPL_FTP_USERNAME",
        "HOMEPL_FTP_PASSWORD",
        "HOMEPL_FTP_PORT",
        "MOBYWATEL_PUBLIC_URL",
        "LLM_BASE_URL",
        "LLM_MODEL",
        "LLM_API_KEY",
    ):
        os_val = os.environ.get(key, "").strip()
        if os_val:
            env[key] = os_val
    return env


def make_zip(source_dir: Path, output_zip: Path) -> None:
    print(f"==> Pakowanie katalogu {source_dir} do {output_zip}...")
    with zipfile.ZipFile(output_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, _, files in os.walk(source_dir):
            for file_name in files:
                if file_name.startswith("._") or file_name == ".DS_Store":
                    continue
                full_path = Path(root) / file_name
                rel_path = full_path.relative_to(source_dir)
                if (
                    rel_path.name in {"config.php", "rate_limits.json"}
                    or rel_path.suffix in {".sqlite", ".jsonl", ".log"}
                ):
                    continue
                zf.write(full_path, rel_path.as_posix())


def build_php_config_bytes(env: dict[str, str]) -> bytes:
    cfg_payload = {
        "LLM_BASE_URL": env.get("LLM_BASE_URL", "https://api-sherlock.cloudferro.com/openai/v1"),
        "LLM_MODEL": env.get("LLM_MODEL", "speakleash/Bielik-11B-v3.0-Instruct"),
        "LLM_API_KEY": env.get("LLM_API_KEY", ""),
    }
    json_str = json.dumps(cfg_payload, ensure_ascii=False)
    escaped = json_str.replace("\\", "\\\\").replace("'", "\\'")
    php_code = (
        "<?php\n"
        "declare(strict_types=1);\n"
        f"return json_decode('{escaped}', true) ?: [];\n"
    )
    return php_code.encode("utf-8")


def ensure_dir(ftps: ftplib.FTP_TLS, directory: str) -> None:
    try:
        ftps.mkd(directory)
    except Exception:
        pass


def safe_ftps_delete(ftps: ftplib.FTP_TLS | None, remote_name: str) -> None:
    if ftps is None:
        return
    try:
        ftps.delete(remote_name)
    except Exception:
        pass


def _match_hostname_pattern(pattern: str, host: str) -> bool:
    pat = pattern.lower().strip()
    target = host.lower().strip()
    if not pat or not target:
        return False
    if "*" not in pat:
        return pat == target
    if not pat.startswith("*.") or pat.count("*") != 1:
        return False
    suffix = pat[1:]
    if "." not in suffix[1:] or not target.endswith(suffix):
        return False
    prefix = target[: -len(suffix)]
    return bool(prefix) and "." not in prefix


def _verify_cert_hostname(cert: dict[str, object] | None, host: str) -> None:
    if not cert:
        raise ssl.SSLCertVerificationError(f"Brak certyfikatu serwera dla hosta {host}.")

    sans = [
        value
        for kind, value in cert.get("subjectAltName", ())  # type: ignore[union-attr]
        if kind == "DNS" and isinstance(value, str)
    ]
    candidates = list(sans)
    if not candidates:
        for rdn in cert.get("subject", ()):  # type: ignore[union-attr]
            for key, value in rdn:
                if key == "commonName" and isinstance(value, str):
                    candidates.append(value)

    if not any(_match_hostname_pattern(pat, host) for pat in candidates):
        raise ssl.SSLCertVerificationError(
            f"Nazwa hosta {host} nie pasuje do certyfikatu serwera ({candidates})."
        )


class CompatHomePlFTPTLS(ftplib.FTP_TLS):
    """Wariant FTPS dla serwerów Pure-FTPd (home.pl), które zrywają handshake przy SNI / TLS 1.3."""

    def auth(self) -> str:
        if isinstance(self.sock, ssl.SSLSocket):
            raise ValueError("Połączenie już korzysta z warstwy TLS.")
        resp = self.voidcmd("AUTH TLS")
        self.sock = self.context.wrap_socket(self.sock, server_hostname=None)
        _verify_cert_hostname(self.sock.getpeercert(), self.host)
        self.file = self.sock.makefile(mode="r", encoding=self.encoding)
        return resp

    def ntransfercmd(self, cmd: str, rest: int | None = None) -> tuple[object, int | None]:
        conn, size = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            session = self.sock.session if isinstance(self.sock, ssl.SSLSocket) else None
            conn = self.context.wrap_socket(conn, server_hostname=None, session=session)
        return conn, size


def open_ftps_connection(host: str, port: int, user: str, password: str) -> ftplib.FTP_TLS:
    try:
        ftps = ftplib.FTP_TLS(timeout=60)
        ftps.connect(host, port)
        ftps.login(user, password)
        ftps.prot_p()
        return ftps
    except ssl.SSLEOFError:
        compat_ctx = ssl.create_default_context()
        compat_ctx.check_hostname = False
        compat_ctx.verify_mode = ssl.CERT_REQUIRED
        compat_ctx.maximum_version = ssl.TLSVersion.TLSv1_2
        ftps = CompatHomePlFTPTLS(context=compat_ctx, timeout=60)
        ftps.connect(host, port)
        ftps.login(user, password)
        ftps.prot_p()
        return ftps


def main() -> None:
    env = load_env(BASE_DIR / ".env")
    host = env.get("HOMEPL_FTP_SERVER", "")
    user = env.get("HOMEPL_FTP_USERNAME", "")
    password = env.get("HOMEPL_FTP_PASSWORD", "")
    port = int(env.get("HOMEPL_FTP_PORT", "21"))
    public_url = env.get("MOBYWATEL_PUBLIC_URL", "https://orocz.com/ai/mobywatel").rstrip("/")

    if not all([host, user, password]):
        print("Błąd: brak danych dostępowych FTPS (HOMEPL_FTP_SERVER/USERNAME/PASSWORD).")
        sys.exit(1)

    dist_dir = BASE_DIR / "dist"
    bundle_path = BASE_DIR / "deploy_bundle.zip"

    if not dist_dir.exists():
        print(f"Błąd: brak katalogu {dist_dir}. Najpierw uruchom: npm run build")
        sys.exit(1)

    storage_dir = dist_dir / "api" / "storage"
    storage_dir.mkdir(parents=True, exist_ok=True)
    (storage_dir / ".htaccess").write_text(HTACCESS_DENY, encoding="utf-8")

    dist_config = storage_dir / "config.php"
    if dist_config.exists():
        dist_config.unlink()

    make_zip(dist_dir, bundle_path)
    config_bytes = build_php_config_bytes(env)

    one_time_token = secrets.token_hex(32)
    extractor_filename = f"_extract_{secrets.token_hex(8)}.php"

    extractor_php = f"""<?php
declare(strict_types=1);
$expected = '{one_time_token}';
$provided = (string) ($_SERVER['HTTP_X_DEPLOY_TOKEN'] ?? '');
if ($provided === '' || !hash_equals($expected, $provided)) {{
    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'Brak dostępu']);
    exit;
}}
$targetDir = __DIR__;
$zipFile = $targetDir . '/deploy_bundle.zip';
if (!is_file($zipFile)) {{
    http_response_code(404);
    echo json_encode(['status' => 'error', 'message' => 'Brak archiwum deploy_bundle.zip']);
    exit;
}}
$zip = new ZipArchive();
if ($zip->open($zipFile) !== true) {{
    @unlink($zipFile);
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Nie można otworzyć archiwum']);
    exit;
}}
$zip->extractTo($targetDir);
$zip->close();
@unlink($zipFile);
@unlink(__FILE__);

header('Content-Type: application/json; charset=UTF-8');
echo json_encode([
    'status' => 'success',
    'target' => 'mobywatel',
    'unpacked_at' => gmdate('Y-m-d H:i:s'),
]);
"""

    ftps: ftplib.FTP_TLS | None = None
    print(f"==> Łączenie z FTPS {host}:{port} jako {user}...")
    try:
        ftps = open_ftps_connection(host, port, user, password)

        ensure_dir(ftps, "mobywatel")
        ftps.cwd("mobywatel")
        print(f"==> Zdalny katalog roboczy: {ftps.pwd()}")

        ensure_dir(ftps, "api")
        ensure_dir(ftps, "api/storage")

        ftps.storbinary("STOR api/storage/.htaccess", io.BytesIO(HTACCESS_DENY.encode("utf-8")))
        ftps.storbinary("STOR api/storage/config.php", io.BytesIO(config_bytes))

        print(f"==> Wysyłanie {bundle_path.name} ({bundle_path.stat().st_size} bajtów)...")
        with bundle_path.open("rb") as bundle_fh:
            ftps.storbinary(f"STOR {bundle_path.name}", bundle_fh)

        ftps.storbinary(f"STOR {extractor_filename}", io.BytesIO(extractor_php.encode("utf-8")))

        extract_url = f"{public_url}/{extractor_filename}"
        print(f"==> Rozpakowywanie na serwerze: {extract_url}")
        req = urllib.request.Request(
            extract_url,
            headers={"X-Deploy-Token": one_time_token, "User-Agent": "MobywatelPLDeployer/1.0"},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            print(f"Odpowiedź serwera ({resp.status}): {resp.read().decode('utf-8')}")

        ftps.storbinary("STOR api/storage/.htaccess", io.BytesIO(HTACCESS_DENY.encode("utf-8")))
        print(f"==> Wdrożenie zakończone pomyślnie pod adresem {public_url}/")

    except Exception as exc:
        print(f"Błąd podczas wdrożenia FTPS: {exc}")
        sys.exit(1)
    finally:
        if ftps is not None:
            safe_ftps_delete(ftps, bundle_path.name)
            safe_ftps_delete(ftps, extractor_filename)
            try:
                ftps.quit()
            except Exception:
                pass
        if bundle_path.exists():
            bundle_path.unlink()


if __name__ == "__main__":
    main()
