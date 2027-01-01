"""Verify pinned v0.1.0 ZIP and all member hashes; no network or extraction."""
import hashlib,json,sys
from pathlib import Path,PurePosixPath
from zipfile import ZipFile
def verify(p):
    manifest=json.loads((Path(__file__).resolve().parents[1]/'release-manifest.json').read_text())
    data=p.read_bytes(); e=manifest['archives'][p.name]
    assert len(data)==e['bytes'] and hashlib.sha256(data).hexdigest()==e['sha256'],'Archive identity mismatch'
    with ZipFile(p) as z:
        assert z.testzip() is None
        names=z.namelist()
        assert len(set(names))==len(names)
        assert all(not PurePosixPath(n).is_absolute() and '..' not in PurePosixPath(n).parts for n in names)
        members=json.loads(z.read('MANIFEST.json'))['files']
        assert set(names)==set(members)|{'MANIFEST.json'}
        for n,v in members.items():
            b=z.read(n)
            assert len(b)==v['bytes'] and hashlib.sha256(b).hexdigest()==v['sha256'],n
        assert hashlib.sha256(z.read('index.html')).hexdigest()==manifest['offline_html_sha256']
    print(f'{p.name}: SHA-256 + {len(members)} members + HTML verified')
if __name__=='__main__':
    if len(sys.argv)<2:raise SystemExit('Usage: python scripts/verify_release.py path/to/ZIP [other.zip]')
    for f in sys.argv[1:]:verify(Path(f))
