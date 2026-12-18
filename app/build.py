from pathlib import Path
import base64,json
from PIL import Image
from io import BytesIO
p=Path(__file__).parent
root=p.parent/'prototype'
ref=p.parent/'design/approved-v1'
folder=root/'closet-v0101'
def url(data,mime):
 return 'data:'+mime+';base64,'+base64.b64encode(data).decode()
art={f.stem:url(f.read_bytes(),'image/jpeg') for f in (folder/'previews').glob('*.jpg')}
for f in (folder/'thumbs').glob('*.png'):
 im=Image.open(f).convert('RGBA'); bbox=im.getbbox()
 if bbox: im=im.crop(bbox)
 im.thumbnail((500,500))
 out=BytesIO(); im.save(out,format='PNG',optimize=True)
 art[f.stem]=url(out.getvalue(),'image/png')
# Raw archived garment files for larger stage image fidelity; preserve visible fabric, no new art.
# Use the crop region derived from each original alpha channel.
raw=root/'outfit-v09/assets'
for k,n in {'tee':'tee-ecru__worn-cutout.png','denim':'denim-worn-cutout.png','runner':'sneaker-worn-cutout.png','loafer':'loafer-worn-cutout.png'}.items():
 im=Image.open(raw/n).convert('RGBA')
 box={'tee':(249,263,744,780),'denim':(309,694,676,1505),'runner':(295,1400,702,1559),'loafer':(291,1428,697,1578)}[k]
 im=im.crop(box)
 im.thumbnail((700,700))
 out=BytesIO();im.save(out,format='PNG',optimize=True);art[k]=url(out.getvalue(),'image/png')
font=ref/'fonts'
tpl=(ref/'template.html').read_text().replace('Design 03','V1').replace('</head>','<style>:root{--muted:#60635b} [aria-busy=true]{cursor:progress} .storage-status{margin:12px 16px}.art-provenance{position:absolute;bottom:3px;left:3px;right:3px;background:var(--paper);color:var(--ink);padding:3px;font-size:10px;line-height:1.2;text-align:center}.image-error{padding:8px;text-align:center}.flatlay .art{position:relative} .shop-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:start}.shop-grid .art{height:100px;width:100%;aspect-ratio:auto;background:var(--stage);border-radius:10px;overflow:hidden}.shop-grid .label{overflow-wrap:anywhere;line-height:1.3}.shop-target{margin-bottom:18px}.shop-target .target-img{height:205px}.shop-target .shop-copy{padding-bottom:12px}.shop-tools{padding:0 16px 18px;display:grid;gap:8px}.shop-grid .target{outline:1px solid var(--blue);border-radius:10px;padding:3px}.shop-grid .owned-label{font-size:11px;color:var(--muted);line-height:1.25}.shop-target .shop-copy h2{overflow-wrap:anywhere}.photo-box .photo-pick{position:absolute;bottom:10px;right:10px;display:flex;align-items:center;gap:7px;background:var(--white);border-radius:12px;border:1px solid var(--line);padding:10px 13px;font-weight:700;min-height:44px}.photo-box .photo-pick svg{width:20px;height:20px}.look-detail-art{height:280px;min-height:0;aspect-ratio:auto;background:var(--stage)}.look-detail-art .flatlay{padding:8px;gap:4px}.look-tile .meta{overflow-wrap:anywhere}.sheet .row span{overflow-wrap:anywhere}.sheet .btn:focus-visible,.photo-pick:focus-visible{outline:3px solid var(--blue);outline-offset:2px}</style></head>')
for k,n in {'DM':'dm-sans/DMSans_400Regular.ttf','DMB':'dm-sans/DMSans_700Bold.ttf','FRAUNCES':'fraunces/Fraunces_400Regular.ttf'}.items():tpl=tpl.replace('@@'+k+'@@',url((font/n).read_bytes(),'font/ttf'))
tpl=tpl.replace('</head>','<!-- Embedded font licenses:\n'+(font/'dm-sans/OFL.txt').read_text()+'\n'+(font/'fraunces/OFL.txt').read_text()+'\n--></head>')
core=(folder/'core.js').read_text()+'\n'+(folder/'storage.js').read_text()
model='\n'.join((p/f).read_text() for f in ['store.js','backup.js','matcher.js','shop.js','model.js','domain.js'])
tpl=tpl.replace('@@ART@@',json.dumps(art,separators=(',',':'))).replace('@@MODEL@@',core+'\n'+model).replace('@@VIEW@@',(p/'ui.js').read_text())
dist=p/'dist'
dist.mkdir(exist_ok=True)
(dist/'index.html').write_text(tpl)
print('Embedded',len(art),'images:',(dist/'index.html').stat().st_size,'bytes')
qa='<!doctype html><html lang="en"><meta charset="utf-8"><title>Wardrobe foundation QA</title><h1>Wardrobe synthetic storage checks</h1><p><a href="index.html">Open actual application</a></p><pre style="white-space:pre-wrap"></pre><script>'
qa+=core+'\n'+(p/'store.js').read_text()+'\n'+(p/'browser-qa.js').read_text()+'</script></html>'
(dist/'qa.html').write_text(qa)
# Separate test-only artifact. The database name cannot match the real app,
# even if opened without the generated test run parameter.
qa_app=tpl.replace("const NAME='wardrobe-v1-local'", "const NAME='wardrobe-v1-intake-qa-'+(new URLSearchParams(location.search).get('run')||'isolated')")
assert qa_app!=tpl
(dist/'qa-app.html').write_text(qa_app)
intake='<!doctype html><html lang="en"><meta charset="utf-8"><title>Wardrobe intake UI QA</title><h1>Wardrobe synthetic intake UI checks</h1><p>Disposable synthetic records in a separate database. Native phone picker not exercised.</p><button id="cleanup">Clean up synthetic test</button><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><iframe title="Isolated wardrobe app" style="width:390px;height:844px;border:1px solid #ddd"></iframe><pre style="white-space:pre-wrap;max-width:640px"></pre></div><script>'
intake+=core+'\n'+(p/'store.js').read_text()+'\n'+(p/'intake-qa.js').read_text()+'</script></html>'
(dist/'intake-qa.html').write_text(intake)
match_qa=intake[:intake.index('<script>')].replace('intake UI','matcher UI')
match_qa+='<script>'+core+'\n'+(p/'store.js').read_text()+'\n'+(p/'matcher-qa.js').read_text()+'</script></html>'
(dist/'matcher-qa.html').write_text(match_qa)

shop_qa=intake[:intake.index('<script>')].replace('intake UI','shop UI')
shop_qa+='<script>'+core+'\n'+(p/'store.js').read_text()+'\n'+(p/'shop-qa.js').read_text()+'</script></html>'
(dist/'shop-qa.html').write_text(shop_qa)

looks_qa=intake[:intake.index('<script>')].replace('intake UI','looks & backup UI')
looks_qa+='<script>'+core+'\n'+(p/'store.js').read_text()+'\n'+(p/'backup.js').read_text()+'\n'+(p/'looks-qa.js').read_text()+'</script></html>'
(dist/'looks-qa.html').write_text(looks_qa)
