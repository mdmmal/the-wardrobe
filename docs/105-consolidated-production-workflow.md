# Consolidated production workflow — owner decision, December 22, 2026

## Purpose

Owner authorized larger implementation assignments to conserve ChatGPT/Codex
usage and reduce time spent on repeated planning, documentation, setup and
regression runs. This is a production operating decision, not a scope cut or
permission to lower the verification bar. Keep the 73 work items and their
original acceptance criteria in [STATUS](../STATUS.md) / [master checklist](34-master-production-checklist.md).
Decisions live here and in AGENTS; actual progress lives in status.yml.

At adoption: 27 verified, 13 source-complete pending acceptance, 22 partial,
9 open, 2 external art responsibilities. 44 incomplete application items plus
2 external art items. The owner's planning estimate was approximately 65%
overall, with 45–75 active development hours remaining (not a measurement
or delivery deadline). Re-estimate from actual package outcomes, not number
of messages, calendar hours, or artificially split tasks.

## One shared project, six packages

Repository `mdmmal/the-wardrobe` is authoritative, including when work moves
between conversations. Open a private ChatGPT Project named The Wardrobe
for planning, owner evidence and decisions. Move existing eligible project
chats there; add the project instructions below. On desktop use Codex with
the same local Git repository as the implementation project; its threads
and isolated worktrees coordinate development without sharing a dirty
checkout. Do not require both tools or duplicate the same work in both.

| Package / thread | Scope (primary outstanding checklist items) | Recommended implementation effort | Completion evidence |
|---|---|---|---|
| A — Reliability (ACTIVE) | 1.6; 2.1 persistence; 3.6; 8.1–8.3, 8.5–8.6; process x.1 | Sol High for risky storage; Sol Medium for bounded QA/build fixes; Astra Medium only for a specific unresolved root cause or final independent safety review | Exact original/prepared/history bytes across edits, restore, upgrade and reopen; real native browser failures honestly resolved; protected owner iPhone trial; no destructive reset |
| B — Intelligent intake | 2.2, 2.4–2.5, 2.7–2.11; remaining intake part of 2.1; process x.5 | Sol Medium for flow, crop geometry, capture, UI and test harness; Sol High for mask/attribute algorithms; Astra Medium for failed real-photo qualification or tricky semantic analysis | Mandatory capture/import quality; one-screen editor; crop-local cutout/refinement; realistic photo benchmark disjoint by garment, real user photos only local/authorized; confirm likely color/material/type/wash, abstain uncertain; fallback brushes only; boxy != cropped |
| C — Editorial presentation | 3.3; layout portion of x.5 | Sol Medium for layout; Sol High for geometry/compositing edge cases; visual review using phone-sized captures | Uniform display and conservative lighting/orientation cleanup; preserves originals and true garment appearance; mixed garment proportions/shoes/accessories and layout fallback; no fabricated photo fidelity |
| D — Mannequin, art and recoloring | 1.5, 4.1, 4.3, 4.6–4.10, 7.1–7.5 | Sol Medium for deterministic integration; Sol High for coordinate/region mapping and immutable links; Astra Medium for difficult material-mask fidelity or independent review | Art branch remains independently versioned; native swap/fit and golden phone-scale checks; owner-approved subset first; independent regions/material-aware color mapping after base compatibility; historical art unchanged |
| E — Styling and consolidated shopping | 5.3–5.6, 5.8; 6.2–6.5, 6.13 | Sol Medium for rules/tests/UI; Sol High for tradeoffs, conflicting constraints, evaluation; Astra Medium only for hard design/logic review | Evidence-based outfit rules including untagged Everyday flow without false certainty; owner wearability ratings; size-aware same-store alternatives, max-two-retailer default, manual availability and honest total cost; actual owner shopping trial |
| F — Integrated release | 8.7–8.12 | Sol Medium for execution and UI polish; Sol High for regression failures; Astra Medium for one independent release review if justified | Current full source and native gate, release inputs reproducible, iPhone performance/accessibility, protected backup/restore/offline test, end-to-end owner acceptance; authorized private publish only |

Package A is active; 8.10 regression, 8.11 owner trial and 8.9 reproducible
release also constrain earlier packages. P0 owner-v6 photo persistence
remains the first release blocker. See [docs/104](104-native-webkit-recovery-review.md).
Do not make the owner re-enter real clothes until safe persistence and recovery
are proven. A later package can prepare independent, bounded design/research
or art evidence without claiming an integrated pass; actual app integration
is serialized. The art branch remains solely art-owned. Do not start a
duplicate intake or application thread on a different checkout of main.

## Model and usage routing

Current model-picker names as of adoption (availability can vary by plan or
surface). Use the equivalent efficient or advanced choice if these names
change; the host/user selects the model and effort. Repository instructions
cannot change the model selector, enforce token limits or purchase credits.

| Work | Model / setting | Usage policy |
|---|---|---|
| Chat-only questions, plain status, scope decisions and reading concise evidence | GPT-6.2 Sol Instant | Ordinary text chats on Instant do not draw on shared allowance; don't start an agentic implementation for a status question |
| Routine code, targeted tests, small review, straightforward UI, batch documentation | GPT-6.2 Sol Medium, Standard speed | Default implementation; group related checks and avoid unnecessarily large inputs |
| Nontrivial algorithms, migration, privacy, recovery, regression diagnosis | GPT-6.2 Sol High, Standard | Scoped difficult work; fall back to Medium after the difficult decision is tested |
| Genuinely hard cross-system defect, competing architectures, high-risk independent review | GPT-6.3 Astra Light/Medium, Standard, if available | Bounded escalation after focused evidence shows why the cheaper route is insufficient, not default for every task |

No auto-purchased credits, API keys, fast/ultrafast paid acceleration, new
paid service or repeated model/image generation without owner budget approval.
Do not assume Instant agentic actions are free; automatic higher reasoning
and image generation can count. Plus shared usage has a five-hour and weekly
limit; model effort, context, tools and task size affect consumption. A
project or parallel threads do not multiply allowance. Plan by package
outcomes: inspect Settings > Usage before/after a development block if
available; record actual starts/ends or measured usage only when visible.
Avoid invoking expensive models just to summarize logs. No fixed rate or
guarantee of 3–5 tasks per five-hour window.

## Execution and handoff

1. At start, check current remote main SHA, status.yml's relevant rows,
   current package and latest checkpoint. Read only relevant source/tests
   and evidence. If dirty/concurrent work exists, isolate the assignment;
   never reset or implicitly discard unrelated changes.
2. State concise deliverable, checklist IDs, dependencies, acceptance and
   stop conditions. Implement related subproblems in one assignment with
   focused tests on actual changes. Reproduce defects before fixing when
   practical. Use real photos for recognition quality; synthetic cases
   remain valid for deterministic storage/geometry logic.
3. At safe coherent checkpoints preserve code and evidence. Run full source
   regression at code-package integration and again only if relevant changes
   invalidate it; full native current-build acceptance before release.
   Hosted CI on pushes is not bypassed. Failed/blocked/not-run is not PASS.
   Evidence must distinguish engine, profile, build, fixture provenance and
   actual device. Process-only edits check links/status, not redundant
   runtime tests.
4. Record a single concise checkpoint: package / IDs, parent+commit SHA,
   changed files, verified results and limitations, next executable action,
   blocked owner decisions. Update status.yml only for actual evidence and
   regenerate STATUS. Do not maintain duplicate dashboards or reports.
5. Continue within the package while useful work remains; ask only when a
   real approval, device/owner evidence, scope or budget decision is needed.
   On a hard blocker, record the exact error, one or more meaningful
   alternate routes if available, and what would unblock it. Do not keep
   retrying identical infrastructure failures or generate new substitute
   tasks merely to consume time. Stop if usage/reset or authorization blocks
   further work; leave a usable checkpoint for the next thread.

Keep one application integrator on main at a time. Parallelize only truly
independent files/branches (e.g., art on art/mannequin-integration versus
application); no automatic delegation unless the user authorizes it. Review
diffs, base SHA and tests before bringing a worker's changes into main.
Threads/worktrees reduce context reload and merge collisions, but parallel
agents also use the same allowance; default to one active implementation
thread plus a planning/status thread. Restart a stale/very long conversation
from this repo checkpoint rather than copying its entire transcript.

## Copyable ChatGPT Project instructions

> The Wardrobe uses GitHub mdmmal/the-wardrobe as its authoritative record.
> Read AGENTS.md, docs/105-consolidated-production-workflow.md and the relevant
> STATUS.md entries. Execute the active package in coherent testable batches,
> default to efficient reasoning, and escalate only for bounded difficult
> problems. Preserve private local data and the art branch. Report actual
> evidence, commit a coherent verified checkpoint, and stop only for a
> dependency, approval or meaningful acceptance milestone. No paid APIs,
> paid credits, public deployment, data resets or fake validation. Status
> questions should stay concise. Do not repeat the history.

Official product references (checked on adoption):
- [ChatGPT Projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)
- [Codex project threads and worktrees](https://openai.com/index/introducing-the-codex-app/)
- [Choosing models](https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt)
- [ChatGPT and Codex shared usage](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits)
- [Codex usage and plan limits](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)
