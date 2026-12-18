from pathlib import Path
import base64, json
p=Path(__file__).parent; predecessor=p.parent/'outfit-v09'
m=json.loads((predecessor/'manifest.json').read_text())
files={'master':m['master']['file'],'tee':m['tee']['asset']['file'],'denim':m['denim']['asset']['file'],**{k:v['asset']['file'] for k,v in m['shoes'].items()},'contactSource':m['contactSource']['file']}
def uri(f):return 'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode()
sources={k:uri(predecessor/'assets'/v) for k,v in files.items()}
thumbs={f.stem:uri(f) for f in (p/'thumbs').glob('*.png')}
s=(p/'template.html').read_text()
replacements={'RENDERER':(predecessor/'render.js').read_text(),'CORE':(p/'core.js').read_text(),'STORAGE':(p/'storage.js').read_text(),'APP':(p/'app.js').read_text(),'MANIFEST':json.dumps(m,separators=(',',':')),'SOURCES':json.dumps(sources,separators=(',',':')),'THUMBS':json.dumps(thumbs,separators=(',',':'))}
for k,v in replacements.items():
 assert '/*'+k+'*/' in s
 s=s.replace('/*'+k+'*/',v)
(p/'Wardrobe-Personal-Studio-v0.10.html').write_text(s)
