# Stage 01: Prompt Design

## Scope & Context Isolation
Load ONLY `_reference/stem-taxonomy.md` and files in this folder when designing new prompts. Do not load UI specs or calibration scripts unless auditing downstream fit.

## Inputs
- `_reference/stem-taxonomy.md` — Pillar definitions (`ai-ml`, `ds-stats`, `cs-algo`, `phys-math`) and the 5 prompt writing rules.
- Target pack type (`Daily Dive` 7-prompt cross-STEM mix or a 7-prompt single-pillar Themed Pack).

## Process
1. Draft 7 candidate prompts per pack following the 25-second readability limit (<= 12 words) and clear boundary rule.
2. Verify pillar diversity for Daily Dives (at least 3 of 4 STEM pillars represented across 7 prompts).
3. Record each prompt with a unique `id`, `pillar`, `promptText`, and `boundaryNote` explaining what is in/out of scope.

## Outputs
- `01_prompt_design/candidate-packs.json` — Uncalibrated 7-prompt pack drafts ready for answer bank curation.

## Human Review Gate
Before advancing to Stage 02 (`02_rarity_calibration/`), confirm:
- [ ] Every prompt is unambiguous within 3 seconds of reading.
- [ ] Each prompt plausibly supports 35–60+ distinct valid answers across obvious and niche depths.
- [ ] No prompt relies on trick phrasing or pure numeric trivia.
