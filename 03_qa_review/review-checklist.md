# Stage 03 Review Checklist (Human Gate)

## 1. Visual & Design Spec (`_reference/design-spec.md`)
- [x] Color palette implemented in `src/styles/abyss.css` (`#071324` pelagic midnight, `#02050B` hadal trench, `#2AF5D2` sonar cyan, `#FFB454` beacon amber, `#FF5E7E` overfit coral).
- [x] `Space Grotesk` + `Plus Jakarta Sans` + tabular `JetBrains Mono` numeric-only telemetry configured in `index.html` and `src/styles/abyss.css`.
- [x] Focal element implemented in `src/components/BathymetricGauge.tsx` (vertical desktop column + compact mobile top bar).
- [ ] Live visual browser inspection (pending Chrome remote debugging / manual `npm run dev` check).

## 2. Rarity & Prompt Calibration (`src/data/`)
- [x] 6 complete 7-prompt packs (42 prompts total) validated via `src/data/packs.test.ts`:
  - `daily-dive-001` (`02_rarity_calibration/sample-daily-dive.json`)
  - `daily-dive-002` (`src/data/dailyDive002.ts`)
  - `pack-ai-ml` (`src/data/packAiMl.ts`)
  - `pack-ds-stats` (`src/data/packDsStats.ts`)
  - `pack-cs-algo` (`src/data/packCsAlgo.ts`)
  - `pack-phys-math` (`src/data/packPhysMath.ts`)
- [x] Automated checks confirm unique prompt IDs, all 6 rarity tiers (`surface`, `trap`, `mid`, `rare`, `deep`, `krillion`) per prompt, and zero cross-entry alias collisions.
- [x] Short-acronym collision protection (`<= 4` chars exact match only) and `#` symbol preservation verified in `src/engine/matcher.test.ts`.

## 3. Build & Test Verification
- [x] `npm test` (`vitest run`): 2 test files, 11/11 tests passing.
- [x] `npm run build` (`tsc -b && vite build`): exited 0, 47 modules transformed into `dist/`.
