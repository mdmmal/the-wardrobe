"""Opt-in, pinned model candidate. Never downloads or copies user data."""
import hashlib,json
from pathlib import Path
LAB=Path(__file__).parent/'vision-lab'
PINNED={
 'models/u2netp.onnx': ('309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8',4574861),
 'runtime/ort.wasm.min.mjs': ('c21d9c326d453a4a61398270c804d5979e118540597cb0c07f7b3d64e6098234',53725),
 'runtime/ort-wasm-simd-threaded.mjs': ('30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3',24738),
 'runtime/ort-wasm-simd-threaded.wasm': ('4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d',14848852)}
def sha(b):return hashlib.sha256(b).hexdigest()
def pack():
 runtime=LAB/'node_modules'/'onnxruntime-web'
 if json.loads((runtime/'package.json').read_text())['version']!='1.31.1':raise ValueError('Wrong pinned runtime version')
 files={}
 for name,(digest,size) in PINNED.items():
  path=runtime/'dist'/Path(name).name if name.startswith('runtime/') else LAB/name
  b=path.read_bytes()
  if len(b)!=size or sha(b)!=digest:raise ValueError('Vision bytes do not match pin: '+name)
  files[name]=b
 for name in ['pin.mjs','foreground.mjs','worker.mjs','client.mjs']:
  files[name]=(LAB/name).read_bytes()
 files['preview.mjs']=(LAB.parent/'vision-preview.mjs').read_bytes()
 digests={k:sha(v) for k,v in files.items()}
 ident=sha(json.dumps(digests,sort_keys=True,separators=(',',':')).encode())
 prefix='vision/'+ident+'/'
 return {'id':ident,'prefix':prefix,'bytes':sum(map(len,files.values())),'digests':{prefix+k:v for k,v in digests.items()}},{prefix+k:v for k,v in files.items()}
