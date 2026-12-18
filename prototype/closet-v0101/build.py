from pathlib import Path
import base64,json
p=Path(__file__).parent
def uri(f):
 return 'data:image/'+('jpeg' if f.suffix=='.jpg' else 'png')+';base64,'+base64.b64encode(f.read_bytes()).decode()
previews={f.stem:uri(f) for f in sorted((p/'previews').glob('*.jpg'))}
thumbs={f.stem:uri(f) for f in sorted((p/'thumbs').glob('*.png'))}
assert len(previews)==8 and len(thumbs)==6
s=(p/'template.html').read_text()
for k,v in {'FALLBACK':previews['runner-0-0'],'CORE':(p/'core.js').read_text(),'STORAGE':(p/'storage.js').read_text(),'APP':(p/'app.js').read_text(),'PREVIEWS':json.dumps(previews,separators=(',',':')),'THUMBS':json.dumps(thumbs,separators=(',',':'))}.items():
 assert '/*'+k+'*/' in s
 s=s.replace('/*'+k+'*/',v)
(p/'Wardrobe-Personal-Studio-v0.10.1.html').write_text(s)
