"""Lightweight local checkpoint verification. Standard library only.
This validates artifacts/contracts, not aesthetic quality or browser behavior.
Run from any cwd: python tests/check_asset_checkpoint.py
"""
from pathlib import Path
import hashlib
import json
import struct

root = Path(__file__).resolve().parents[1]
m = json.loads((root / "spec/renderer-assets-v06.json").read_text())
old = json.loads((root / "prototype/depth-v05/depth-manifest.json").read_text())
geometry = json.loads((root / "spec/master-geometry.json").read_text())

def check_png(record):
    file = (root / record["file"]).resolve()
    assert file.is_relative_to(root) and file.is_file(), f"invalid path {file}"
    raw = file.read_bytes()
    assert hashlib.sha256(raw).hexdigest() == record["sha256"], f"changed {file}"
    assert raw[:8] == b"\x89PNG\r\n\x1a\n" and raw[12:16] == b"IHDR"
    w, h, depth, color = struct.unpack(">IIBB", raw[16:26])
    assert [w,h] == record["canvas"] == [992,1585]
    assert depth == 8 and color == 6, f"not expected 8-bit RGBA {file}"
    return raw

assert m["master"]["id"] == geometry["masterId"] == old["masterId"]
master = check_png(m["master"])
assert m["master"]["sha256"] == geometry["sha256"]
a, = m["assets"]
assert a["poseId"] == m["master"]["id"] and a["id"] == old["assetId"]
tee = check_png(a["worn"])
assert (root/"prototype/depth-v05/assets/pilot-front-a-v3__master.png").read_bytes() == master
assert (root/"prototype/depth-v05/assets/tee-ecru__worn-cutout.png").read_bytes() == tee
assert a["placement"] == old["placement"] == {"x":0,"y":0,"scale":1}
assert a["visibility"]["rearSleevePaths"] == old["rearSleevePaths"]
assert a["visibility"]["hideBaseRects"] == old["hideBaseRects"]
assert a["visibility"]["applyOnlyWhenActive"] is True
for x,y,w,h in a["visibility"]["hideBaseRects"]:
    assert x>=0 and y>=0 and w>0 and h>0 and x+w<=992 and y+h<=1585
assert a["status"] == "isolated-visual-approved"
assert a["ownerVisualApproval"]["scope"] == "single tee corrected sleeve visual only"
assert not a["crossGarmentTested"] and not a["deviceTested"] and not a["productionReady"]
assert m["compatibility"]["default"] == "unverified"
assert m["compatibility"]["pairs"] == m["compatibility"]["triples"] == []
assert m["releaseGateA"] == "open"
assert a["flat"] is None
assert all((root/"prototype/depth-v05/qa"/f"{mode}-{bg}.png").is_file()
           for mode in ("before","after") for bg in ("light","dark"))
assert (root/"prototype/depth-v05/qa/cuff-comparison.png").is_file()
print("PASS: native PNG header/shape, exact hashes, replay identity, pose and mask equality, explicit approval scope, unverified combinations and open Gate A.")
