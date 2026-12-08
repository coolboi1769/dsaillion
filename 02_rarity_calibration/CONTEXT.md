# Stage 02: Rarity Calibration & Answer Banks

## Scope & Context Isolation
Load ONLY `_reference/rarity-rubric.md`, `01_prompt_design/candidate-packs.json`, and files in this folder.

## Inputs
- `01_prompt_design/candidate-packs.json` — Approved prompts from Stage 01.
- `_reference/rarity-rubric.md` — 6-tier scoring table, Levenshtein matching constraints, and crowd share guidelines.

## Process
1. Populate **35–60+ valid canonical answers** per prompt across all 6 rarity tiers (`surface`, `trap`, `mid`, `rare`, `deep`, `krillion`).
2. Add comprehensive `aliases[]` for acronyms, alternate spellings, author attributions, and common shorthand (e.g., `sgd`, `adamw`, `l-bfgs`, `k-means`).
3. Calibrate `trap` (`Overfit`, 15 pts / 150 m) carefully: place answers that STEM practitioners consider "clever" but actually recall quickly (e.g., `GELU`, `XGBoost`, `HDBSCAN`).
4. Assign realistic `crowdPct` values whose total + `"Other long-tail"` sums cleanly to ~100% for *The Catch* breakdown, and include a crisp 1-line `fact` snippet for top/notable entries.

## Outputs
- `02_rarity_calibration/sample-daily-dive.json` — Calibrated prompt bank matching the app's runtime TypeScript schema.

## Human Review Gate
Before advancing to Stage 03 (`03_qa_review/`), confirm:
- [ ] Every prompt has answers in all 6 tiers, including at least 3–5 `krillion` (1,000 m) gems.
- [ ] Short acronyms (<= 4 chars) have explicit aliases since Levenshtein distance is `0` for <= 4-char tokens.
- [ ] No factual errors or misclassified tier boundaries (e.g., `PyTorch` accidentally placed in `rare`).
