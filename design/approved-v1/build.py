from pathlib import Path
import base64,json
from PIL import Image
from io import BytesIO
p=Path(__file__).parent
root=p.parents[1]/'prototype'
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
font=p/'fonts'
tpl=(p/'template.html').read_text()
for k,n in {'DM':'dm-sans/DMSans_400Regular.ttf','DMB':'dm-sans/DMSans_700Bold.ttf','FRAUNCES':'fraunces/Fraunces_400Regular.ttf'}.items():tpl=tpl.replace('@@'+k+'@@',url((font/n).read_bytes(),'font/ttf'))
tpl=tpl.replace('</head>','<!-- Embedded font licenses:\n'+(font/'dm-sans/OFL.txt').read_text()+'\n'+(font/'fraunces/OFL.txt').read_text()+'\n--></head>')
tpl=tpl.replace('@@ART@@',json.dumps(art,separators=(',',':'))).replace('@@MODEL@@',(p/'model.js').read_text()).replace('@@VIEW@@',(p/'view.js').read_text())
(p/'Wardrobe-Design-03.html').write_text(tpl)
print('Embedded',len(art),'images:',(p/'Wardrobe-Design-03.html').stat().st_size,'bytes')
