"""Rebuild review boards from the native composed PNGs. No image synthesis."""
from pathlib import Path
from PIL import Image, ImageDraw
p=Path(__file__).parent/'evidence'
def sheet(names,filename,size=(390,623),cols=3,dark=False):
    w,h=size; rows=(len(names)+cols-1)//cols
    c=Image.new('RGB',(w*cols,(h+30)*rows),'#25282a' if dark else '#e8e3d8');d=ImageDraw.Draw(c)
    for i,n in enumerate(names):
        x=i%cols*w;y=i//cols*(h+30)
        im=Image.open(p/(n+('-dark' if dark else '')+'.png')).convert('RGB').resize(size,Image.Resampling.LANCZOS)
        c.paste(im,(x,y+30));d.text((x+5,y+7),n,fill='white' if dark else 'black')
    c.save(p/filename,quality=94,subsampling=0)
def crops(names,rect,filename,cols=2,dark=False):
    w,h=rect[2]-rect[0],rect[3]-rect[1];rows=(len(names)+cols-1)//cols
    c=Image.new('RGB',(w*cols,(h+30)*rows),'#25282a' if dark else '#e8e3d8');d=ImageDraw.Draw(c)
    for i,n in enumerate(names):
        x=i%cols*w;y=i//cols*(h+30)
        c.paste(Image.open(p/(n+('-dark' if dark else '')+'.png')).convert('RGB').crop(rect),(x,y+30))
        d.text((x+5,y+7),n,fill='white' if dark else 'black')
    c.save(p/filename,quality=95,subsampling=0)
sheet([f'legacy-{s}-{j}-{c}' for s in ['loafer','runner'] for j in [0,1] for c in [0,1]],'baseline-phone.jpg',cols=4)
sheet(['s07-tucked-legacy-loafer','s07-tucked-legacy-runner','s07-untucked-legacy-loafer','s07-untucked-legacy-runner','s10-untucked-legacy-loafer','s10-untucked-legacy-runner'],'priority-phone.jpg')
sheet(['s07-belt-f09-black-penny','s07-belt-f05-af1-white','f05-af1-white-s10-track-untucked','f09-black-penny-legacy-denim-untucked','f05-af1-white-legacy-denim-untucked','f09-black-penny-s10-track-untucked'],'shoe-belt-phone.jpg')
sheet(['f09-black-penny-s07-cuffed-trousers-untucked','f05-af1-white-s07-cuffed-trousers-untucked','f09-black-penny-s07-tucked','f05-af1-white-s07-tucked','s07-belt-legacy-loafer','s07-belt-overshirt-f09-black-penny'],'shoe-swap-phone.jpg')
sheet(['s07-belt-overshirt-legacy-loafer','s07-belt-overshirt-f09-black-penny','s07-tucked-legacy-loafer','f05-af1-white-s10-track-untucked','s07-belt-f09-black-penny','f09-black-penny-legacy-denim-untucked'],'dark-phone.jpg',dark=True)
crops(['diagnostic-s07-waist-leak','s07-tucked-legacy-loafer'],(295,490,700,815),'waist-correction.jpg')
crops(['s07-belt-f09-black-penny','s07-belt-f05-af1-white','f05-af1-white-s10-track-untucked','f09-black-penny-legacy-denim-untucked','f05-af1-white-legacy-denim-untucked','f09-black-penny-s10-track-untucked'],(285,1390,705,1585),'shoe-contacts-native.jpg')
crops(['s07-belt-f09-black-penny','s07-tucked-legacy-loafer','s07-belt-overshirt-f09-black-penny','s07-untucked-legacy-loafer'],(295,490,700,815),'waist-contacts-native.jpg')
crops(['s07-belt-f09-black-penny','f05-af1-white-s10-track-untucked'],(285,1390,705,1585),'shoe-dark-native.jpg',dark=True)
sheet(['s02-shirt-f09-black-penny','s02-tie-f09-black-penny','s02-vneck-f09-black-penny','s02-tie-vneck-f09-black-penny','s02-cardigan-f09-black-penny','s02-tie-cardigan-f09-black-penny'],'collar-knit-phone.jpg')
crops(['s02-shirt-f09-black-penny','s02-tie-f09-black-penny','s02-tie-vneck-f09-black-penny','s02-tie-cardigan-f09-black-penny'],(225,230,770,840),'collar-knit-native.jpg')
sheet(['s01-s09-f09-black-penny','s02-s09-f09-black-penny','s01-s07-f09-black-penny','t01-legacy-denim-f05-af1-white','t01-s12-wide-fleece-f05-af1-white','s12-legacy-tee-f05-af1-white'],'silhouettes-phone.jpg')
sheet(['s02-tie-vneck-f09-black-penny','s02-cardigan-f09-black-penny','s01-s09-f09-black-penny','t01-s12-wide-fleece-f05-af1-white','t01-s10-track-f05-af1-white','s12-legacy-tee-f05-af1-white'],'silhouettes-dark-phone.jpg',dark=True)
crops(['s01-s09-f09-black-penny','s02-s09-f09-black-penny','s01-s07-f09-black-penny','s12-legacy-tee-f05-af1-white'],(240,520,755,965),'silhouettes-waist-native.jpg')
crops(['s01-s09-f09-black-penny','t01-s12-wide-fleece-f05-af1-white','t01-s12-wide-fleece-legacy-runner','s12-legacy-tee-f05-af1-white'],(275,1350,715,1585),'silhouettes-hems-native.jpg')
sheet(['t01-s12-wide-fleece-f05-af1-white','s12-tucked-tee-f05-af1-white','s12-tucked-tee-legacy-runner','t01-legacy-denim-f05-af1-white'],'casual-swaps-phone.jpg',cols=4)
crops(['s12-tucked-tee-f05-af1-white','s12-legacy-tee-f05-af1-white'],(290,480,705,850),'elastic-waist-native.jpg')
crops(['diagnostic-s02-shoulder-leak','s02-shirt-f09-black-penny','diagnostic-t01-shoulder-leak','t01-s12-wide-fleece-f05-af1-white'],(225,240,770,445),'shoulder-corrections.jpg')
sheet(['s08-bare-f09-black-penny','s08-socks-f09-black-penny','s08-socks-legacy-loafer','s07-black-belt-f09-black-penny','s03-knit-polo-s11-nylon-track-f05-af1-white','s04-knit-henley-legacy-denim-f05-af1-white'],'supplement-phone.jpg')
sheet(['s08-socks-f09-black-penny','s07-black-belt-f09-black-penny','s03-knit-polo-s11-nylon-track-f05-af1-white','s04-knit-henley-s11-nylon-track-legacy-runner','accessory-optical-watch-tote','accessory-sunglass-watch-tote'],'supplement-dark-phone.jpg',dark=True)
sheet(['accessory-optical','accessory-sunglasses','accessory-watch','accessory-tote','accessory-optical-watch-tote','accessory-sunglass-watch-tote'],'accessories-phone.jpg')
crops(['accessory-optical','accessory-sunglasses','accessory-optical-watch-tote','accessory-sunglass-watch-tote'],(408,85,575,195),'eyewear-native.jpg',cols=4)
crops(['accessory-watch','accessory-optical-watch-tote'],(646,725,755,830),'watch-native.jpg')
crops(['accessory-tote','accessory-optical-watch-tote'],(185,280,395,940),'tote-native.jpg')
crops(['s08-bare-f09-black-penny','s08-socks-f09-black-penny','s08-bare-legacy-loafer','s08-socks-legacy-loafer','s03-knit-polo-s11-nylon-track-f05-af1-white','s04-knit-henley-s11-nylon-track-legacy-runner'],(280,1350,710,1585),'sock-and-nylon-contacts-native.jpg')
crops(['s07-belt-f09-black-penny','s07-black-belt-f09-black-penny','s08-socks-f09-black-penny','s08-socks-black-belt-f09-black-penny'],(350,620,640,705),'belt-width-native.jpg')
crops(['s03-knit-polo-s11-nylon-track-f05-af1-white','s04-knit-henley-legacy-denim-f05-af1-white'],(220,235,770,830),'polo-henley-native.jpg')

sheet(['s08-bare-legacy-loafer','s08-socks-black-belt-f09-black-penny','s03-knit-polo-legacy-denim-f05-af1-white','s04-knit-henley-s11-nylon-track-legacy-runner'],'supplement-swaps-phone.jpg',cols=4)
