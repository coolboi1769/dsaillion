# DSAillion Agent Workflow Map

DSAillion is a Krillion-inspired daily inverse-trivia game for Data Science, AI, and STEM.
Follow this numbered Interpretable Context Methodology (ICM) pipeline when designing, calibrating, or verifying prompt packs and UI changes. Load only the stage folder you are working in plus its listed `_reference/` files.

## Stage Routing

1. **`01_prompt_design/`** — Draft 7-prompt Daily Dives and Themed STEM Packs.
   - Read: `01_prompt_design/CONTEXT.md` and `_reference/stem-taxonomy.md`.
   - Output: `01_prompt_design/candidate-packs.json`.
   - Gate: Human confirms prompt clarity, pillar diversity, and answer-space depth.

2. **`02_rarity_calibration/`** — Curate 30–60+ valid answers, aliases, and 6-tier rarity scores per prompt.
   - Read: `02_rarity_calibration/CONTEXT.md` and `_reference/rarity-rubric.md`.
   - Output: Calibrated JSON packs (starting with `02_rarity_calibration/sample-daily-dive.json`).
   - Gate: Human confirms tier placement, short-acronym aliases, and crowd percentages.

3. **`03_qa_review/`** — Verify matching rules, edge cases, and visual spec compliance before shipping.
   - Read: `03_qa_review/CONTEXT.md`, `_reference/rarity-rubric.md`, and `_reference/design-spec.md`.
   - Output: Signed-off `03_qa_review/review-checklist.md` authorizing build/release.
