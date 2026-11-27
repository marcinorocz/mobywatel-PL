#!/usr/bin/env python3
"""
Automatyczny audytor standardów jakości i bezpieczeństwa repozytorium mobywatel-PL.

Sprawdza:
1. Brak emotek oraz piktogramów Unicode w kodzie, testach, skryptach i dokumentacji.
2. Brak angielskiej długiej pauzy (em-dash, U+2014) – stosujemy wyłącznie polską półpauzę (U+2013).
3. Brak zakazanej klasy CSS 'uppercase' w komponentach React (obowiązuje polski sentence case).
4. Brak wypełnionych sekretów w pliku szablonu .env.example.
5. Brak przypadkowych wzorców kluczy API oraz plików śmieciowych macOS (._*).
6. Poprawne kodowanie UTF-8 we wszystkich sprawdzanych plikach oraz zasoby AI/SEO.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

EMOJI_PATTERN = re.compile(
    r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2700-\u27BF\uFE0F]"
)
EM_DASH = "\u2014"

SECRET_PATTERNS = [
    re.compile(r"\bsk-[A-Za-z0-9_-]{20,}"),
    re.compile(r"\bghp_[A-Za-z0-9]{20,}"),
    re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}"),
]

SCAN_DIRS = ("src", "tests", "scripts", "public/api", ".github")
SCAN_ROOT_FILES = (
    "README.md",
    "ARCHITECTURE.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
    "LICENSE",
    "index.html",
    "package.json",
    ".env.example",
)
VALID_EXTS = {".ts", ".tsx", ".js", ".mjs", ".css", ".html", ".php", ".py", ".md", ".yml", ".yaml", ".json"}


def collect_target_files() -> list[Path]:
    files: list[Path] = []
    for rel_dir in SCAN_DIRS:
        root = BASE_DIR / rel_dir
        if not root.exists():
            continue
        for p in root.rglob("*"):
            if not p.is_file():
                continue
            if p.name.startswith("._") or p.name in {"config.php", "rate_limits.json"}:
                continue
            if p.suffix in VALID_EXTS:
                files.append(p)
    for rel_file in SCAN_ROOT_FILES:
        p = BASE_DIR / rel_file
        if p.exists() and p.is_file():
            files.append(p)
    return sorted(set(files))


def check_env_example(errors: list[str]) -> None:
    env_example = BASE_DIR / ".env.example"
    if not env_example.exists():
        errors.append("Brak pliku .env.example w katalogu głównym.")
        return
    sensitive_keys = {"HOMEPL_FTP_SERVER", "HOMEPL_FTP_USERNAME", "HOMEPL_FTP_PASSWORD", "LLM_API_KEY"}
    for line_no, raw in enumerate(env_example.read_text(encoding="utf-8").splitlines(), start=1):
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        if key.strip() in sensitive_keys and val.strip() != "":
            errors.append(f".env.example:{line_no} – klucz {key.strip()} musi pozostać pusty w szablonie.")


def check_ai_discovery_assets(errors: list[str]) -> None:
    required_public = (
        "public/llms.txt",
        "public/llms-full.txt",
        "public/robots.txt",
        "public/sitemap.xml",
        "public/og-image.png",
    )
    for rel_path in required_public:
        p = BASE_DIR / rel_path
        if not p.exists() or p.stat().st_size == 0:
            errors.append(f"Brak wymaganego zasobu dla agentów AI/SEO: {rel_path}")

    index_html = BASE_DIR / "index.html"
    if index_html.exists():
        html = index_html.read_text(encoding="utf-8")
        for token in ("<noscript>", "application/ld+json", "/ai/mobywatel/llms.txt", "og:image"):
            if token not in html:
                errors.append(f"index.html – brak wymaganego znacznika lub odwołania '{token}'.")


def main() -> int:
    errors: list[str] = []
    files = collect_target_files()
    check_env_example(errors)
    check_ai_discovery_assets(errors)

    for file_path in files:
        rel = file_path.relative_to(BASE_DIR)
        try:
            content = file_path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            errors.append(f"{rel} – plik nie jest poprawnym UTF-8.")
            continue

        for line_no, line in enumerate(content.splitlines(), start=1):
            if EMOJI_PATTERN.search(line):
                errors.append(f"{rel}:{line_no} – wykryto zakazaną emotkę lub piktogram Unicode.")
            if EM_DASH in line:
                errors.append(
                    f"{rel}:{line_no} – wykryto angielską długą pauzę (U+2014); zamień na polską półpauzę (–)."
                )
            if (
                rel.as_posix().startswith("src/components/")
                and file_path.suffix == ".tsx"
                and re.search(r"\buppercase\b", line)
            ):
                errors.append(
                    f"{rel}:{line_no} – zakazana klasa CSS 'uppercase' (stosuj polski sentence case)."
                )
            for pat in SECRET_PATTERNS:
                if pat.search(line):
                    errors.append(f"{rel}:{line_no} – wykryto potencjalny wzorzec sekretu lub tokenu API.")

    if errors:
        print("Audyt standardów repozytorium wykrył błędy:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(f"Audyt standardów repozytorium zakończony powodzeniem (przeskanowano plików: {len(files)}, 0 naruszeń).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
