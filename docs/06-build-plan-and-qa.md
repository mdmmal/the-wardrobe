# 06 — Build sequence, acceptance gates and risk register

## Strategy
Build one complete slice before scaling art or recommendation content. The owner wants a personal tool, not a major project. Avoid schedule promises. Initial proof may fit a short focused iteration; asset quality and real photo processing are unknown until tested. Stop adding features once practical personal use is achieved.

### Gate A — asset/renderer proof (highest uncertainty)
Deliver in staged order: approved neutral approximate body illustration and landmarks (done), isolated tee visual and cuff occlusion (owner accepted), next swappable tee/trouser/shoe outfit and one outer/accessory contact (pending), then a small curated asset set, flat artwork, a few privately imported garment photos, three benchmark outfits, Layout/Mannequin switch, animated assembly and accessory overlay. Recolor only if separately validated. Sample data explicitly labeled. Test on actual iPhone. No live AI or backend. Pass if owner recognizes the intended silhouettes, accepts artwork quality, and all three looks compose without obvious clipping or floating accessories; motion and instant fallback work. If fail: fix anchor/mask spec or simplify art; do not mass-produce assets. A beautiful static mockup alone does not pass.

### Gate B — usable local closet
Add persistent CRUD, photo intake/crop/import, generic mapping, availability, body/profile editing, saved outfits and worn photos; versioned backup and restore. Verify offline cold launch and app update without data loss. Use actual 25–40 most-used garments gradually; no requirement to photograph all at once. Pass if real data can be saved/reopened/exported/restored with exact associations, no invented items, historical photos unaffected by edits. Provide installation instructions and sample data toggle separate from real data.

### Gate C — useful styling and shopping
Implement seed recipes, color and fit heuristics, anchor/occasion search, explainable outputs, wardrobe gap and candidate workflows, small learning library and feedback. Use owner-rated actual outfits before expanding. Pass if top recommendations are acceptable in practice (proposed 8/10) and gap analysis and candidate distinctness are correct. Owner can disagree or override. If few valid looks, show actionable missing roles rather than forcing results. Only then expand recipes and illustrations based on real use.

### Gate D — optional refinement
Device-test local background removal, optional AI tagging handoff, richer patterns, hats/jewelry, extra poses, export outfit image, wishlist links. Each is optional and must improve personal use. No subscription dependency, no direct integration unless owner explicitly changes scope. Prioritize manual fallback over perfection.

## Acceptance test matrix
| ID | Test | Expected result | Method |
|---|---|---|---|
| V01 | Assemble utility, elevated and vintage benchmark | Recognizable coherent layered art, correct slot order and cut | Owner/device visual |
| V02 | Change trousers and color in Layout | Same item and variant shown in Mannequin immediately | Automated state + visual |
| V03 | Real crop vs generic art vs missing asset | Correct provenance, graceful fallback, no hidden garment claim | Visual |
| V04 | Open cardigan/base tee; long top; trouser hem over shoe | No conspicuous clipping; unsupported combo explicitly fallback | Visual |
| V05 | Watch under sleeve, glasses/hat, bag strap | Correct mask or documented unsupported | Visual |
| V06 | Rapid switch Layout/Mannequin and replace piece mid-animation | Latest state wins, no duplicate overlays or locked controls | Device |
| V07 | Reduce Motion enabled | Immediate switch or minimal fade, no forced motion | Device |
| V08 | Large text, small screen, touch and orientation | Legible controls, no clipped primary action | Device |
| D01 | Add/edit/archive garment with blob | Local persistence, correct associations after reload | Integration |
| D02 | Record worn photo then edit outfit | Worn references original immutable revision | Integration |
| D03 | Export with photos and restore fresh DB | Counts, bytes/hashes and relations match | Integration |
| D04 | Malformed import, future schema, missing image | Error; existing DB unchanged | Integration |
| D05 | Quota/failure during save | No partial record or misleading success | Simulated failure |
| D06 | Offline restart after installation | Core features and essential assets available | iPhone offline |
| D07 | Service worker upgrade | New code loads; user records untouched | Device/integration |
| D08 | Inspect network and public deployment | No private data or references transmitted/published | Manual devtools |
| E01 | No closet or insufficient shoes | No invented complete outfit; missing role disclosed | Unit |
| E02 | Anchor piece and unavailable garment | Locked item respected; unavailable excluded | Unit |
| E03 | Candidate not owned | Only preview contains candidate; owned-only unchanged | Unit |
| E04 | Same garments with changed accessory | Core combination dedupe | Unit |
| E05 | Fixed input and seed | Deterministic order and explanations | Unit |
| E06 | Missing measurements, inconsistent units | Unknown fit; comparable measurements only | Unit |
| E07 | Duplicate purchase candidate | Redundancy noted; no inflated recipe unlock claims | Unit |
| E08 | Shipping unknown or price exceeds budget | Clear partial cost / budget warning | Unit |
| E09 | Owner rejects overly baggy combination | Feedback affects preference not universal rule | Unit + owner |
| E10 | User rates 10 real suggestions | Record acceptance and reasons; target 8/10, not guaranteed | Owner |
| I01 | Photo with light background, dark item, complex lace | Manual fallback available; no lost original | Device |
| I02 | Unsupported image format or oversized photo | Explain conversion/size; no crash | Device |
| I03 | Optional AI import invents IDs | Reject invalid references or ask confirmation | Unit |

Test IDs here are proposed; no tests executed in documentation task. Maintain test evidence with dates, device/browser, dataset version, steps, expected and actual result. Unit fixtures may use synthetic data; label it. Owner validation is distinct from software correctness.

## Risk register
| Risk | Severity | Mitigation / stop criterion |
|---|---|---|
| Generated garments inconsistent with mannequin | High | Normalize fixed pose/anchors; manual correction; pass Gate A before scale |
| Excessive asset workload | High | Start 15–20 or fewer; reuse variants; stop when target looks covered |
| Misleading fit or visual accuracy | High | Explicit approximation, real measurements and worn photos; no prediction claims |
| Weak recommendations despite technically valid rules | High | Actual closet trials, rejection reasons, small recipe set first |
| Local browser data eviction/loss | High | Versioned export/restore first, reminders, no guarantee of durable storage |
| Privacy leak in public repo or backup | High | Separate private folder, review deployment, network test, user-controlled sharing |
| Browser segmentation heavy/unreliable | Medium | Optional gated test, native/manual/Mac fallback |
| Recoloring breaks texture | Medium | Separate masks/shading or curated precolored variants |
| Retailer cross-origin restrictions or changed URLs | Medium | Manual photo/link import, editable search text; no scraping reliance |
| Fashion rule overconfidence | Medium | Label heuristics, support override and feedback, no arbitrary confidence scores |
| App grows into another major project | High | Four gates, no backend, defer nonessential features; owner reviews each gate |

## Immediate implementation handoff
Current next task: docs/12 — build one complete interchangeable outfit on the newly approved native master before expanding to 3 benchmark outfits and integrating canonical Layout/Mannequin state. Include a simple sample style editor, artifact of alignment references, transparent layer assets and visual test screenshots. No need to catalog actual closet before visual spike; no need to finalize full style library. Once visual system passes, collect body and preferred garment measurements, then actual wardrobe. Follow with the local app and recommendation engine. v0.2 procedural pilot is legacy; v0.5 depth proof owner-approved for isolated tee; v0.6 checkpoint documents master and contact-zone policy. Gate A remains open.

## v0.2 additional gates and tests
| ID | Test | Expected |
|---|---|---|
| S01 | Select footwear with 1 meaningful gap | One justified target, not three padded cards |
| S02 | Empty/incomplete closet | Provisional style targets only, no fabricated gap counts |
| S03 | Swap palette/cut in mission | Whole outfit rechecked; show conflict or revised visual and remaining needs |
| S04 | Ross in-store offline | Visual alternatives, no claim of store inventory |
| S05 | Shoe lock across recommendation | Never silently replace shoe; no valid outfit if none |
| S06 | Accessories only | Separate finishing benefit, do not inflate distinct core counts |
| S07 | Everyday comfort | Simple valid look without required accessory/layer; occasion still considered |
| S08 | All complete combinations weak or unsupported | Explicit abstention, distinguish experimental/hypothetical |
| S09 | Live search unavailable/quota exceeded | Guided search remains usable, no billable retry |
| S10 | Listing stale or uncertain | Source/time and unknown price/size flags; no checkout guarantee |
| S11 | Aligned custom art loaded | Validate dimensions, transparency, visual alignment and occlusion vs current pose; no implied fit. Mismatched art rejected or fallback |

These are proposed release tests, not executed. Gate A smoke tests are separately documented; Gate C must demonstrate honest category picks and visual mission flows with actual wardrobe evidence. Optional live provider experiment only with explicit owner approval after core functionality.

## v0.6 asset QA gates
See docs/10 and docs/12 for real evidence, next test matrix A00–A14, contact pair/triple strategy and proposed asset-effort stop threshold. Current device tests, complete outfit, alternative swaps, flat companion and multi-layer interaction are pending; no claim of Gate A completion.
