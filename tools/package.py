"""Pack the same self-contained build for local use and GitHub Releases."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
FILES = [ROOT / "dist/Casa-Errada.html", ROOT / "docs/LEIA-ME.txt"]
TARGET = ROOT / "dist/Casa-Errada.zip"


def package():
    contents = {path.name: path.read_bytes() for path in FILES}
    if b"window.__CASA__=" not in contents["Casa-Errada.html"]:
        raise SystemExit("Use npm run build para gerar o HTML completo.")

    # The date on the first page of the journal also makes fresh archives
    # independent of the local file system clock, timezone and permissions.
    temp = TARGET.with_suffix(".tmp")
    with ZipFile(temp, "w") as archive:
        for name, data in contents.items():
            member = ZipInfo(name, (1996, 10, 12, 17, 0, 0))
            member.create_system = 3
            member.external_attr = 0o100644 << 16
            archive.writestr(member, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(temp) as archive:
        if archive.namelist() != list(contents):
            raise ValueError("O conteúdo do pacote mudou.")
        for name, data in contents.items():
            if archive.read(name) != data:
                raise ValueError(f"Falha na leitura de {name}")
    temp.replace(TARGET)
    checksum = sha256(TARGET.read_bytes()).hexdigest()
    print(f"{checksum}  {TARGET.name}")


if __name__ == "__main__":
    package()
