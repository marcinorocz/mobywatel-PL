#!/usr/bin/env python3
"""Skrypt automatycznej korekty tekstów interfejsu i dokumentacji przez model Bielik."""

from __future__ import annotations

import concurrent.futures
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = ROOT_DIR / ".env"
DEFAULT_REPORT_PATH = Path(
    "/Users/mo/.gemini/antigravity/brain/c7c9b5c9-fff6-4b4e-ad4b-4e38dfbc7d02/scratch/bielik_review_report.md"
)
MODEL_NAME = "speakleash/Bielik-11B-v3.0-Instruct"

SINGLE_CSS_TOKEN_RE = re.compile(
    r"^[a-z0-9:-]+(?:/[0-9]+)?(?:\[[^\]]+\])?$"
)
POLISH_HINT_RE = re.compile(r"[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]|\s+")
NOISE_PREFIXES = (
    "import ",
    "export type",
    "M",
    "http://",
    "https://",
    "./",
    "../",
    "@/",
    "bg-",
    "text-",
    "border-",
    "flex",
    "grid",
    "px-",
    "py-",
)


def load_env(env_path: Path) -> dict[str, str]:
    """Wczytuje zmienne środowiskowe z pliku .env bez wypisywania sekretów."""
    values: dict[str, str] = {}
    if not env_path.exists():
        return values

    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and (
            (value.startswith('"') and value.endswith('"'))
            or (value.startswith("'") and value.endswith("'"))
        ):
            value = value[1:-1]
        values[key] = value
    return values


def looks_like_human_copy(text: str) -> bool:
    """Sprawdza, czy fragment tekstu wygląda na treść dla użytkownika."""
    cleaned = re.sub(r"\s+", " ", text).strip()
    if len(cleaned) < 4:
        return False
    if cleaned.startswith(NOISE_PREFIXES):
        return False
    if re.fullmatch(r"[\d\s.,:%+\-–—/()\[\]PLN]+", cleaned):
        return False
    if "{" in cleaned or "}" in cleaned or "=>" in cleaned or "===" in cleaned:
        return False
    if not re.search(r"[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]{2,}", cleaned):
        return False
    tokens = cleaned.split()
    if all(SINGLE_CSS_TOKEN_RE.match(tok) for tok in tokens) and not re.search(
        r"[ĄĆĘŁŃÓŚŹŻąćęłńóśźż]", cleaned
    ):
        # Krótkie pojedyncze klasy CSS lub identyfikatory techniczne pomijamy.
        if any("-" in tok or "_" in tok for tok in tokens) or len(tokens) <= 3:
            return False
    return bool(POLISH_HINT_RE.search(cleaned) or cleaned.isupper())


def extract_from_html(file_path: Path, rel_path: str) -> list[dict[str, Any]]:
    """Wyciąga widoczne teksty i tytuły z pliku HTML."""
    items: list[dict[str, Any]] = []
    lines = file_path.read_text(encoding="utf-8").splitlines()
    for line_no, line in enumerate(lines, start=1):
        for match in re.finditer(r"<title>(.*?)</title>", line):
            val = match.group(1).strip()
            if val:
                items.append({"loc": f"{rel_path}:{line_no}", "text": val})
        for match in re.finditer(r'content="([^"]+)"', line):
            val = match.group(1).strip()
            if looks_like_human_copy(val):
                items.append({"loc": f"{rel_path}:{line_no}", "text": val})
    return items


def extract_from_ts_or_tsx(file_path: Path, rel_path: str) -> list[dict[str, Any]]:
    """Wyciąga literały tekstowe oraz teksty JSX z plików TypeScript i TSX."""
    items: list[dict[str, Any]] = []
    seen_per_line: set[tuple[int, str]] = set()
    lines = file_path.read_text(encoding="utf-8").splitlines()

    for line_no, line in enumerate(lines, start=1):
        stripped = line.strip()
        if (
            not stripped
            or stripped.startswith("//")
            or stripped.startswith("*")
            or stripped.startswith("/*")
            or stripped.startswith("import ")
        ):
            continue

        # Pomijamy linie będące wyłącznie deklaracją className.
        line_without_classname = re.sub(r'className="[^"]*"', "", line)
        line_without_classname = re.sub(r"className=\{[^}]*\}", "", line_without_classname)
        line_without_classname = re.sub(r'\sd="[^"]*"', "", line_without_classname)

        candidates: list[str] = []
        # Literały w pojedynczych i podwójnych cudzysłowach.
        for pattern in (r"'([^'\\]{3,})'", r'"([^"\\]{3,})"'):
            for match in re.finditer(pattern, line_without_classname):
                candidates.append(match.group(1))

        # Tekst pomiędzy znacznikami JSX w obrębie jednej linii lub na końcu linii.
        for match in re.finditer(r">([^<>{}]{3,})<", line_without_classname):
            candidates.append(match.group(1))

        # Czysty tekst w linii JSX (bez znaczników i kodu JS).
        if not any(tok in stripped for tok in ("<", ">", "{", "}", "=", ";", "(", ")")):
            if not stripped.endswith(","):
                candidates.append(stripped)

        for cand in candidates:
            normalized = re.sub(r"\s+", " ", cand).strip()
            if not looks_like_human_copy(normalized):
                continue
            key = (line_no, normalized)
            if key in seen_per_line:
                continue
            seen_per_line.add(key)
            items.append({"loc": f"{rel_path}:{line_no}", "text": normalized})

    return items


def extract_from_markdown(file_path: Path, rel_path: str) -> list[dict[str, Any]]:
    """Wyciąga nagłówki z dokumentacji Markdown do kontroli wielkości liter."""
    items: list[dict[str, Any]] = []
    lines = file_path.read_text(encoding="utf-8").splitlines()
    for line_no, line in enumerate(lines, start=1):
        stripped = line.strip()
        if stripped.startswith("#"):
            heading = stripped.lstrip("#").strip()
            if heading and looks_like_human_copy(heading):
                items.append({"loc": f"{rel_path}:{line_no}", "text": heading})
    return items


def collect_texts() -> list[dict[str, Any]]:
    """Zbiera kandydatów do przeglądu językowego z interfejsu oraz dokumentacji."""
    collected: list[dict[str, Any]] = []

    index_html = ROOT_DIR / "index.html"
    if index_html.exists():
        collected.extend(extract_from_html(index_html, "index.html"))

    for rel_str in (
        "src/lib/workspace-data.ts",
        "src/lib/personas.ts",
        "src/lib/scenarios-a2ui.ts",
    ):
        path = ROOT_DIR / rel_str
        if path.exists():
            collected.extend(extract_from_ts_or_tsx(path, rel_str))

    comp_dir = ROOT_DIR / "src" / "components"
    if comp_dir.exists():
        for path in sorted(comp_dir.rglob("*.tsx")):
            if path.name.startswith("._"):
                continue
            rel_str = path.relative_to(ROOT_DIR).as_posix()
            collected.extend(extract_from_ts_or_tsx(path, rel_str))

    for md_name in ("README.md", "ARCHITECTURE.md", "CONTRIBUTING.md", "SECURITY.md"):
        md_path = ROOT_DIR / md_name
        if md_path.exists():
            collected.extend(extract_from_markdown(md_path, md_name))

    return collected


def call_bielik(
    base_url: str,
    api_key: str,
    batch: list[dict[str, Any]],
) -> tuple[list[dict[str, str]], str]:
    """Wysyła paczkę tekstów do Bielika na CloudFerro Sherlock."""
    endpoint = base_url.rstrip("/") + "/chat/completions"

    system_prompt = (
        "Jesteś starszym redaktorem języka polskiego oraz audytorem tekstów w administracji cyfrowej.\n"
        "Otrzymasz listę fragmentów z interfejsu i dokumentacji projektu mObywatel-PL.\n"
        "Zasady korekty:\n"
        "1. Obowiązuje polski sentence case: wielką literą wyłącznie pierwszy wyraz zdania lub etykiety, nazwy własne (np. mObywatel-PL, Polska, Sejm RP, Bielik, PLLuM, EUDI) oraz uznane akronimy i standardy (AI, API, PII, PESEL, PIN, QR, PDF, SD-JWT, eIDAS 2.0, WCAG 2.2 AA, RODO, UODO, COI, OECD, CEPiK, UFG, PCC-3, CRPO, OPO-1, ZUS, GUS, UE, NFC).\n"
        "2. Zlikwiduj angielski Title Case (pisanie kolejnych wyrazów wielką literą, np. 'Jedno Okienko' -> 'Jedno okienko', 'Tryb Seniora' -> 'Tryb seniora', 'Odporny, Suwerenny, Dla Wszystkich' -> 'odporny, suwerenny, dla wszystkich') oraz zbędne zapisy CAŁYMI WIELKIMI LITERAMI (np. 'OFFLINE' -> 'Brak sieci').\n"
        "3. Zastąp nienaturalne anglicyzmy, kalki i potocyzmy (np. 'benchmark', 'apki', '1-klikowy', 'Auto P2P', 'Selective Disclosure', 'Share Car', 'Multisharing', 'Myinfo') poprawną, zwięzłą polszczyzną urzędowo-produktową, chyba że nazwa własna zagranicznej usługi jest przywołana wyłącznie jako przykład źródłowy.\n"
        "4. Zachowaj bez zmian wszystkie liczby, procenty, kwoty, daty oraz parametry techniczne.\n"
        "5. Jeśli tekst jest już poprawny w 100%, pomiń go.\n"
        "6. Zwróć wyłącznie poprawny JSON będący tablicą obiektów o kluczach: loc, oryg, propozycja, powod. Bez tekstu przed i po JSON-ie."
    )

    user_payload = json.dumps(batch, ensure_ascii=False, indent=2)
    payload = {
        "model": MODEL_NAME,
        "temperature": 0.15,
        "max_tokens": 2200,
        "messages": [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": (
                    "Przeanalizuj poniższą paczkę tekstów i zwróć wyłącznie JSON-ową tablicę poprawek "
                    "(pomiń pozycje całkowicie poprawne):\n\n" + user_payload
                ),
            },
        ],
    }

    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=60) as resp:
        raw_body = resp.read().decode("utf-8")

    data = json.loads(raw_body)
    content = (
        data.get("choices", [{}])[0]
        .get("message", {})
        .get("content", "")
        .strip()
    )

    # Usunięcie ewentualnych bloków kodu Markdown wokół JSON-a.
    fenced = re.sub(r"^```(?:json)?\s*|\s*```$", "", content, flags=re.MULTILINE).strip()
    try:
        parsed = json.loads(fenced)
        if isinstance(parsed, list):
            clean_rows: list[dict[str, str]] = []
            for row in parsed:
                if isinstance(row, dict) and row.get("loc") and row.get("propozycja"):
                    clean_rows.append(
                        {
                            "loc": str(row.get("loc", "")),
                            "oryg": str(row.get("oryg", "")),
                            "propozycja": str(row.get("propozycja", "")),
                            "powod": str(row.get("powod", "")),
                        }
                    )
            return clean_rows, content
    except json.JSONDecodeError:
        pass

    return [], content


def main() -> int:
    """Uruchamia ekstrakcję tekstów i audyt przez model Bielik."""
    env = load_env(ENV_PATH)
    base_url = env.get("LLM_BASE_URL") or os.environ.get("LLM_BASE_URL", "")
    api_key = env.get("LLM_API_KEY") or os.environ.get("LLM_API_KEY", "")

    if not base_url or not api_key:
        print("Błąd: brak konfiguracji LLM_BASE_URL lub LLM_API_KEY w pliku .env.", file=sys.stderr)
        return 1

    items = collect_texts()
    if not items:
        print("Błąd: nie znaleziono tekstów do analizy.", file=sys.stderr)
        return 1

    report_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_REPORT_PATH
    report_path.parent.mkdir(parents=True, exist_ok=True)

    batch_size = 24
    all_suggestions: list[dict[str, str]] = []
    raw_fallbacks: list[tuple[int, str]] = []
    batches = [items[i : i + batch_size] for i in range(0, len(items), batch_size)]
    total_batches = len(batches)

    print(
        f"Zebrano {len(items)} fragmentów tekstu. Wysyłanie w {total_batches} paczkach do {MODEL_NAME}...",
        flush=True,
    )

    def run_batch(pair: tuple[int, list[dict[str, Any]]]) -> tuple[int, list[dict[str, str]], str]:
        batch_num, batch = pair
        suggestions, raw_text = call_bielik(base_url, api_key, batch)
        return batch_num, suggestions, raw_text

    results_by_batch: dict[int, tuple[list[dict[str, str]], str]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        futures = [
            executor.submit(run_batch, (idx + 1, batch))
            for idx, batch in enumerate(batches)
        ]
        try:
            for future in concurrent.futures.as_completed(futures):
                batch_num, suggestions, raw_text = future.result()
                results_by_batch[batch_num] = (suggestions, raw_text)
                print(
                    f"Paczka {batch_num}/{total_batches}: propozycje poprawek = {len(suggestions)}",
                    flush=True,
                )
        except urllib.error.HTTPError as exc:
            print(f"Błąd HTTP: {exc.code}", file=sys.stderr, flush=True)
            return 2
        except Exception as exc:
            print(f"Błąd połączenia: {exc}", file=sys.stderr, flush=True)
            return 2

    for batch_num in sorted(results_by_batch):
        suggestions, raw_text = results_by_batch[batch_num]
        if suggestions:
            all_suggestions.extend(suggestions)
        elif raw_text and raw_text != "[]":
            raw_fallbacks.append((batch_num, raw_text))

    lines: list[str] = [
        "# Raport korekty językowej przez model Bielik-11B-v3.0-Instruct",
        "",
        f"- Przeskanowanych fragmentów: {len(items)}",
        f"- Liczba paczek: {total_batches}",
        f"- Zgłoszonych propozycji poprawek: {len(all_suggestions)}",
        "",
        "| Lokalizacja | Oryginał | Propozycja | Powód |",
        "| --- | --- | --- | --- |",
    ]

    for row in all_suggestions:
        loc = row["loc"].replace("|", "\\|")
        oryg = row["oryg"].replace("|", "\\|")
        prop = row["propozycja"].replace("|", "\\|")
        powod = row["powod"].replace("|", "\\|")
        lines.append(f"| `{loc}` | {oryg} | {prop} | {powod} |")

    if raw_fallbacks:
        lines.extend(["", "## Odpowiedzi niesformatowane jako JSON", ""])
        for batch_num, raw_text in raw_fallbacks:
            lines.append(f"### Paczka {batch_num}")
            lines.append("")
            lines.append("```text")
            lines.append(raw_text)
            lines.append("```")
            lines.append("")

    report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Zapisano raport korekty w: {report_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
