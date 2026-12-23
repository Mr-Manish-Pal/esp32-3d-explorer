"""
extra_script.py  -  runs automatically on every `pio run` (PlatformIO pre-script).

What it does
------------
Takes everything inside  web/   (your website source, easy to edit)
and writes a gzip-compressed copy into  data/  (<name>.gz).
PlatformIO's "Upload Filesystem Image" then flashes the  data/  folder into the ESP32.

Why gzip?  three.min.js is ~600 KB; gzipped it is ~150 KB. Faster to load over Wi-Fi
and the ESP32 flash stays mostly free.  The browser decompresses it (Content-Encoding: gzip).

You never edit data/ by hand - edit web/ and re-run "Upload Filesystem Image".
"""
Import("env")  # noqa: F821  (provided by PlatformIO / SCons)

import gzip
import shutil
from pathlib import Path

PROJECT = Path(env["PROJECT_DIR"])  # noqa: F821
WEB = PROJECT / "web"
DATA = PROJECT / "data"


def build_data():
    if not WEB.exists():
        print("[extra_script] web/ folder not found - skipping")
        return
    # start clean so deleted files do not stay in the flash image
    if DATA.exists():
        shutil.rmtree(DATA)
    DATA.mkdir(parents=True)

    total_in = total_out = 0
    for src in sorted(WEB.rglob("*")):
        if not src.is_file():
            continue
        rel = src.relative_to(WEB)
        dst = DATA / (str(rel) + ".gz")
        dst.parent.mkdir(parents=True, exist_ok=True)
        raw = src.read_bytes()
        # mtime=0 -> identical output on every run (no needless re-flash diffs)
        with open(dst, "wb") as fh:
            with gzip.GzipFile(filename="", mode="wb", fileobj=fh, compresslevel=9, mtime=0) as gz:
                gz.write(raw)
        total_in += len(raw)
        total_out += dst.stat().st_size
        print("[extra_script] gzip %-28s %7d -> %7d bytes" % (rel, len(raw), dst.stat().st_size))
    print("[extra_script] web/ %d KB  ->  data/ %d KB (flash image content)" % (total_in // 1024, total_out // 1024))


build_data()
