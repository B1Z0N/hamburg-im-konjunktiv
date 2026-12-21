"""Create a portable offline edition. No third-party Python packages needed."""
from pathlib import Path
import hashlib
import unicodedata
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "Hamburg-im-Konjunktiv-Offline.zip"
FOLDER = "Hamburg im Konjunktiv"
files = {
    "Hamburg.html": "Hamburg.html",
    "README.md": "README.md",
    "LICENSE.md": "LICENSE.md",
    "THIRD_PARTY_NOTICES.md": "THIRD_PARTY_NOTICES.md",
    "Liesmich.txt": "docs/Liesmich.txt",
    "docs/Projekte.md": "docs/Projekte.md",
    "docs/Geodaten.md": "docs/Geodaten.md",
    "docs/Glas-am-Kai.png": "docs/Glas-am-Kai.png",
    "docs/Moin-Hamburg.png": "docs/Moin-Hamburg.png",
    "docs/Gondeln-im-Abendlicht.png": "docs/Gondeln-im-Abendlicht.png",
    "docs/Living-Bridge.jpg": "docs/Living-Bridge.jpg",
    "docs/Stadtfuehrer.jpg": "docs/Stadtfuehrer.jpg",
    "public/data/hamburg-osm.json.gz": "public/data/hamburg-osm.json.gz",
    "LICENSES.txt": "dist/LICENSES.txt",
}


def contents(name, path):
    if name != "README.md":
        return path.read_bytes()
    return (ROOT / "docs/Liesmich.txt").read_bytes()


def pack():
    staging = ROOT / ".cache" / OUT.name
    staging.parent.mkdir(exist_ok=True)
    digests = {}
    with zipfile.ZipFile(staging, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=5) as archive:
        for name, src in files.items():
            entry = FOLDER + "/" + unicodedata.normalize("NFC", name)
            data = contents(name, ROOT / src)
            digests[entry] = hashlib.sha256(data).digest()
            archive.writestr(entry, data)
    with zipfile.ZipFile(staging) as archive:
        if set(archive.namelist()) != set(digests):
            raise ValueError("Unvollständiges Archiv")
        for entry, digest in digests.items():
            if hashlib.sha256(archive.read(entry)).digest() != digest:
                raise ValueError("Fehler beim Packen von " + entry)
    staging.replace(OUT)
    print(f"{OUT.name} · {len(files)} geprüfte Dateien · {OUT.stat().st_size/1e6:.1f} MB")


if __name__ == "__main__":
    pack()
