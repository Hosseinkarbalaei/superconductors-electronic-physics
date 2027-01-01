"""Reproducible packaging of the public-edition source and ready ZIPs."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import hashlib,json
r=Path(__file__).resolve().parent
def sha(data):return hashlib.sha256(data).hexdigest()
deny={'node_modules','__pycache__','.git','app.bundle.js','embedded.js','speaker-measure.html','speaker-print.html','Superconductivity-Quantum-Matter.html','sc_reference','package_safe.py'}
def pack(name,files):
 out=r.parent/name
 entries={p.relative_to(r).as_posix():{'sha256':sha(p.read_bytes()),'bytes':p.stat().st_size} for p in files}
 with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=6) as z:
  for n in sorted(entries):
   i=ZipInfo(n,date_time=(2027,1,1,0,0,0));i.compress_type=ZIP_DEFLATED;i.create_system=3;i.external_attr=0o100644<<16
   z.writestr(i,(r/n).read_bytes(),compresslevel=6)
  i=ZipInfo('MANIFEST.json',date_time=(2027,1,1,0,0,0));i.compress_type=ZIP_DEFLATED
  z.writestr(i,json.dumps({'entrypoint':'index.html','edition':'public','files':entries},indent=2))
 with ZipFile(out) as z:
  assert z.testzip() is None
  for n,e in entries.items(): assert sha(z.read(n))==e['sha256']
 print(name,out.stat().st_size,sha(out.read_bytes()),len(entries)+1)
ready=['index.html','Superconductivity-Speaker-Script.pdf','README.md','README.fa.md','LICENSE','LICENSE-SCOPE.md','docs/ASSET-LICENSES.md','docs/RELEASE-NOTES.md','assets/documentary/manifest.json','docs/media/mission.jpg','docs/media/meissner.jpg']
files=[p for p in r.rglob('*') if p.is_file() and not any(x in deny for x in p.relative_to(r).parts)]
pack('Superconductivity-Public-Offline.zip',[r/x for x in ready])
pack('Superconductivity-Public-Source.zip',files)
