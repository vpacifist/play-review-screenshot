"""Package only runtime extension files; no local dumps, tests, or dependencies."""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf8'))
version = manifest['version']
files = ['manifest.json', 'background.js', 'content.js']
files += sorted(set(manifest['icons'].values()))
for name in files:
    assert (ROOT / name).is_file(), name
out = ROOT / 'dist'
out.mkdir(exist_ok=True)
target = out / f'play-review-screenshot-{version}.zip'
with ZipFile(target, 'w', compression=ZIP_STORED) as archive:
    for name in sorted(files):
        info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        info.create_system = 3  # Stable ZIP metadata on Windows and Unix.
        info.compress_type = ZIP_STORED  # Avoid zlib-version differences.
        info.external_attr = 0o100644 << 16
        data = (ROOT / name).read_bytes()
        if name.endswith(('.js', '.json')):
            data = data.replace(b'\r\n', b'\n')
        archive.writestr(info, data)
digest = hashlib.sha256(target.read_bytes()).hexdigest()
(out / f'{target.name}.sha256').write_text(f'{digest}  {target.name}\n', encoding='ascii')
print(target.name)
print(f'SHA256 {digest}')
