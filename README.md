# The Wardrobe

A free, private, local-first personal stylist and closet organizer. Four tabs: Style, Closet, Shop, Looks. Use actual owned garments to assemble outfits, remember saved/worn combinations, and shop for justified gaps. No cloud wardrobe, paid APIs, live stock or fit predictions.

**Start with [current status and next work](STATUS.md).** Counts are unweighted work items, not product-completion percentages. The approved V1 design and application source exist; owner/device acceptance is still required. Default production artwork covers the original six equivalents; the larger art branch is independent and not automatically approved. Layout uses original photos when mannequin rendering is unsupported.

## Run privately

Node 22 and Python 3.12 recommended; exact direct dependencies and npm transitive lock are in the repo.

```sh
npm ci
python3 -m pip install -r requirements.txt
npm test
npm run build:app
python3 -m http.server 8765 --bind 127.0.0.1 --directory app/dist/release
```

Open http://127.0.0.1:8765/ on the same computer. The installable PWA is not the archived mockup. The [owner-only deployment](https://the-wardrobe-v1.leantrout6.chatgpt.site) is not automatically updated from main; see the current tracker and change history for the validated release. See [app run/phone instructions](app/README.md).

## Test and track

```sh
npx playwright install chromium webkit
npm run test:browser
node app/browser-runner.cjs --webkit
npm run status:check
```

[CI](.github/workflows/ci.yml) is configured to run the full source and synthetic browser suites on main pushes/PRs, separately per engine. Local QA only; no deployment. Check real results for the exact commit. Desktop/Playwright WebKit is not actual iPhone Safari. Current alternate Chromium evidence and any account-side CI blockers are recorded in the tracker.

- [Working rules](AGENTS.md) · [current tracker](STATUS.md) · [change history](CHANGELOG.md)
- [Approved Design 03](docs/21-design-handoff-03.md) · [implementation scope](docs/22-v1-implementation-plan.md)
- [Master acceptance checklist](docs/34-master-production-checklist.md) · [current app handoff](docs/52-shopping-consolidation-and-development-handoff.md)
- [Art contract](docs/33-mannequin-integration-handoff.md) · [release/rollback](docs/70-release-compatibility-and-rollback-boundary.md)

`app/` is the integrated source; `design/approved-v1/` and `prototype/closet-v0101/` are historical references; `prototype/outfit-v09/` preserves the original renderer; `docs/` holds decisions and historical evidence. See the previous [full README](https://github.com/mdmmal/the-wardrobe/blob/0aa7e7d16694bf1a0169548c35868b3d3b2b24f2/README.md) for the checkpoint index. Do not change the approved UI or rewrite historical references.

**Privacy:** the repository is intended to be private; visibility was observed public on Dec 19. Owner should change it back to private. Never upload private data or publicly deploy personal artwork; keep backups independently. No real wardrobe data is used in CI.
