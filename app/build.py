from pathlib import Path
import base64,json,hashlib,shutil,subprocess,tempfile,os
from PIL import Image,ImageDraw,ImageFont
from io import BytesIO
from importlib.util import spec_from_file_location,module_from_spec
p=Path(__file__).parent
root=p.parent/'prototype'
ref=p.parent/'design/approved-v1'
folder=root/'closet-v0101'
def url(data,mime):
 return 'data:'+mime+';base64,'+base64.b64encode(data).decode()
art={f.stem:url(f.read_bytes(),'image/jpeg') for f in sorted((folder/'previews').glob('*.jpg'))}
for f in sorted((folder/'thumbs').glob('*.png')):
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
tpl=(ref/'template.html').read_text().replace('Design 03','V1').replace('</head>','<style>:root{--muted:#60635b} [aria-busy=true]{cursor:progress} .storage-status{margin:12px 16px}.art-provenance{position:absolute;bottom:3px;left:3px;right:3px;background:var(--paper);color:var(--ink);padding:3px;font-size:10px;line-height:1.2;text-align:center}.image-error{padding:8px;text-align:center}.flatlay .art{position:relative} .shop-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:start}.shop-grid .art{height:100px;width:100%;aspect-ratio:auto;background:var(--stage);border-radius:10px;overflow:hidden}.shop-grid .label{overflow-wrap:anywhere;line-height:1.3}.shop-target{margin-bottom:18px}.shop-target .target-img{height:205px}.shop-target .shop-copy{padding-bottom:12px}.shop-tools{padding:0 16px 18px;display:grid;gap:8px}.shop-grid .target{outline:1px solid var(--blue);border-radius:10px;padding:3px}.shop-grid .owned-label{font-size:11px;color:var(--muted);line-height:1.25}.shop-target .shop-copy h2{overflow-wrap:anywhere}.photo-box img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}.photo-box .photo-pick{position:absolute;bottom:10px;right:10px;display:flex;align-items:center;gap:7px;background:var(--white);border-radius:12px;border:1px solid var(--line);padding:10px 13px;font-weight:700;min-height:44px}.photo-box .photo-pick svg{width:20px;height:20px}.look-detail-art{height:280px;min-height:0;aspect-ratio:auto;background:var(--stage)}.look-detail-art .flatlay{padding:8px;gap:4px}.look-tile .meta{overflow-wrap:anywhere}.sheet .row span{overflow-wrap:anywhere}.sheet .btn:focus-visible,.photo-pick:focus-visible{outline:3px solid var(--blue);outline-offset:2px}.textbtn,.workspace,.intent,.toast button{min-height:44px}.catalog-option{display:grid;gap:5px;font-size:13px;color:var(--muted)}.catalog-option select{width:100%;min-height:44px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--white);color:var(--ink);font:inherit;font-size:16px}.catalog-details{display:grid;gap:12px}.reference-summary{border:1px solid var(--line);border-radius:10px;padding:8px}.reference-summary .art{width:76px;height:76px;flex-shrink:0}</style></head>')
tpl=tpl.replace('</head>','<style>.construction-controls{display:grid;gap:8px;margin-top:12px;border-top:1px solid var(--line);padding-top:10px}.construction-controls .btn{width:auto;min-height:44px}.extra-pieces{grid-template-columns:repeat(5,minmax(0,1fr));row-gap:12px}.construction-row{min-height:56px;padding:5px 0;border-bottom:1px solid var(--line);gap:12px}.construction-row .btn{width:auto;min-width:86px}.construction-row .stack{min-width:0;overflow-wrap:anywhere}.expanded-stage{height:auto;min-height:345px;grid-template-rows:auto auto}.expanded-stage .visual{overflow:visible;min-height:280px;display:block}.expanded-layout{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;padding:34px 12px 12px;width:100%;align-content:start}.layout-piece{display:grid;gap:3px;min-width:0;text-align:center}.layout-piece .art{height:92px;background:transparent;min-width:0}.layout-piece .art img{width:100%;height:100%;object-fit:contain}.look-detail-art.multi-look{height:auto;min-height:0;overflow:visible}.multi-look .expanded-layout{padding:8px;gap:4px}.multi-look .layout-piece .art{height:46px}.look-detail-art.multi-look .layout-piece .art{height:85px}.multi-look .layout-piece .caption{font-size:10px}.segment button{min-height:44px}.tuck-segment{grid-template-columns:repeat(3,minmax(0,1fr))}.look-tile .multi-look{aspect-ratio:auto}.look-tile .multi-look .layout-piece .art{aspect-ratio:auto;height:46px}</style></head>')
tpl=tpl.replace('</head>','<style>.pack-figure{display:grid;place-items:center;width:100%;height:100%;min-height:120px;text-align:center;padding:12px;font-size:13px;color:var(--muted)}.pack-figure img{display:block;max-width:100%;height:100%;object-fit:contain}.visual .pack-figure{position:absolute;inset:0;padding:0;pointer-events:none}.look-tile .pack-figure{min-height:0;padding:4px}</style></head>')
# Historical layout previews are bounded by their own card, not by the
# intrinsic size of the nested garment grid. Keep every photo uncropped.
tpl=tpl.replace('</head>','<style id="app-history-layout">.look-tile>.art>.flatlay,.look-detail-art>.flatlay{position:absolute;inset:0;width:100%;height:100%}.look-tile .flatlay>.art,.look-detail-art .flatlay>.art{aspect-ratio:auto;background:transparent}.look-tile .flatlay img.photo,.look-detail-art .flatlay img.photo{object-fit:contain}.look-tile>.meta{display:block}</style></head>')
# Live owned presentation only: legacy/sample and history retain their renderer.
tpl=tpl.replace('</head>','<style id="app-editorial-presentation">.presentation-art img.photo{object-fit:contain;padding:5px}.presentation-art.presentation-cutout{background:transparent}.tile .presentation-art.presentation-cutout{background:var(--tile)}.presentation-art img[data-presentation-fit]{position:absolute;display:block;max-width:none;max-height:none;object-fit:fill;padding:0!important;border-radius:0;background:transparent}.editorial-layout .presentation-art{background:transparent}.editorial-layout .presentation-framed img.photo{background:var(--paper);border-radius:6px}.editorial-layout .presentation-cutout img.photo{background:transparent;border-radius:0}.flatlay.editorial-layout{grid-template-rows:minmax(0,1.15fr) minmax(0,1fr) minmax(0,.65fr);gap:6px;padding:34px 16px 12px}.expanded-layout.editorial-layout{grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;padding:34px 14px 16px}.expanded-layout.editorial-layout .layout-piece{grid-column:span 2;grid-template-rows:auto auto}.expanded-layout.editorial-layout .layout-piece:has(.top,.bottom,.layer,.midlayer,.shoes,.bag){grid-column:span 3}.expanded-layout.editorial-layout .layout-piece .art{height:clamp(78px,25vw,118px)}.expanded-layout.editorial-layout .layout-piece:has(.top,.bottom,.layer,.midlayer) .art{height:clamp(128px,43vw,210px)}.expanded-layout.editorial-layout .layout-piece:has(.shoes,.bag) .art{height:clamp(98px,30vw,152px)}.expanded-layout.editorial-layout .caption{overflow-wrap:anywhere}.editorial-layout .art-provenance{z-index:1}</style></head>')
# Production feedback must never cover the scrollable actions. Keep the
# persistent Undo and Dismiss inside a reserved flex row above navigation.
# The archived approved design remains unchanged.
nav='<nav id="nav" class="nav" aria-label="Main navigation"></nav>'
toast='<div id="toast" role="status" class="toast" hidden></div>'
assert tpl.count(nav+toast)==1, 'Approved template feedback layout changed'
tpl=tpl.replace(nav+toast,toast+'<div id="intake-footer" role="group" aria-label="Save garment" hidden></div>'+nav,1)
tpl=tpl.replace('</head>','<style id="app-feedback-layout">#toast{position:static;inset:auto;flex:0 0 auto;min-width:0;max-height:12rem;max-height:min(35dvh,12rem);overflow:auto;margin:0 12px 8px;z-index:auto}#toast>span{min-width:0;overflow-wrap:anywhere}#toast button{flex:none}#app:has(#nav[hidden]) #toast{margin-bottom:calc(8px + var(--safe))}#toast[hidden]{display:none}</style></head>')
# Reserve save controls outside the scrollable review instead of overlaying its fields.
tpl=tpl.replace('</head>','<style id="app-compact-intake">#intake-footer{flex:none;max-height:min(35dvh,12rem);overflow:auto;min-width:0;background:var(--paper);border-top:1px solid var(--line);padding:8px 20px calc(8px + var(--safe));display:grid;gap:6px}#intake-footer[hidden]{display:none}#intake-footer p{margin:0}#intake-footer .btn{min-height:44px;font-size:14px;white-space:normal;overflow-wrap:anywhere}#intake-footer .edit-actions{grid-template-columns:1fr}.intake-review{gap:10px;padding-bottom:16px}.intake-review h1{font-size:32px}.intake-review .intake-name h2{font-size:22px;min-width:0;overflow-wrap:anywhere}.intake-photo-card{display:grid;gap:8px;min-width:0}.intake-photo-row{display:grid;grid-template-columns:minmax(92px,40%) minmax(0,1fr);gap:10px;align-items:start}.intake-photo-row .photo-box{height:150px}.intake-photo-buttons,.intake-photo-options{display:grid;gap:6px;min-width:0}.intake-photo-options[hidden]{display:none}.intake-photo-buttons .btn{min-width:0;min-height:44px;padding:6px 9px;white-space:normal;overflow-wrap:anywhere}.intake-detail-summary{min-height:44px;padding:10px 0;cursor:pointer}.intake-detail-summary .caption{display:block;margin:3px 0 0 16px;overflow-wrap:anywhere}.intake-review #optional-details{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}.intake-review #optional-details>div{margin:8px 0 12px}.intake-review .photo-shape-review{border:1px solid var(--line);border-radius:10px;padding:8px}.intake-review .photo-shape-review .caption{margin:0}@media(max-width:340px){#intake-footer{padding-left:14px;padding-right:14px}.intake-photo-row{grid-template-columns:minmax(0,1fr)}.intake-photo-row .photo-box{height:130px}.intake-photo-buttons{grid-template-columns:repeat(2,minmax(0,1fr))}}</style></head>')
# Consistent visual palette in both Add Piece and the full color sheet.
tpl=tpl.replace('</head>','<style id="app-palette-layout">.palette-buttons{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.palette-choice{position:relative;min-width:0;min-height:70px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1px solid var(--line);border-radius:10px;color:var(--ink);background:var(--white)}.palette-choice[aria-pressed=true]{border:2px solid var(--blue);padding:5px 3px;color:var(--ink);background:var(--white);font-weight:700}.palette-swatch{display:block;width:34px;height:30px;flex:none;border:1px solid #22241f55;border-radius:7px}.palette-other{border-style:dashed}.palette-current{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700}.palette-current .palette-swatch{width:23px;height:23px;border-radius:5px}.palette-name{line-height:1.25;font-size:12px;overflow-wrap:anywhere;text-align:center}.palette-check{position:absolute;top:2px;right:3px;color:var(--blue);background:var(--white);width:17px;height:17px;border-radius:50%;display:grid;place-items:center}.palette-check svg{width:13px;height:13px;filter:none}.palette-more{min-width:0;min-height:70px;font-size:12px;padding:6px 3px;flex-direction:column;gap:4px}.palette-choice:focus-visible,.palette-more:focus-visible{outline:3px solid var(--blue);outline-offset:2px}@media(max-width:340px){.palette-buttons{grid-template-columns:repeat(3,minmax(0,1fr))}}</style></head>')
# Photo suggestions highlight the closest sample independently of selection.
tpl=tpl.replace('</head>','<style id="app-contextual-swatches">.photo-color-review{display:grid;gap:6px}.photo-color-review .caption{margin:0}.photo-observed-swatch{display:block;width:24px;height:24px;flex:none;border:1px solid #22241f55;border-radius:5px}.photo-shade,.photo-best-label{font-size:11px;line-height:1.2;overflow-wrap:anywhere;text-align:center}.photo-best-label{font-weight:700;color:var(--blue)}.palette-choice.photo-best:not([aria-pressed=true]){border-color:var(--blue);background:#eef1ff}.sample-suggestions .palette-choice{min-height:84px;padding:7px 4px;align-content:center;gap:4px}.sample-suggestions .palette-choice .palette-name{font-size:13px}.sample-suggestions .palette-choice[aria-pressed=true] .photo-best-label{color:var(--blue)}.sample-suggestions .palette-swatch{height:30px;width:35px}.color-sample-stage{max-width:200px}</style></head>')
for k,n in {'DM':'dm-sans/DMSans_400Regular.ttf','DMB':'dm-sans/DMSans_700Bold.ttf','FRAUNCES':'fraunces/Fraunces_400Regular.ttf'}.items():tpl=tpl.replace('@@'+k+'@@',url((font/n).read_bytes(),'font/ttf'))
tpl=tpl.replace('</head>','<!-- Embedded font licenses:\n'+(font/'dm-sans/OFL.txt').read_text()+'\n'+(font/'fraunces/OFL.txt').read_text()+'\n--></head>')
# App registry uses board cells as small reference thumbnails, never as
# registered on-body artwork. Source boards are not copied into the shell.
catalog=json.loads((p/'reference-catalog.json').read_text())
boards={}
for entry in catalog['entries']:
 name=entry['board']; im=boards.get(name)
 if im is None:
  im=Image.open(p.parent/'docs/asset-sheets/art'/name).convert('RGB')
  boards[name]=im
 col=(entry['cell']-1)%4; row=(entry['cell']-1)//4
 crop=im.crop((round(col*im.width/4),round(row*im.height/entry['rows']),round((col+1)*im.width/4),round((row+1)*im.height/entry['rows'])))
 crop.thumbnail((180,180)); out=BytesIO();crop.save(out,format='WEBP',quality=82)
 art['reference-'+entry['id']]=url(out.getvalue(),'image/webp')
# Explicit opt-in to immutable, owner-approved static packages. Empty by default.
pack_dirs={}
runtime_packs=[]
for source in filter(None,os.environ.get('WARDROBE_ART_PACKS','').split(os.pathsep)):
 source=Path(source).resolve()
 result=subprocess.run(['node',str(p/'import-art-pack.cjs'),'verify-compiled',str(source)],check=True,capture_output=True,text=True)
 verified=json.loads(result.stdout)
 pack_id=verified['packId']
 if pack_id in pack_dirs or len(pack_dirs)>=3:raise ValueError('Duplicate pack or maximum three approved packages')
 pack_dirs[pack_id]=source
 runtime_packs.append(verified)
def copy_packs(destination):
 static=destination/'art-packs'
 if static.exists():shutil.rmtree(static)
 for pack in runtime_packs:
  target=static/pack['packId'];target.mkdir(parents=True)
  for name in ['manifest.json',pack['pose']['path']]+[part['path'] for part in pack['parts'].values()]:
   dst=target/name;dst.parent.mkdir(exist_ok=True,parents=True)
   shutil.copyfile(pack_dirs[pack['packId']]/name,dst)
   if name!='manifest.json':
    expected=pack['pose']['sha256'] if name==pack['pose']['path'] else next(part['sha256'] for part in pack['parts'].values() if part['path']==name)
    if hashlib.sha256(dst.read_bytes()).hexdigest()!=expected:raise ValueError('Art pack changed while copying')
   elif json.loads(dst.read_text())!=pack:raise ValueError('Art manifest changed while copying')
tpl=tpl.replace('</head>','<style>.art img.photo.prepared-photo,.art img.photo.full-photo{object-fit:contain}.photo-prep-actions{display:flex;gap:8px}.photo-prep-actions .btn{flex:1;min-height:44px}.photo-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.photo-compare figure{margin:0;min-width:0}.photo-compare img,.photo-compare canvas{display:block;width:100%;height:174px;object-fit:contain;background:var(--stage);border-radius:8px}.photo-compare canvas[hidden]{display:none}.photo-compare canvas[data-cutout=true]{background-color:#aab3b6;background-image:repeating-conic-gradient(#bac3c6 0% 25%,#8d9b9f 0% 50%);background-size:16px 16px}.photo-compare figcaption{font-size:12px;color:var(--muted);padding:5px 0;text-align:center}.photo-trims{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px}.photo-trim{display:grid;font-size:14px;min-width:0}.photo-trim input{width:100%;height:44px;accent-color:var(--blue);margin:0}.photo-trim span{display:flex;justify-content:space-between;gap:4px}.photo-trim output{font-variant-numeric:tabular-nums;color:var(--muted)}</style></head>')
tpl=tpl.replace('</head>','<style>#sheet[data-photo-editor=true]{height:100%;max-height:100%;border-radius:0;overflow:hidden;grid-template-rows:auto minmax(130px,1.4fr) minmax(48px,1fr) auto;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(10px + var(--safe));box-sizing:border-box}#sheet[data-photo-editor=true] .sheet-head h2{margin:0;font-size:clamp(22px,7vw,30px)}.photo-editor-preview{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:6px;min-height:0;min-width:0}.photo-preview-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.photo-preview-tabs .btn{min-height:44px;padding:6px;font-size:14px}.photo-preview-tabs .btn[aria-pressed=true]{background:var(--ink);color:var(--paper);border-color:var(--ink)}.photo-editor-stage{display:grid;place-items:center;position:relative;min-height:0;min-width:0;overflow:hidden;background:var(--stage);border-radius:10px}.photo-editor-stage>canvas,.photo-editor-stage>img{display:block;width:100%;height:100%;min-height:0;object-fit:contain}.photo-editor-stage [hidden],.photo-editor-footer [hidden],.photo-editor-tools [hidden]{display:none!important}.photo-editor-stage canvas[data-cutout=true]{background-color:#aab3b6;background-image:repeating-conic-gradient(#bac3c6 0% 25%,#8d9b9f 0% 50%);background-size:16px 16px}#photo-frame-caption{text-align:center;margin:0;line-height:1.3}.photo-editor-tools{min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:6px 0;scrollbar-width:thin}.photo-editor-tools>*{flex:none;margin:0}.photo-editor-tools summary{font-weight:600;min-height:44px;padding:12px 0;cursor:pointer}.photo-editor-footer{display:grid;gap:6px;min-width:0}.photo-editor-footer p{margin:0;max-height:6em;overflow:auto}.photo-editor-footer .btn{min-height:44px}#photo-crop-stage{width:100%;height:100%;min-width:0;min-height:0;display:grid;place-items:center;padding:12px;box-sizing:border-box}#photo-crop-image{position:relative;overflow:hidden;touch-action:none;user-select:none;max-width:100%;max-height:100%}#photo-crop-source{display:block;width:100%;height:100%}#photo-crop-selection{position:absolute;border:2px solid white;box-shadow:0 0 0 1px #202124,0 0 0 2000px #181b20a6;cursor:move;box-sizing:border-box}.crop-handle{position:absolute;width:44px;height:44px;transform:translate(-50%,-50%);display:grid;place-items:center;cursor:grab}.crop-handle:after{content:"";width:13px;height:13px;border:2px solid #202124;border-radius:3px;background:white}.crop-handle[data-crop-handle=nw]{left:0;top:0}.crop-handle[data-crop-handle=n]{left:50%;top:0}.crop-handle[data-crop-handle=ne]{left:100%;top:0}.crop-handle[data-crop-handle=w]{left:0;top:50%}.crop-handle[data-crop-handle=e]{left:100%;top:50%}.crop-handle[data-crop-handle=sw]{left:0;top:100%}.crop-handle[data-crop-handle=s]{left:50%;top:100%}.crop-handle[data-crop-handle=se]{left:100%;top:100%}@media(max-height:460px){#sheet[data-photo-editor=true]{overflow:auto;grid-template-rows:auto 250px minmax(120px,1fr) auto}.photo-editor-footer{position:sticky;bottom:0;background:var(--paper)}}</style></head>')
tpl=tpl.replace('</head>','<style>.color-sample-stage{width:min(100%,236px);aspect-ratio:4/5;position:relative;margin:0 auto;border-radius:10px;overflow:hidden;background-color:#aab3b6;background-image:repeating-conic-gradient(#bcc5c8 0% 25%,#98a6ac 0% 50%);background-size:16px 16px}.color-sample-stage canvas{display:block;width:100%;height:100%;cursor:pointer;touch-action:pan-y}.color-sample-stage>span{position:absolute;pointer-events:none;width:24px;height:24px;border:2px solid white;border-radius:50%;box-shadow:0 0 0 1px #202124;transform:translate(-50%,-50%)}.sample-position summary{min-height:44px;padding:12px 0;cursor:pointer}.sample-position-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.sample-position-controls label{font-size:13px;display:grid;gap:4px;min-width:0}.sample-position-controls input{width:100%;height:44px;accent-color:var(--blue);margin:0}.sample-tone-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.sample-tone{min-height:65px;border:1px solid var(--line);border-radius:8px;display:grid;place-items:center;gap:3px;background:var(--paper);padding:5px;font-size:12px;color:var(--ink)}.sample-tone>span:first-child,.sample-large-swatch{display:block;border:1px solid #808080;border-radius:7px;width:30px;height:30px}.sample-measured{display:flex;align-items:center;gap:12px}.sample-large-swatch{width:46px;height:46px;flex:none}.palette-buttons.sample-suggestions{grid-template-columns:repeat(3,minmax(0,1fr))}</style></head>')
tpl=tpl.replace('</head>','<style>.order-page{padding-bottom:24px}.order-page .order-card{border:1px solid var(--line);border-radius:12px;padding:12px;min-width:0;background:var(--white)}.order-page .order-card .order-card{padding:8px;background:var(--paper)}.order-page .order-target{align-items:flex-start}.order-target .art,.order-offer-head .art{width:72px;height:72px;flex-shrink:0}.order-page .order-actions .btn{width:auto;min-height:44px;flex:1}.order-page .order-actions .textbtn{min-height:44px}.order-page .order-card h3,.order-wrap,.order-target strong{overflow-wrap:anywhere}.order-cost{gap:8px;min-height:30px}.order-cost strong{font-variant-numeric:tabular-nums;white-space:nowrap}.order-check{display:flex;gap:10px;align-items:flex-start;font-size:14px;min-height:44px;padding:8px 0}.order-check input{width:22px;height:22px;flex:none;accent-color:var(--blue)}.order-page .order-result{border-top:1px solid var(--line);padding-top:10px}</style></head>')
tpl=tpl.replace('</head>','<style>.capture-intake{display:grid;gap:8px;padding:12px;border-radius:12px;background:var(--stage)}.capture-intake p,.photo-quality p{margin:0}.photo-box[hidden]{display:none!important}.photo-quality{display:grid;gap:6px}.photo-quality .btn{min-height:44px}</style></head>')
tpl=tpl.replace('</head>','<style>.capture-stage{position:relative;margin:0 auto;width:min(100%,340px,38vh);aspect-ratio:4/5;overflow:hidden;border-radius:12px;background:#30332c;color:white}.capture-stage video,.capture-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}.capture-stage [hidden]{display:none!important}.capture-stage #capture-outline{position:absolute;inset:0;pointer-events:none;filter:drop-shadow(0 1px 2px #000)}.capture-stage #capture-outline:after{content:"";position:absolute;inset:5%;border:1.5px dashed currentColor;border-radius:10px;opacity:.85}.capture-outline{width:100%;height:100%;display:block}.capture-stage video{transform:none}.capture-stage img{background:#30332c}#capture-controls .btn{min-height:44px}</style></head>')
# Keep narrow controls and long owner-entered names within their scroll region.
tpl=tpl.replace('</head>','<style id="app-accessibility-layout">#header{flex-wrap:wrap}#header .brand{white-space:normal;max-width:100%;overflow-wrap:anywhere}#header .row{min-width:0;max-width:100%;flex-wrap:wrap}#header .workspace{min-width:0;max-width:100%;overflow-wrap:anywhere}#header .iconbtn{flex:none}.views{grid-template-columns:repeat(3,minmax(0,1fr))}.views button{min-width:0;overflow-wrap:anywhere}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0}.sheet,.sheet-head>div,.choice>span,.catalog-option,.page-head,.form-page{min-width:0}.sheet-head h2,.choice strong,.field h2,.btn,.piece span,.nav button,.catalog-option label,.order-wrap{overflow-wrap:anywhere}.sheet input:not([type=file]),.sheet select,.sheet textarea{max-width:100%;min-width:0}.sheet .iconbtn,.page-head .iconbtn,.form-page .iconbtn{flex:none}.sheet .btn,.form-actions .btn,.actionline .btn{min-width:0}.sheetback[hidden],button[hidden]{display:none!important}@media(max-width:340px){.stage-head{flex-wrap:wrap;gap:4px}.stage-head .intent{min-width:0;flex-basis:62%;overflow-wrap:anywhere}.stage-head .chip,.chips .chip{max-width:100%;white-space:normal;overflow-wrap:anywhere}.sheet{padding-left:14px;padding-right:14px}.sheet-head{align-items:flex-start}.form-actions,.actionline{grid-template-columns:minmax(0,1fr)}.photo-prep-actions{flex-wrap:wrap}.photo-prep-actions .btn{flex-basis:120px}.page-head .row{flex-wrap:wrap}.nav{grid-template-columns:repeat(4,minmax(0,1fr))}.order-page .order-actions .btn{flex-basis:105px}}</style></head>')
core=(folder/'core.js').read_text()+'\n'+(folder/'storage.js').read_text()+'\n'+(p/'photo-input.js').read_text()+'\n'+'globalThis.WardrobeReferenceData='+json.dumps(catalog,separators=(',',':'))+';\n'+(p/'catalog.js').read_text()+'\n'+(p/'construction.js').read_text()+'\n'+(p/'feedback.js').read_text()+'\n'+(p/'art-pack.js').read_text()+'\n'+(p/'photo-prep.js').read_text()+'\n'+(p/'color-sample.js').read_text()+'\n'+(p/'capture-guide.js').read_text()+'\n'+(p/'capture-quality.js').read_text()+'\n'+(p/'auto-prep.js').read_text()+'\n'+(p/'presentation.js').read_text()+'\n'+(p/'shape-suggest.js').read_text()+'\n'+(p/'wardrobe-core.js').read_text()+'\n'+'globalThis.WardrobeApprovedArtPacks='+json.dumps(runtime_packs,separators=(',',':'))+';'
# Prepare reusable native-coordinate alpha layers once, not on the phone.
with tempfile.TemporaryDirectory() as tmp:
 pack_path=Path(tmp)/'layers.json'
 subprocess.run(['node',str(p/'prepare-mannequin.cjs'),str(pack_path)],check=True)
 pack=pack_path.read_text()
model='\n'.join((p/f).read_text() for f in ['store.js','backup.js','compact-backup.js','storage-health.js','focus-policy.js','style-rules.js','matcher.js','shop.js','order-planner.js','model.js','domain.js','order-ui.js','capture-ui.js','feedback-ui.js','vision-app.js'])
tpl=tpl.replace('@@ART@@',json.dumps(art,separators=(',',':'))).replace('@@MODEL@@',core+'\n'+model+'\n'+(p/'mannequin.js').read_text()+'\nconst MANNEQUIN_PACK='+pack+';\nconst mannequinClient=WardrobeMannequin.browserClient(MANNEQUIN_PACK);\n'+(p/'art-offline.js').read_text()+'\nconst artOffline=WardrobeArtOffline.manager(approvedArtRegistry);\n'+(p/'art-pack-client.js').read_text()+'\nconst artPackClient=WardrobeArtPackClient.browserClient(approvedArtRegistry,artOffline);\n').replace('@@VIEW@@',(p/'ui.js').read_text())
dist=p/'dist'
dist.mkdir(exist_ok=True)
copy_packs(dist)
(dist/'index.html').write_text(tpl)
print('Embedded',len(art),'images:',(dist/'index.html').stat().st_size,'bytes')
qa='<!doctype html><html lang="en"><meta charset="utf-8"><title>Wardrobe foundation QA</title><h1>Wardrobe synthetic storage checks</h1><p><a href="index.html">Open actual application</a></p><pre style="white-space:pre-wrap"></pre><script>'
qa+=core+'\n'+(p/'store.js').read_text()+'\n'+(p/'backup.js').read_text()+'\n'+(p/'browser-qa.js').read_text()+'</script></html>'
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
looks_qa+='<script>'+core+'\n'+(p/'store.js').read_text()+'\n'+(p/'backup.js').read_text()+'\n'+(p/'compact-backup.js').read_text()+'\n'+(p/'looks-qa.js').read_text()+'</script></html>'
(dist/'looks-qa.html').write_text(looks_qa)

mannequin_qa=intake[:intake.index('<script>')].replace('intake UI','mannequin UI')
mannequin_qa+='<script>'+core+'\n'+(p/'store.js').read_text()+'\n'+(p/'mannequin-qa.js').read_text()+'</script></html>'
(dist/'mannequin-qa.html').write_text(mannequin_qa)

catalog_qa=intake[:intake.index('<script>')].replace('intake UI','catalog UI')
catalog_qa+='<script>'+core+'\n'+(p/'store.js').read_text()+'\n'+(p/'catalog-qa.js').read_text()+'</script></html>'
(dist/'catalog-qa.html').write_text(catalog_qa)
construction_qa=intake[:intake.index('<script>')].replace('intake UI','construction UI')
construction_qa+='<script>'+core+'\n'+(p/'store.js').read_text()+'\n'+(p/'construction-qa.js').read_text()+'</script></html>'
(dist/'construction-qa.html').write_text(construction_qa)

# Release folders contain only static public-to-the-owner shell assets, never
# QA harnesses, private data, user photos, backups or source-repository files.
# The standalone legacy dev bundle above remains unchanged in path and DB.
def app_icon(size):
 im=Image.new('RGB',(size,size),'#2447c2')
 draw=ImageDraw.Draw(im)
 face=ImageFont.truetype(str(font/'fraunces/Fraunces_400Regular.ttf'),round(size*.50))
 box=draw.textbbox((0,0),'W',font=face)
 width,height=box[2]-box[0],box[3]-box[1]
 draw.text(((size-width)/2-box[0],(size-height)/2-box[1]),'W',font=face,fill='#f8f6f1')
 dot=round(size*.035)
 draw.ellipse((round(size*.73)-dot,round(size*.69)-dot,round(size*.73)+dot,round(size*.69)+dot),fill='#f8f6f1')
 out=BytesIO();im.save(out,format='PNG',optimize=True);return out.getvalue()
# Default CI/release without optional binaries; explicit local candidate only.
vision=None
vision_files={}
if os.environ.get('WARDROBE_VISION_PACK')=='1':
 spec=spec_from_file_location('vision_pack',p/'vision-pack.py')
 vp=module_from_spec(spec);spec.loader.exec_module(vp)
 vision,vision_files=vp.pack()
def pwa_release(folder,html,qa=False):
 # Recreate generated directory so obsolete assets cannot be deployed.
 if folder.exists():shutil.rmtree(folder)
 folder.mkdir()
 manifest={'id':'./','name':'The Wardrobe'+(' QA' if qa else ''),'short_name':'Wardrobe'+(' QA' if qa else ''),'description':'Private personal closet and stylist','start_url':'./','scope':'./','display':'standalone','theme_color':'#f8f6f1','background_color':'#f8f6f1','icons':[{'src':f'icon-{size}.png','sizes':f'{size}x{size}','type':'image/png','purpose':'any'} for size in (192,512)]}
 files={'manifest.webmanifest':(json.dumps(manifest,separators=(',',':'))+'\n').encode(),**{f'icon-{n}.png':app_icon(n) for n in (180,192,512)}}
 worker=(p/'service-worker.js').read_text().replace('@@VISION@@',json.dumps(vision,separators=(',',':')))
 if vision:html=html.replace('</head>','<script>globalThis.WardrobeVisionPack='+json.dumps({k:v for k,v in vision.items() if k!='digests'},separators=(',',':'))+';</script></head>',1)
 client=(p/'pwa.js').read_text()
 version=hashlib.sha256(html.encode()+worker.encode()+client.encode()+b''.join(files.values())).hexdigest()[:20]
 head='<meta name="wardrobe-release" content="'+version+'"><meta name="theme-color" content="#f8f6f1"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">'
 html=html.replace('</head>',head+'</head>',1).replace('</body>','<script>'+client+'</script></body>',1)
 # Offline shell fetched as text to avoid host-injected HTML. Its digest
 # validates exact bytes; navigation reconstructs the HTML response.
 files['app-shell.txt']=html.encode()
 digests={k:hashlib.sha256(v).hexdigest() for k,v in files.items()}
 files['index.html']=files['app-shell.txt']
 files['sw.js']=worker.replace('@@BUILD@@',version).replace('@@DIGESTS@@',json.dumps(digests,separators=(',',':'))).encode()
 for k,v in {**files,**vision_files}.items():
  (folder/k).parent.mkdir(parents=True,exist_ok=True);(folder/k).write_bytes(v)
 copy_packs(folder)
 print('PWA',folder.name,version,len(files),'shell files')
pwa_release(dist/'release',tpl)
pwa_qa=tpl.replace("const NAME='wardrobe-v1-local'","const NAME='wardrobe-v1-pwa-qa'").replace('The Wardrobe · V1','The Wardrobe · PWA QA')
assert pwa_qa!=tpl
pwa_release(dist/'pwa-qa',pwa_qa,qa=True)
qa_setup='<!doctype html><html lang="en"><meta charset="utf-8"><title>Wardrobe PWA QA controls</title><h1>Isolated PWA offline test</h1><p>Synthetic QA only; not part of the release.</p><button id="seed">Seed synthetic closet</button> <a href="pwa-qa/">Open PWA QA app</a> <button id="diagnose">Inspect QA shell transport</button> <button id="cleanup">Dispose QA cache and closet</button><pre style="white-space:pre-wrap"></pre><script>'
qa_setup+=core+'\n'+(p/'store.js').read_text()+'\n'+(p/'pwa-qa.js').read_text()+'</script></html>'
(dist/'pwa-qa.html').write_text(qa_setup)

# Isolated browser API QA: synthetic RGBA pixels, not an approved mannequin
# package, never embedded in or copied to the release. The manager receives
# a synthetic already-trusted descriptor solely to exercise browser storage.
offline_qa=dist/'art-offline-qa'
if offline_qa.exists():shutil.rmtree(offline_qa)
offline_qa.mkdir()
test_id=hashlib.sha256(b'wardrobe-offline-browser-qa-v1').hexdigest()
test_pack={'packId':test_id,'pose':{'path':'master.png','canvas':[2,2]},'parts':{'part':{'path':'assets/part.png','width':2,'height':2}}}
for f in [test_pack['pose'],test_pack['parts']['part']]:
 out=BytesIO();Image.new('RGBA',(2,2),(51,75,100,127) if f['path']=='master.png' else (80,90,110,190)).save(out,format='PNG')
 data=out.getvalue();f['sha256']=hashlib.sha256(data).hexdigest()
 dst=offline_qa/'art-packs'/test_id/f['path'];dst.parent.mkdir(exist_ok=True,parents=True);dst.write_bytes(data)
offline_qa_html='<!doctype html><html lang="en"><meta charset="utf-8"><title>Wardrobe isolated artwork cache QA</title><h1>Artwork offline storage QA</h1><p>Synthetic PNGs only. Does not use the real closet, shell or approved artwork. Connectivity refusal is simulated.</p><button id="run">Run browser checks</button> <button id="cleanup">Remove test cache</button><pre style="white-space:pre-wrap"></pre><script>'
offline_qa_html+='globalThis.TEST_ART_PACK='+json.dumps(test_pack,separators=(',',':'))+';\n'+(p/'art-offline.js').read_text()+'\n'+(p/'art-offline-qa.js').read_text()+'</script></html>'
(offline_qa/'index.html').write_text(offline_qa_html)
