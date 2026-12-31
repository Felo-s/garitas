#!/usr/bin/env python3
"""
Consulta los tiempos de espera de CBP para las garitas de Mexicali
(Calexico East / Calexico West) usando el feed RSS público de bwt.cbp.gov.

Solo usa la biblioteca estándar de Python y usa certifi como respaldo TLS opcional.
Uso:
    python3 garitas_mexicali.py            # imprime los tiempos actuales
    python3 garitas_mexicali.py --json     # salida en JSON
"""
import html
import json
import re
import ssl
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime

try:
    import certifi
except ImportError:
    certifi = None

# Feed de todos los puertos (ver feed documentado en bwt.cbp.gov).
FEED_URL = "https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250301"  # Calexico - East
FEED_URLS = (
    FEED_URL,
    "https://bwt.cbp.gov/api/bwtrss/rssbyportnum/HTML/ALL/250302",  # Calexico - West
)
TARGETS = ("Calexico",)  # East y West son las garitas de Mexicali
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) garitas-mexicali-script/0.1"


def fetch_feed(url: str = FEED_URL, timeout: int = 30) -> bytes:
    req = urllib.request.Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "application/rss+xml, application/xml, text/xml, */*",
    })

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read()
    except urllib.error.HTTPError:
        raise
    except urllib.error.URLError as first_error:
        # Python 3.12 en Windows puede no encontrar la cadena de certificados
        # completa. certifi ofrece una cadena pública mantenida, sin desactivar
        # la verificación SSL.
        if certifi is None:
            raise

        context = ssl.create_default_context(cafile=certifi.where())
        with urllib.request.urlopen(req, timeout=timeout, context=context) as resp:
            return resp.read()


def strip_html(text: str) -> str:
    text = re.sub(r"<br\s*/?>", "\n", text or "", flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"[ \t]+", " ", html.unescape(text)).strip()


def parse_items(xml_bytes: bytes):
    # El feed a veces trae un "\" suelto antes de </channel>; lo limpiamos.
    raw = xml_bytes.decode("utf-8", errors="replace").replace("<\\channel>", "</channel>")
    raw = raw.replace("<\\/channel>", "</channel>")
    root = ET.fromstring(raw.encode("utf-8"))
    for item in root.iter("item"):
        title = (item.findtext("title") or "").strip()
        desc_element = item.find("description")
        if desc_element is None:
            desc = ""
        else:
            desc = strip_html(ET.tostring(desc_element, encoding="unicode", method="html"))
        yield title, desc


def filter_mexicali(items):
    for title, desc in items:
        if any(t.lower() in title.lower() for t in TARGETS):
            yield {"garita": title, "detalle": desc}


def main():
    as_json = "--json" in sys.argv
    try:
        rows = []
        for feed_url in FEED_URLS:
            data = fetch_feed(feed_url)
            rows.extend(filter_mexicali(parse_items(data)))
    except (urllib.error.URLError, urllib.error.HTTPError, ssl.SSLError) as exc:
        print(f"Error al consultar el feed de CBP: {exc}", file=sys.stderr)
        return 1
    if as_json:
        print(json.dumps({
            "consultado": datetime.now().isoformat(timespec="minutes"),
            "fuente": FEED_URL,
            "garitas": rows,
        }, ensure_ascii=False, indent=2))
        return
    print(f"Consulta: {datetime.now():%Y-%m-%d %H:%M}  (CBP actualiza cada hora)")
    if not rows:
        print("No se encontraron garitas de Calexico en el feed.")
    for r in rows:
        print(f"\n== {r['garita']} ==\n{r['detalle']}")


if __name__ == "__main__":
    sys.exit(main())
