"""Build v0.4 contact evidence from actual independent compositor outputs."""
import csv,json
from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).parent;p=root/'evidence';m=json.loads((root/'manifest.json').read_text())
cells=['01','02','03','04','06','07','08','10','11','12','13','14','15','16']
keys=list(m['footwearContact']['templates'])
def grid(names,filename,rect=None,size=(260,416),cols=4,dark=False):
 w,h=size;rows=(len(names)+cols-1)//cols;c=Image.new('RGB',(w*cols,(h+26)*rows),'#25282a' if dark else '#e8e3d8');d=ImageDraw.Draw(c)
 for i,(name,label) in enumerate(names):
  x=i%cols*w;y=i//cols*(h+26);im=Image.open(p/(name+('-dark' if dark else '')+'.png')).convert('RGB')
  if rect:im=im.crop(rect)
  if im.size!=size:im=im.resize(size,Image.Resampling.LANCZOS)
  c.paste(im,(x,y+26));d.text((x+5,y+7),label,fill='white' if dark else 'black')
 c.save(p/filename,quality=93,subsampling=0)
def pair(n,k):return ('contact-f'+n+'-'+k,'F'+n+' / '+k)
# Native visible collars and independent feet, laid onto original legs.
for idx,group in enumerate([cells[:7],cells[7:]],1):
 grid([pair(n,'shorts') for n in group],f'footwear-v04-pairs-{idx}.jpg',(260,1320,735,1585),(475,265),cols=2)
# Full-body registered outfits retain all original anatomy outside covered parts.
grid([pair(n,'cuff') for n in cells[:7]],'footwear-v04-sneaker-outfits.jpg',size=(390,623),cols=4)
grid([pair(n,'cuff') for n in cells[7:]],'footwear-v04-dress-outfits.jpg',size=(390,623),cols=4)
grid([pair(n,k) for n,k in [('01','shorts'),('07','elastic'),('16','shorts'),('14','slim'),('15','wide'),('08','crop'),('12','tailored'),('06','denim')]],'footwear-v04-silhouettes.jpg',size=(390,623),cols=4)
grid([pair(n,k) for n,k in [('01','gathered'),('07','elastic'),('08','shorts'),('07','socks'),('10','crop'),('12','tailored'),('14','slim'),('15','shorts'),('16','shorts')]],'footwear-v04-dark-native.jpg',(260,1320,735,1585),(475,265),cols=3,dark=True)
grid([(f'footwear-{k}-{s}',k+' '+s) for k in ['nylon','track'] for s in ['before','after']],'footwear-v04-hem-corrections.jpg',(280,1400,710,1585),(430,185),cols=2)
# Entire contact matrix, including unsupported states and diagnostics: exact
# source identifiers and registered cases, never implied Cartesian approval.
with (p/'footwear-v04-support.csv').open('w',newline='') as f:
 writer=csv.writer(f);writer.writerow(['cell','asset_id','family','template','silhouette','socks','status','exact_case','reason'])
 for n in cells:
  cell='F'+n;asset=m['coverage'][cell]['asset'];family=m['assets'][asset]['contactFamily']
  for key,t in m['footwearContact']['templates'].items():
   case='contact-f'+n+'-'+key;c=m['cases'].get(case)
   writer.writerow([cell,asset,family,key,t['silhouette'],t['sock'],c['status'] if c else 'unsupported',case if c else '',c['reason'] if c else 'Family/template not authored; Layout fallback'])
