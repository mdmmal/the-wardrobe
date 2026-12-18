# 07 — Research register and reference analysis

## What was actually verified
Public technical documentation was consulted on 2026-12-17. These sources support technical feasibility, not implementation success or stylist-level accuracy. No prototype, iPhone benchmark, asset library or garment measurements were tested in this documentation task.

| Source | Relevance / limitation |
|---|---|
| [MDN IndexedDB basics](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Basic_Terminology) | Browser structured persistence and transactions; no guaranteed permanent storage |
| [MDN storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) | Browser storage limits/eviction motivate backup; device specifics need testing |
| [MDN Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache) | Cache resources for app shell; implementation responsible for updates |
| [web.dev offline data](https://web.dev/learn/pwa/offline-data) | Local storage and cache scope considerations |
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Static hosting available with GitHub Free public repos; policy/limits apply; no private data publication |
| [Apple subject lift](https://support.apple.com/en-mide/guide/iphone/iphfe4809658/27/ios/27) | Native user-driven photo cutout; not automatic browser integration |
| [IMG.LY background-removal-js](https://github.com/imgly/background-removal-js) | Browser-local candidate, AGPL; verify exact version/model and obligations before adopting |
| [BRIA RMBG 2.0 model card](https://huggingface.co/briaai/RMBG-2.0) | Noncommercial background-removal candidate; verify license, model size, runtime on iPhone |
| [Put This On — outfit composition](https://putthison.com/how-to-put-together-a-successful-outfit/) | Practitioner principles of color, silhouette and texture; not experimental guarantee |
| [Primer — silhouette](https://www.primermagazine.com/2017/learn/experiment-with-silhouette-to-revolutionize-your-look) | Practitioner distinction between silhouette and fit; useful heuristic |

Further research candidates (not comprehensively reviewed here): Permanent Style menswear essays, Alan Flusser's Dressing the Man, garment measurement guides from relevant retailers, Apple home screen installation documentation, MDN SVG masking and Web Animations APIs, local model/runtime licensing. Do not imply every fashion rule in seed docs is sourced or validated; those rules are initial design synthesis. Verify exact dependencies and licenses in implementation. No third-party fashion photographs should be bundled into public app without appropriate rights.

## User-provided reference inventory
The ten screenshots establish desired aesthetics; garment brands and exact products are not verified. File mapping below follows visual inspection of supplied references (check against private copies if needed). The screenshot UI is not part of the design reference.
| Reference | Visual ingredients | Reusable logic |
|---|---|---|
| IMG_9641 | Cobalt cardigan, white tee/trousers, orange beanie, brown/white loafers | Light base, strong primary color, small complementary accent, relaxed silhouette |
| IMG_9643 | Washed brown graphic zip hoodie, taupe multi-pocket cargos, wheat boots | Tonal earthy workwear, bulky trousers balanced by boots |
| IMG_9644 | Washed black hooded work jacket, dark wide work pants, wheat boots, bag | Tonal charcoal with contrasting footwear and texture |
| IMG_9645 | Dark graphic hoodie, oversized washed grey utility cargos, white sneakers and cap | Graphic focal point, wide bottoms and substantial shoes |
| IMG_9646 | Cream/navy raglan sweatshirt, light jeans, cream retro runners, cap | Vintage sportswear, repeated blue/cream tones |
| IMG_9648 | Navy sweatshirt, white tee layer, stone cargos, jewelry | Muted neutrals with intentional visible underlayer |
| IMG_9656 | Olive textured knit, wide black jeans, black shoes, jewelry | Texture and restrained palette, shorter top and wide lower half |
| IMG_9652 | Navy/cream rugby, ivory carpenter trousers, brown derby shoes, cap/bag/watch | Heritage sport and refined workwear mix; repeated leather |
| IMG_9650 | Brown striped knit polo, cream trousers, white/brown low-profile sneakers | Warm contrast, clean relaxed silhouette |
| IMG_9651 | Beige cable cardigan, dark brown pleated trousers, brown loafers and gold accessories | Tonal refinement, texture, relaxed tailoring |

Concept board: `private-reference/concept-board.png`, generated during design discussion. Contains speculative UI and sample inventory/prices, not actual wardrobe, production artwork or live data. The numbers in that board are illustrative only. Private images copied into archive to preserve project context; not cleared for redistribution. User preference for both layout and illustrated mannequin, with animated transition and optional worn photo, is recorded in decision ledger.

## Unresolved evidence requirements
1. Actual body ratios, garment dimensions, owner style dislikes, budget, closet inventory and preferred photo workflow.
2. Whether consistent artistic layers can be produced with reasonable manual preparation; compare AI-assisted raster vs authored SVG/hybrid using benchmark looks.
3. Whether owner finds illustrated approximations useful and attractive; actual wearable feedback is required.
4. Local storage, image crop/format support, offline PWA installation and performance on target iPhone.
5. Optional segmentation quality, package and model license, device memory and startup overhead.
6. Actual free hosting availability and asset publication rights at deployment; no promise about future policies.
7. Whether recommendations improve over a simple curated lookbook; compare owner acceptance and time to choose outfits before expanding complexity.

## v0.2 shopping research leads
Previously discussed sources (recheck current terms and actual availability before implementation):
- https://channel3.ai/developers — product discovery lead; advertised allowance is not proven entitlement or coverage.
- https://serpapi.com/google-shopping-api — structured shopping search lead; verify current free plan.
- https://shopify.dev/docs/agents/catalog/global-catalog — catalog lead; check profile and use restrictions.
- https://developer.ebay.com/develop/get-started/get-started-on-a-buying-application — approval-dependent API.
- https://www.rossstores.com/ — in-store guidance, not an inventory source.
- https://www.marshalls.com/ — online catalog not synonymous with store stock.
No authenticated provider queries or additional provider verification in this update; all external integrations remain research candidates.

## v0.3–v0.6 observed asset evidence
No new external research or shopping providers tested in consolidation. The exact approved pose and failed v0.3/v0.4 single-layer experiments are documented in docs/10 and evidence/asset-experiments. v0.5 independent Canvas re-render changed only the expected cuff regions; owner approved the resulting sleeve appearance. The dressed image differed from master body pixels; preserve actual master. Browser execution and iPhone evidence for depth test, scalability, auto segmentation and recommendations remain unverified. These observations supersede the initial “no prototype tested” status only for the specific visual experiments, not the original external feasibility claims.
