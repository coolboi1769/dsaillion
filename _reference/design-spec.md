# DSAillion Frontend Design Specification

## 1. Grounding & Creative Brief

- **Subject**: **DSAillion** — a fast-paced, 25-second-per-round inverse-trivia game for data scientists, ML engineers, mathematicians, and STEM practitioners.
- **Core Job**: Create palpable tension during a 25-second sprint to recall an obscure concept, then reward that recall with a visceral sense of plunging downward through oceanic/latent-space bathymetry.
- **Audience**: Engineers, researchers, and students who appreciate scientific instrumentation, clean telemetry, and zero fluff.

## 2. Design Token System

### Color Palette (6 Named Values)

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--abyss-pelagic` | `#0A1F3D` | Upper ocean / primary surface blue canvas |
| `--abyss-hadal` | `#1D0C3F` → `#060212` | Deep trench purple canvas blended in via `--depth-ratio` |
| `--bathysphere-slate` | `#0E1F38` | Elevated instrument panel & prompt housing |
| `--sonar-cyan` | `#2AF5D2` | Active telemetry, valid match highlight, top-tier bioluminescence |
| `--beacon-amber` | `#FFB454` | Countdown urgency (< 7s), mid-rare depth callouts |
| `--overfit-coral` | `#FF5E7E` | Invalid guess pulse & the 15-pt "Overfit" trap tier warning |
| `--telemetry-ice` | `#E8F1FA` | Primary readable text |

*(Supporting muted ink: `#8CA4C4` derived from `--telemetry-ice` at reduced saturation for secondary captions.)*

### Typography

- **Display & Prompts (`--font-display`)**: `Space Grotesk` (weights 500, 700) — geometric precision without feeling sterile; used for the title, 7-round prompts, and tier reveals.
- **UI Body (`--font-sans`)**: `Plus Jakarta Sans` (weights 400, 500, 600) — warm, legible controls, mode selectors, and explanations.
- **Numeric Telemetry (`--font-mono`)**: `JetBrains Mono` (tabular-nums) — strictly reserved for numeric readouts: `25.0s` countdown, `4,250 m` cumulative depth, round `3/7`, and `%` crowd shares in *The Catch*. Never used for decorative uppercase eyebrows.

## 3. Layout Concepts & ASCII Wireframes

Alignment: **Center-anchored primary stage (`max-width: 720px`)** flanked on desktop by a **dedicated vertical Bathymetric Descent Gauge** (our single memorable focal element), collapsing cleanly into a compact top depth bar on mobile (`< 768px`).

### A. Home / Dive Selection Screen

```text
+-------------------------------------------------------------------+
|  DSAillion                               [Audio: On]  [Stats]     |
+-------------------------------------------------------------------+
|                                                                   |
|        Descend into the Neural Abyss.                             |
|        7 prompts. 25 seconds each. Rarer answers sink deeper.     |
|                                                                   |
|   +-----------------------------------------------------------+   |
|   |  Daily Dive #001                           [ Begin Dive ] |   |
|   |  7 cross-STEM prompts · Max 7,000 m                       |   |
|   +-----------------------------------------------------------+   |
|                                                                   |
|   Themed Packs                                                    |
|   [ AI & ML ]   [ Data & Stats ]   [ CS & Algos ]   [ Physics ]   |
|                                                                   |
+-------------------------------------------------------------------+
```

### B. Active Gameplay Screen (Zoomed Edge-Graph Background)

```text
  (o)──────────(o)──────────(*)──────────(o)──────────(o)   L1 · 1,000 m
    \        /    \        /   \        /    \        /
     \      /  +----------------------------------+  /      L2 · 2,000 m
      \    /   | Round 3/7   1,450 m · 25.0s [==] | /
  (o)──(o)─────| Name a dim. reduction algorithm.  |──(o)
       \       | [ Type an answer...     ] [Lock] | /
        \      +----------------------------------+
         \       /        \         /        \
  (o)──────────(o)──────────(o)──────────(o)──────────(o)   L3 · 3,000 m
```

### C. Post-Game Breakdown ("The Catch")

```text
+-------------------------------------------------------------------+
|  Final Depth: 4,650 m — Abyssopelagic (Latent Trench)             |
|  [ Share Dive Summary ]                     [ Return to Surface ] |
+-------------------------------------------------------------------+
|  1. Activation function        Swish          600 m (Manifold)    |
|     Crowd: ReLU 44% · GELU 19% (Overfit) · Swish 4% · Sin 0.1%    |
|  2. Graph shortest-path algo   Johnson's      850 m (Eigen-Cut)   |
|     ...                                                           |
+-------------------------------------------------------------------+
```

## 4. Design Principles & Pass-2 Self-Critique

### Principles
1. **One Memorable Focal Element**: A full-bleed 8-layer Directed Acyclic Edge Graph spanning horizontally across the viewport like Krillion's ocean backdrop—each answer draws a glowing cubic Bézier edge down one node layer, and each new question smoothly pans the viewport camera downward through the graph.
2. **Zero Input Friction**: Auto-focused input on round start, `Enter` submits, invalid inputs shake softly inline with immediate retry guidance (`"Not in the bank — try another spelling or concept"`), never blocking typing.
3. **Calm, Purposeful Motion**: Only animate state transitions that carry information—the countdown bar sweep, downward edge draw + probe descent along the graph, and the reveal of "The Catch" distribution bars. Respect `prefers-reduced-motion`.

### Pass-2 Critique (Anti-Cliché Audit)
- *Check*: Does `#071324` + `#2AF5D2` risk looking like generic "dark mode + neon green" AI slop?
  - *Revision*: Keep `#071324` deeply pelagic navy-indigo (not flat `#0B0B0B` near-black) and pair `#2AF5D2` with warm `#FFB454` sonar amber and `#FF5E7E` coral so the palette reads as scientific oceanographic telemetry rather than cyberpunk neon.
- *Check*: Are there generic ALL-CAPS eyebrows, `→` button arrows, or uniform card grids?
  - *Revision*: Removed all `→` arrows from CTA labels (`Begin Dive`, `Lock`, `Share Dive Summary`), removed decorative uppercase eyebrows above headings, and limited `JetBrains Mono` strictly to numeric telemetry (`25.0s`, `4,650 m`, `44%`). Mode selection uses a single featured Daily Dive band above compact horizontal pack pills rather than identical SaaS cards.
- *Check*: Copy tone.
  - *Revision*: Direct, active-voice controls (`Begin`, `Lock`, `Share Dive Summary`, `Return to Surface`) with plain-language inline error guidance.
