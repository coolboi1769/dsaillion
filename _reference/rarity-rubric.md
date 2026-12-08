# DSAillion Rarity & Scoring Rubric

DSAillion adapts Krillion's inverse-popularity scoring mechanics to Data Science, AI, and STEM knowledge. Instead of rewarding the first textbook answer a player recalls, deeper descent rewards obscure, valid, domain-specific concepts.

## Depth Conversion

- **1 point = 10 meters (m)** of descent into the Neural Abyss.
- **7 prompts per Dive** -> Maximum score is **700 points (7,000 m)**.
- **25 seconds per prompt** -> Unlimited guesses allowed until a valid match is recorded or the timer reaches `0.0s`. Invalid or unrecognized guesses trigger a brief shake/feedback state without ending the round.

## The Six Rarity Tiers (+ Miss) — Paper Citation Penalty

Base depth for any valid answer is **1,000 m**, reduced by a **citation commonality penalty** derived from scholarly paper citations (`paperCitations`). The more widely cited a terminology is across research papers, the heavier its penalty:

| Tier ID | Display Name | Paper Citations | Citation Penalty | Points | Final Depth | Meaning |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `miss` | **Timeout / Unmatched** | — | -1,000 m | 0 | 0 m | Timer expired without a valid matched entry. |
| `surface` | **Surface** | 120,000+ | -900 m | 10 | 100 m | Ubiquitous textbook terminology (`ReLU`, `Normal`, `PCA`). |
| `trap` | **Overfit** | 20,000 – 119,999 | -850 m | 15 | 150 m | Heavily cited practitioner staple (`GELU`, `AdamW`, `XGBoost`). |
| `mid` | **Latent** | 3,500 – 19,999 | -700 m | 30 | 300 m | Moderately cited mid-depth terminology. |
| `rare` | **Manifold** | 600 – 3,499 | -400 m | 60 | 600 m | Specialized literature method, theorem, or artifact. |
| `deep` | **Eigen-Cut** | 80 – 599 | -150 m | 85 | 850 m | Niche specialist sub-field terminology. |
| `krillion` | **One in a DSAillion** | < 80 | 0 m | 100 | 1,000 m | Ultra-rare research gem pulled under a 25-second clock. |

## Bathymetric Abyss Strata (Cumulative 7-Round Depth)

- **0 – 700 m**: *Epipelagic (Surface Layer)*
- **701 – 1,800 m**: *Mesopelagic (Twilight Manifold)*
- **1,801 – 3,500 m**: *Bathypelagic (Midnight Gradient)*
- **3,501 – 5,500 m**: *Abyssopelagic (Latent Trench)*
- **5,501 – 7,000 m**: *Hadal Trench (Singularity Floor)*

## Deterministic Fuzzy & Alias Matching Rules

1. **Normalization**: Lowercase, trim whitespace, collapse hyphens/underscores/multiple spaces, strip trailing punctuation, and normalize common Greek/math spellings (`l2` = `ridge`, `k-means` = `kmeans`, `naive bayes` = `naïve bayes`).
2. **Exact & Alias Lookup**: Check canonical term and explicit `aliases[]` first for zero-ambiguity instant matching.
3. **Typo Forgiveness (Levenshtein)**:
   - Length <= 4 chars: exact/alias match only (prevents `svm` matching `svd` or `cnn` matching `rnn`).
   - Length 5–8 chars: max edit distance `1` (e.g. `backpropogation` -> `backpropagation` or `kruskall` -> `kruskal`).
   - Length >= 9 chars: max edit distance `2`.
4. **Crowd Simulation Consistency**: Every curated answer includes a realistic simulated crowd percentage (`crowdPct`) whose sum across all listed entries + `"Other valid / long-tail"` aligns with its tier band for *The Catch* post-game breakdown.
