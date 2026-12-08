# STEM Taxonomy & Prompt Design Guidelines

## Four Core Subject Pillars

Every Daily Dive mixes across all four pillars so specialists cannot cruise on one domain alone, while Themed Packs isolate a single pillar.

1. **`ai-ml` — AI & Machine Learning**
   - Optimizers, loss functions, neural architectures, attention variants, activation functions, RL algorithms, classical ML, famous benchmark datasets, foundation papers.
2. **`ds-stats` — Data Science & Statistics**
   - Probability distributions, hypothesis tests, dimensionality reduction, clustering metrics, sampling/MCMC methods, causal inference estimators, Python/R ecosystem libraries.
3. **`cs-algo` — Computer Science & Algorithms**
   - Graph algorithms, sorting/hashing structures, NP-complete problems, consensus protocols, database isolation/indexing, compilers, complexity classes.
4. **`phys-math` — Physics & Applied Mathematics**
   - Named theorems/inequalities, PDEs, constants, SI derived units, elementary particles, linear algebra decompositions, topological/numerical methods.

## Prompt Writing Rules

A great DSAillion prompt MUST satisfy all five criteria:

1. **Clear Boundary**: Anyone in STEM immediately knows whether an answer qualifies (e.g., *"Name a continuous probability distribution"* rather than *"Name a math thing"*).
2. **Deep Answer Space**: Must comfortably support **35–60+ distinct valid answers** spanning obvious (`100m`), trap (`150m`), mid (`300m`–`600m`), and obscure (`850m`–`1,000m`) tiers.
3. **25-Second Readability**: Maximum ~12 words. No multi-sentence riddles or trick wordplay.
4. **Ambiguity Guardrails**: Specify scope when edge cases exist (e.g., *"Name an activation function used in neural networks"* rather than *"Name an AI function"*).
5. **No Numeric-Only Answers**: Textual concept names work best with typo-tolerant matching.
