# Stage 03: QA Review & Release Gate

## Scope & Context Isolation
Load `_reference/rarity-rubric.md`, `_reference/design-spec.md`, and calibrated outputs from `02_rarity_calibration/` when verifying packs and UI behavior.

## Inputs
- `02_rarity_calibration/sample-daily-dive.json` (and subsequent calibrated pack JSONs).
- `_reference/rarity-rubric.md` — Matching & scoring specification.
- `_reference/design-spec.md` — UI layout, typography, and interaction rules.

## Process
1. Validate schema integrity (unique IDs, valid tier keys, non-empty aliases, crowd percentage sanity).
2. Run deterministic fuzzy-matcher edge-case checks (short acronym collisions like `SVD` vs `SVM`, hyphenated terms, typo tolerance of distance 1–2).
3. Playtest the 25-second round flow and inspect *The Catch* breakdown & responsive Bathymetric Descent Gauge.

## Outputs
- `03_qa_review/review-checklist.md` — Signed-off verification report authorizing promotion into `src/data/` for production.

## Human Review Gate
Final sign-off required before shipping a pack or UI milestone:
- [ ] Zero false-positive cross-matches on 3–4 letter acronyms.
- [ ] All 7 prompts playable cleanly inside 25 seconds with intuitive inline retry feedback.
- [ ] Visual review passes `_reference/design-spec.md` token and anti-cliché audit.
