from pathlib import Path
import base64,json
p=Path(__file__).parent
m=json.loads((p/'manifest.json').read_text())
files={'master':m['master']['file'],'tee':m['tee']['asset']['file'],'denim':m['denim']['asset']['file'],**{k:v['asset']['file'] for k,v in m['shoes'].items()},'jacket':m['jacket']['asset']['file'],'cap':m['cap']['asset']['file']}
sources={k:'data:image/png;base64,'+base64.b64encode((p/'assets'/f).read_bytes()).decode() for k,f in files.items()}
s=(p/'viewer-template.html').read_text().replace('/*CORE*/',(p/'render.js').read_text()).replace('/*MANIFEST*/',json.dumps(m,separators=(',',':'))).replace('/*SOURCES*/',json.dumps(sources,separators=(',',':')))
(p/'Wardrobe-Layering-Pilot.html').write_text(s)
