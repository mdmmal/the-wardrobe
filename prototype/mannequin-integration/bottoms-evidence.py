"""Build review evidence from independent runtime part compositions."""
from PIL import Image,ImageDraw
from pathlib import Path
import json
root=Path(__file__).parent; E=root/'evidence'; m=json.load(open(root/'manifest.json')); spec=json.load(open(root/'bottoms-spec.json'))
def board(files,name,w,h,cols,crop=None):
 rows=(len(files)+cols-1)//cols;out=Image.new('RGB',(w*cols,h*rows),'white'); d=ImageDraw.Draw(out)
 for i,p in enumerate(files):
  im=Image.open(p).convert('RGB');im=im.crop(crop) if crop else im;im.thumbnail((w-6,h-26))
  x=(i%cols)*w;y=(i//cols)*h;out.paste(im,(x+(w-im.width)//2,y+23));d.text((x+4,y+4),p.stem,fill='black')
 out.save(E/name,quality=92)
files=[E/f'bottom-{c.lower()}-f05-untucked.png' for c in spec]
board(files,'bottoms-v05-outfits.jpg',240,410,7)
board(files,'bottoms-v05-low-hem.jpg',450,190,4,(230,1400,760,1585))
board(files,'bottoms-v05-waists.jpg',360,205,4,(210,650,780,940))
high=[E/f'bottom-{c.lower()}-f01-untucked.png' for c,s in spec.items() if 'F01' in s['shoes']]
board(high,'bottoms-v05-high-hem.jpg',400,230,4,(230,1320,760,1585))
tuck=[E/f'bottom-{c}-f09-{p}.png' for c in ['b09','b10'] for p in ['tuck-linen','tuck-shirt','tuck-tee']]
board(tuck,'bottoms-v05-tucks.jpg',320,500,3)
# Original alpha, on dark background, native crop; show exact cut boundary.
ids=[s['id'] for s in spec.values()];out=Image.new('RGB',(600*2,205*7),'white');d=ImageDraw.Draw(out)
for i,a in enumerate(ids):
 p=m['parts'][a+'-front-v1']; im=Image.new('RGBA',(992,1585));im.alpha_composite(Image.open(root/p['path']),(p['x'],p['y']))
 end=1160 if a.startswith('b16') else 1530;start=end-150
 r=im.crop((230,start,790,end));bg=Image.new('RGBA',r.size,'#25282a');bg.alpha_composite(r);xoff=(i%2)*600;y=(i//2)*205;out.paste(bg.convert('RGB'),(xoff+30,y+35));d.text((xoff+5,y+3),a,fill='black')
 for x in range(250,780,25):
  pos=x-230+30+xoff;d.line((pos,y+25,pos,y+35),fill='black');d.text((pos-10,y+14),str(x),fill='black')
 for j in range(start,end,20):d.text((xoff,y+35+j-start),str(j),fill='black')
out.save(E/'bottoms-v05-hem-after.jpg',quality=92)
board(tuck,'bottoms-v05-tuck-waists.jpg',540,250,3,(225,535,765,760))
