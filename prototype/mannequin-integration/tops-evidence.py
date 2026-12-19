"""Evidence only: montages of actual manifest-driven independent composites."""
from PIL import Image, ImageDraw
import csv,json,pathlib
root=pathlib.Path(__file__).parent
m=json.loads((root/'manifest.json').read_text())
ev=root/'evidence'
rows=[]
for key,meta in m['topContact']['cases'].items():
    c=m['cases'][key]
    rows.append({**meta,'case':key,'status':c['status'],'reason':c['reason']})
with (ev/'tops-v06-support.csv').open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def sheet(filename,rows,*,crop=None,cols=6,cell=(235,418),suffix=''):
    W,H=cell
    out=Image.new('RGB',(W*cols,H*((len(rows)+cols-1)//cols)),'#e8e3d8')
    draw=ImageDraw.Draw(out)
    for i,r in enumerate(rows):
        f=ev/(r['case']+suffix+'.png')
        im=Image.open(f).convert('RGB')
        if crop:im=im.crop(crop)
        im.thumbnail((W-8,H-49))
        x=i%cols*W;y=i//cols*H
        out.paste(im,(x+(W-im.width)//2,y+3))
        draw.text((x+6,y+H-43),r['cell']+' / '+r['bottom']+' / '+r['foot']+' / '+r['presentation'],fill='black')
        draw.text((x+6,y+H-24),r['status'].upper(),fill='#246541' if r['status']=='reviewed' else '#9a4c14')
    out.save(ev/filename,quality=92)
sheet('tops-v06-all-cases.jpg',rows)
sheet('tops-v06-neck-cuff-detail.jpg',[r for r in rows if r['bottom']=='B01'],crop=(220,225,760,840),cols=3,cell=(410,490))
sheet('tops-v06-high-rise-tuck.jpg',[r for r in rows if r['presentation']=='full_tuck'],crop=(230,240,760,845),cols=3,cell=(390,475))
sheet('tops-v06-dark-detail.jpg',[r for r in rows if r['bottom']=='B01'],crop=(220,225,760,840),cols=3,cell=(410,490),suffix='-dark')
