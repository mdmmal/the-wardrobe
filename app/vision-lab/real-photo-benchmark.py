"""External, real-photo exploratory benchmark; never a deployment/calibration gate.
Fashionpedia validation human annotations supply labels. Product metadata is weaker.
Only aggregate results may be tracked; source pictures and row-level scores stay local.
"""
import argparse
from collections import Counter, defaultdict
import hashlib
import importlib.util
import io
import json
import math
from pathlib import Path
import re
import time
import zipfile
import numpy as np
from PIL import Image, ImageDraw, ImageOps

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("fashionclip", HERE/"fashionclip-lab.py")
lab = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lab)
# Fixed mapping before inference. Do not infer absent labels as negatives.
TOP = {0:"tee",1:"polo",3:"henley",4:"tee",5:"tee",11:"tank",
       9:"unknown",10:"unknown",13:"unknown"}
BOTTOM = {36:"jeans",37:"sweatpants",40:"cargo",48:"track-pants",38:"unknown",41:"unknown",43:"unknown"}
PATTERN = {317:"solid",328:"striped",322:"checked",319:"graphic",320:"graphic",
           323:"unknown",325:"unknown",327:"unknown",333:"unknown"}
ROLES = {0:"top",1:"top",2:"layer",3:"layer",4:"layer",5:"layer",6:"bottom",7:"bottom",
         9:"layer",13:"accessory",16:"accessory",18:"accessory",19:"accessory",22:"accessory"}
CATEGORY_SUBTYPE = {2:"sweater",3:"cardigan",4:"jacket",5:"vest",7:"shorts",9:"coat",
                    13:"eyewear",16:"tie",18:"watch",19:"belt",22:"socks"}
SEED = "wardrobe-real-v1"

def single(mapping, attrs):
    matches={v for k,v in mapping.items() if k in attrs}
    return next(iter(matches)) if len(matches)==1 else None

def fashion_truth(a):
    cat=a["category_id"]; attrs=set(a["attribute_ids"]); role=ROLES.get(cat)
    if cat==1 and 16 in attrs: role="layer"
    if not role: return None
    result={}
    v="hoodie" if cat==1 and 16 in attrs else CATEGORY_SUBTYPE.get(cat)
    if cat==1 and role=="top": v=single(TOP,attrs)
    if cat==6: v=single(BOTTOM,attrs)
    if v: result["subtype"]=v
    # Exclude any pattern not uniquely mapped (including mixed unsupported marks).
    p=attrs & set(range(317,341))
    if len(p)==1 and next(iter(p)) in PATTERN: result["pattern"]=PATTERN[next(iter(p))]
    # Only explicit annotated suede; jeans is not a reliable material label.
    if 290 in attrs: result["appearance"]="suede-like"
    return (role,result) if result else None

def stable_key(key):
    return hashlib.sha256((SEED+":"+str(key)).encode()).hexdigest()

def select(candidates, limit_per_bucket):
    buckets=defaultdict(list)
    for x in candidates:
        for f,v in x["truth"].items():
            buckets[x["role"],f,v].append(x)
    for xs in buckets.values(): xs.sort(key=lambda x:stable_key(x["id"]))
    selected=[]; used=set(); counts=Counter()
    # Round-robin, rare labels first. One garment observation per source image
    # (or normalized catalog product title), not one per crop/augmentation.
    for _ in range(limit_per_bucket):
        for bucket,xs in sorted(buckets.items(),key=lambda kv:(len(kv[1]),kv[0])):
            if counts[bucket]>=limit_per_bucket: continue
            for x in xs:
                if x["group"] not in used:
                    selected.append(x); used.add(x["group"])
                    for f,v in x["truth"].items(): counts[x["role"],f,v]+=1
                    break
    return selected

def fashion_candidates(data):
    images={i["id"]:i for i in data["images"]}
    candidates=[]
    for a in data["annotations"]:
        truth=fashion_truth(a)
        if not truth or a["iscrowd"] or not isinstance(a["segmentation"],list): continue
        if min(a["bbox"][2:])<40 or a["area"]<1400: continue
        role,labels=truth
        candidates.append({"id":a["id"],"group":a["image_id"],"role":role,"truth":labels,"annotation":a,"image":images[a["image_id"]]})
    return candidates

def fashion_views(x,z,files):
    a=x["annotation"]; i=x["image"]; blob=z.read(files[i["file_name"]])
    with Image.open(io.BytesIO(blob)) as source: im=source.convert("RGB")
    mask=Image.new("L",im.size)
    draw=ImageDraw.Draw(mask)
    for polygon in a["segmentation"]:
        if len(polygon)>=6: draw.polygon(list(zip(polygon[::2],polygon[1::2])),fill=255)
    b=mask.getbbox()
    if b is None: raise ValueError("Empty annotation mask")
    # Same garment box in both views, containing 10% context in bbox view.
    pad=round(max(b[2]-b[0],b[3]-b[1])*.10)
    b=(max(0,b[0]-pad),max(0,b[1]-pad),min(im.width,b[2]+pad),min(im.height,b[3]+pad))
    crop=im.crop(b); alpha=mask.crop(b); isolated=crop.convert("RGBA"); isolated.putalpha(alpha)
    pix=np.asarray(crop.convert("L")); fg=np.asarray(alpha)>0
    lum=float(np.median(pix[fg]))
    return {"context-box":crop,"oracle-mask":isolated}, {"luminance":lum,"occupancy":float(fg.mean())},hashlib.sha256(blob).hexdigest()

# Catalog photos (60px originals). Only exact product type fields or explicit title
# qualifiers; "casual shoes", generic shirts and generic trousers are not assumed
# to be particular silhouettes. No wash, fit/fiber or collar inferred by us.
PRODUCTS={"Jeans":("bottom","jeans"),"Shorts":("bottom","shorts"),
          "Track Pants":("bottom","track-pants"),"Sweatshirts":("layer","sweatshirt"),
          "Sweaters":("layer","sweater"),"Jackets":("layer","jacket"),
          "Sandals":("shoe","sandal"),"Watches":("accessory","watch"),
          "Belts":("accessory","belt"),"Ties":("accessory","tie"),
          "Socks":("accessory","socks"),"Sunglasses":("accessory","eyewear"),
          "Caps":("accessory","cap"),"Backpacks":("accessory","bag")}
def product_candidates(parquet):
    import pyarrow.parquet as pq
    out=[]
    for batch in pq.ParquetFile(parquet).iter_batches(batch_size=512):
        for r in batch.to_pylist():
            if r["gender"] not in ("Men","Unisex"): continue
            title=r["productDisplayName"]
            if not title: continue
            t=title.lower(); typ=r["articleType"]
            role,v=PRODUCTS.get(typ,(None,None))
            if typ=="Tshirts":
                role="top"
                if re.search(r"\bpolo\b",t): v="polo"
                elif re.search(r"\bhenley\b",t): v="henley"
                elif re.search(r"\brugby\b",t): v="rugby"
                elif re.search(r"\b(t-shirt|tshirt|tee)\b",t): v="tee"
            if typ in ("Casual Shoes","Formal Shoes","Sports Shoes"):
                role="shoe"
                matches=[label for label,pattern in {"sneaker":r"\bsneakers?\b","loafer":r"\bloafers?\b","boot":r"\bboots?\b","derby":r"\bderby\b","oxford":r"\boxfords?\b","moccasin":r"\bmoccasins?\b"}.items() if re.search(pattern,t)]
                v=matches[0] if len(matches)==1 else None
            if typ=="Shirts" and re.search(r"\b(formal|dress)\b",t): role,v="top","dress-shirt"
            if not v: continue
            truth={"subtype":v}
            if role in ("top","layer"):
                lengths=[label for label,pattern in {"short":r"\b(short|half)[ -]sleeve","long":r"\b(long|full)[ -]sleeve","sleeveless":r"\bsleeveless\b"}.items() if re.search(pattern,t)]
                if len(lengths)==1: truth["sleeves"]=lengths[0]
            if role in ("top","bottom","layer"):
                patterns=[label for label,pattern in {"solid":r"\bsolid\b","striped":r"\bstriped?\b","checked":r"\bcheck(ed|s)?\b","graphic":r"\bgraphic\b"}.items() if re.search(pattern,t)]
                if len(patterns)==1: truth["pattern"]=patterns[0]
            # Names differing only in color tokens may represent same style.
            group=re.sub(r"\b(black|white|blue|red|green|yellow|grey|gray|brown|beige|navy|pink|orange|purple|cream|silver|gold|maroon|olive|multi|multicolou?r)\b","",t)
            group=" ".join(group.split())
            out.append({"id":r["id"],"group":group,"role":role,"truth":truth,"bytes":r["image"]["bytes"]})
    return out

def result_table(rows):
    def rollup(xs):
        n=len(xs); known=[x for x in xs if x["truth"]!="unknown"]; neg=[x for x in xs if x["truth"]=="unknown"]
        return {"n":n,"knownN":len(known),"knownTop1":sum(x["rank"]==1 for x in known),"knownTop3":sum(x["rank"]<=3 for x in known),
                "explicitUnknownN":len(neg),"unknownTop1":sum(x["rank"]==1 for x in neg)}
    out={"overall":rollup(rows)}
    for grouping in ("field","roleField","label","luminanceBin","occupancyBin"):
        d=defaultdict(list)
        for x in rows:
            if x.get(grouping) is not None: d[x[grouping]].append(x)
        out[grouping]={k:rollup(v) for k,v in sorted(d.items())}
    return out

def main():
    p=argparse.ArgumentParser();p.add_argument("--dataset",choices=["fashionpedia","products"],required=True)
    p.add_argument("--annotations");p.add_argument("--images");p.add_argument("--parquet")
    p.add_argument("--bank",required=True);p.add_argument("--model-dir",required=True)
    p.add_argument("--limit",type=int,default=10);p.add_argument("--output",required=True)
    args=p.parse_args()
    contract=lab.spec(); vectors=lab.bank_vectors(json.loads(Path(args.bank).read_text()),contract)
    if args.dataset=="fashionpedia":
        data=json.loads(Path(args.annotations).read_text()); candidates=fashion_candidates(data)
        z=zipfile.ZipFile(args.images); files={Path(f).name:f for f in z.namelist() if f.endswith(".jpg")}
        assert all(i["file_name"] in files for i in data["images"]), "Missing validation images"
        hashes={"annotations":lab.digest(args.annotations),"images":lab.digest(args.images)}
    else:
        candidates=product_candidates(args.parquet); hashes={"parquet":lab.digest(args.parquet)}
    selected=select(candidates,args.limit)
    assert selected
    plan=[{k:x[k] for k in ("id","group","role","truth")} for x in selected]
    plan_sha=hashlib.sha256(json.dumps(plan,sort_keys=True).encode()).hexdigest()
    print(f"{args.dataset}: selected {len(selected)} / {len(candidates)} candidate rows; frozen plan {plan_sha}",flush=True)
    vision=lab.session(lab.verified(args.model_dir,lab.VISION)); lab.verified(args.model_dir,"preprocessor_config.json")
    rows=defaultdict(list); seen=set(); times=[]; failed=0
    for j,x in enumerate(selected):
        if args.dataset=="fashionpedia": views,stats,sha=fashion_views(x,z,files)
        else:
            sha=hashlib.sha256(x["bytes"]).hexdigest(); stats={}
            with Image.open(io.BytesIO(x["bytes"])) as im: views={"catalog":im.convert("RGB")}
        if sha in seen: failed+=1; continue
        seen.add(sha)
        for view,im in views.items():
            started=time.perf_counter()
            emb=vision.run(["image_embeds"],{"pixel_values":lab.tensor(im)})[0][0]
            scores=lab.similarities(emb,vectors[x["role"]]);times.append(round((time.perf_counter()-started)*1000,2))
            for f,v in x["truth"].items():
                ranking=sorted(scores[f],key=lambda label:-scores[f][label])
                rows[view].append({"field":f,"roleField":x["role"]+"/"+f,"label":x["role"]+"/"+f+"/"+v,
                                   "truth":v,"rank":ranking.index(v)+1,
                                   "luminanceBin":None if "luminance" not in stats else ("dark <70" if stats["luminance"]<70 else "mid 70–179" if stats["luminance"]<180 else "bright ≥180"),
                                   "occupancyBin":None if "occupancy" not in stats else ("<50%" if stats["occupancy"]<.5 else "≥50%")})
        if j%25==24: print(f"{j+1}/{len(selected)}",flush=True)
    result={"scope":"external-real-photos-exploratory—not-calibrated","dataset":args.dataset,
            "revision":lab.REV,"modelSha256":lab.PINS[lab.VISION],"protocolSha256":contract["protocolSha256"],
            "bankSha256":lab.digest(args.bank),"dataHashes":hashes,"selectionSha256":plan_sha,
            "perBucketTarget":args.limit,"candidateCount":len(candidates),"selectedCount":len(selected),
            "exactDuplicateSkipped":failed,"uniqueImageCount":len(seen),
            "medianMs":round(float(np.median(times)),1),"views":{k:result_table(v) for k,v in rows.items()}}
    Path(args.output).write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps({k:v["overall"] for k,v in result["views"].items()}),flush=True)
if __name__=="__main__": main()
