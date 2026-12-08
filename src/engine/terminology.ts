import { normalizeAnswer } from './normalize';
import type { AnswerEntry } from '../types';

/**
 * Maps normalized short forms / acronyms across DS, AI, CS, and Math/Physics
 * to their full canonical long forms.
 */
export const SHORT_TO_LONG: Record<string, string> = {
  // AI & Deep Learning — Activations, Normalizations, Optimizers, Init, RL, Attention
  relu: 'Rectified Linear Unit',
  lrelu: 'Leaky Rectified Linear Unit',
  leakyrelu: 'Leaky Rectified Linear Unit',
  gelu: 'Gaussian Error Linear Unit',
  silu: 'Sigmoid Linear Unit',
  elu: 'Exponential Linear Unit',
  prelu: 'Parametric Rectified Linear Unit',
  selu: 'Scaled Exponential Linear Unit',
  glu: 'Gated Linear Unit',
  swiglu: 'Swish Gated Linear Unit',
  geglu: 'GELU Gated Linear Unit',
  rrelu: 'Randomized Leaky Rectified Linear Unit',
  celu: 'Continuously Differentiable Exponential Linear Unit',
  siren: 'Sinusoidal Representation Networks',
  telu: 'Hyperbolic Tangent Exponential Linear Unit',
  lisht: 'Linearly Scaled Hyperbolic Tangent',
  sqnl: 'Square Nonlinearity',
  bn: 'Batch Normalization',
  ln: 'Layer Normalization',
  rmsnorm: 'Root Mean Square Layer Normalization',
  lrn: 'Local Response Normalization',
  adain: 'Adaptive Instance Normalization',
  frn: 'Filter Response Normalization',
  sgd: 'Stochastic Gradient Descent',
  rmsprop: 'Root Mean Square Propagation',
  adagrad: 'Adaptive Gradient Algorithm',
  adadelta: 'Adaptive Delta',
  nadam: 'Nesterov-Accelerated Adaptive Moment Estimation',
  lbfgs: 'Limited-Memory Broyden-Fletcher-Goldfarb-Shanno',
  'l bfgs': 'Limited-Memory Broyden-Fletcher-Goldfarb-Shanno',
  radam: 'Rectified Adaptive Moment Estimation',
  lamb: 'Layer-Wise Adaptive Moments for Batch Training',
  lars: 'Layer-Wise Adaptive Rate Scaling',
  kfac: 'Kronecker-Factored Approximate Curvature',
  'k fac': 'Kronecker-Factored Approximate Curvature',
  ppo: 'Proximal Policy Optimization',
  dqn: 'Deep Q-Network',
  sarsa: 'State-Action-Reward-State-Action',
  sac: 'Soft Actor-Critic',
  ddpg: 'Deep Deterministic Policy Gradient',
  td3: 'Twin Delayed Deep Deterministic Policy Gradient',
  trpo: 'Trust Region Policy Optimization',
  grpo: 'Group Relative Policy Optimization',
  mcts: 'Monte Carlo Tree Search',
  impala: 'Importance Weighted Actor-Learner Architecture',
  cql: 'Conservative Q-Learning',
  iql: 'Implicit Q-Learning',
  cem: 'Cross-Entropy Method',
  mha: 'Multi-Head Attention',
  rope: 'Rotary Position Embedding',
  gqa: 'Grouped-Query Attention',
  mqa: 'Multi-Query Attention',
  alibi: 'Attention with Linear Biases',
  mla: 'Multi-Head Latent Attention',
  yarn: 'Yet Another RoPE Extension',
  nope: 'No Positional Encoding',
  cope: 'Contextual Position Encoding',
  nsa: 'Native Sparse Attention',
  svm: 'Support Vector Machine',
  knn: 'k-Nearest Neighbors',
  'k nn': 'k-Nearest Neighbors',
  xgboost: 'Extreme Gradient Boosting',
  lgbm: 'Light Gradient-Boosting Machine',
  lightgbm: 'Light Gradient-Boosting Machine',
  catboost: 'Categorical Boosting',
  qda: 'Quadratic Discriminant Analysis',
  mars: 'Multivariate Adaptive Regression Splines',
  ocsvm: 'One-Class Support Vector Machine',
  rvm: 'Relevance Vector Machine',
  mnist: 'Modified National Institute of Standards and Technology',
  'cifar 10': 'Canadian Institute for Advanced Research 10',
  coco: 'Common Objects in Context',
  mmlu: 'Massive Multitask Language Understanding',
  squad: 'Stanford Question Answering Dataset',
  glue: 'General Language Understanding Evaluation',
  ogb: 'Open Graph Benchmark',
  qm9: 'Quantum Machine 9',
  gan: 'Generative Adversarial Network',
  vae: 'Variational Autoencoder',
  vqvae: 'Vector Quantized Variational Autoencoder',
  'vq vae': 'Vector Quantized Variational Autoencoder',
  ssm: 'State Space Model',
  ebm: 'Energy-Based Model',
  moe: 'Mixture of Experts',
  jepa: 'Joint-Embedding Predictive Architecture',
  nerf: 'Neural Radiance Field',
  mup: 'Maximal Update Parametrization',
  sam: 'Sharpness-Aware Minimization',
  lsuv: 'Layer-Sequential Unit-Variance',

  // Data Science & Statistics
  pca: 'Principal Component Analysis',
  tsne: 't-Distributed Stochastic Neighbor Embedding',
  't sne': 't-Distributed Stochastic Neighbor Embedding',
  dbscan: 'Density-Based Spatial Clustering of Applications with Noise',
  hdbscan: 'Hierarchical Density-Based Spatial Clustering of Applications with Noise',
  umap: 'Uniform Manifold Approximation and Projection',
  svd: 'Singular Value Decomposition',
  lda: 'Linear Discriminant Analysis',
  gmm: 'Gaussian Mixture Model',
  ica: 'Independent Component Analysis',
  nmf: 'Non-Negative Matrix Factorization',
  mds: 'Multidimensional Scaling',
  lle: 'Locally Linear Embedding',
  optics: 'Ordering Points to Identify the Clustering Structure',
  som: 'Self-Organizing Map',
  cca: 'Canonical Correlation Analysis',
  phate: 'Potential of Heat-Diffusion for Affinity-Based Trajectory Embedding',
  pacmap: 'Pairwise Controlled Manifold Approximation',
  birch: 'Balanced Iterative Reducing and Clustering Using Hierarchies',
  clarans: 'Clustering Large Applications Based upon Randomized Search',
  mse: 'Mean Squared Error',
  mae: 'Mean Absolute Error',
  rmse: 'Root Mean Squared Error',
  kld: 'Kullback-Leibler Divergence',
  ctc: 'Connectionist Temporal Classification',
  dpo: 'Direct Preference Optimization',
  lpips: 'Learned Perceptual Image Patch Similarity',
  anova: 'Analysis of Variance',
  adf: 'Augmented Dickey-Fuller',
  hmc: 'Hamiltonian Monte Carlo',
  nuts: 'No-U-Turn Sampler',
  smc: 'Sequential Monte Carlo',
  ess: 'Elliptical Slice Sampling',
  rjmcmc: 'Reversible-Jump Markov Chain Monte Carlo',
  cftp: 'Coupling From The Past',
  mlmc: 'Multilevel Monte Carlo',
  did: 'Difference-in-Differences',
  psm: 'Propensity Score Matching',
  iv: 'Instrumental Variables',
  rdd: 'Regression Discontinuity Design',
  rct: 'Randomized Controlled Trial',
  ipw: 'Inverse Probability Weighting',
  dml: 'Double Machine Learning',
  tmle: 'Targeted Maximum Likelihood Estimation',
  lingam: 'Linear Non-Gaussian Acyclic Model',
  arima: 'Autoregressive Integrated Moving Average',
  sarima: 'Seasonal Autoregressive Integrated Moving Average',
  lstm: 'Long Short-Term Memory',
  garch: 'Generalized Autoregressive Conditional Heteroskedasticity',
  var: 'Vector Autoregression',
  tft: 'Temporal Fusion Transformer',
  tbats: 'Trigonometric Seasonality Box-Cox ARMA Trend Seasonal',
  midas: 'Mixed-Data Sampling',
  ucm: 'Unobserved Components Model',
  dlm: 'Dynamic Linear Model',
  jsd: 'Jensen-Shannon Divergence',
  tvd: 'Total Variation Distance',
  mmd: 'Maximum Mean Discrepancy',
  'roc auc': 'Receiver Operating Characteristic Area Under Curve',
  'pr auc': 'Precision-Recall Area Under Curve',
  bleu: 'Bilingual Evaluation Understudy',
  ndcg: 'Normalized Discounted Cumulative Gain',
  mcc: 'Matthews Correlation Coefficient',
  mrr: 'Mean Reciprocal Rank',
  ece: 'Expected Calibration Error',
  smape: 'Symmetric Mean Absolute Percentage Error',
  fid: 'Fréchet Inception Distance',
  shap: 'SHapley Additive exPlanations',
  lime: 'Local Interpretable Model-Agnostic Explanations',
  rfe: 'Recursive Feature Elimination',
  pdp: 'Partial Dependence Plot',
  scad: 'Smoothly Clipped Absolute Deviation',
  'ale plot': 'Accumulated Local Effects Plot',
  'grad cam': 'Gradient-Weighted Class Activation Mapping',
  tf: 'TensorFlow',

  // Computer Science & Algorithms
  bfs: 'Breadth-First Search',
  dfs: 'Depth-First Search',
  iddfs: 'Iterative Deepening Depth-First Search',
  spfa: 'Shortest Path Faster Algorithm',
  jps: 'Jump Point Search',
  tsp: 'Traveling Salesman Problem',
  sat: 'Boolean Satisfiability Problem',
  '3dm': '3-Dimensional Matching',
  qap: 'Quadratic Assignment Problem',
  bst: 'Binary Search Tree',
  avl: 'Adelson-Velsky and Landis Tree',
  bit: 'Binary Indexed Tree',
  hll: 'HyperLogLog',
  cms: 'Count-Min Sketch',
  mmr: 'Merkle Mountain Range',
  'veb tree': 'Van Emde Boas Tree',
  pbft: 'Practical Byzantine Fault Tolerance',
  '2pc': 'Two-Phase Commit',
  '3pc': 'Three-Phase Commit',
  pow: 'Proof of Work',
  pos: 'Proof of Stake',
  zab: 'ZooKeeper Atomic Broadcast',
  kmp: 'Knuth-Morris-Pratt',
  lzw: 'Lempel-Ziv-Welch',
  bwt: 'Burrows-Wheeler Transform',
  bpe: 'Byte Pair Encoding',
  rle: 'Run-Length Encoding',
  'fm index': 'Full-Text Minute-Space Index',
  'lsm tree': 'Log-Structured Merge-Tree',
  mvcc: 'Multi-Version Concurrency Control',
  wal: 'Write-Ahead Log',
  '2pl': 'Two-Phase Locking',
  'gin index': 'Generalized Inverted Index',
  hnsw: 'Hierarchical Navigable Small World',
  occ: 'Optimistic Concurrency Control',
  'brin index': 'Block Range Index',
  art: 'Adaptive Radix Tree',
  lru: 'Least Recently Used',
  fifo: 'First In, First Out',
  lfu: 'Least Frequently Used',
  lifo: 'Last In, First Out',
  arc: 'Adaptive Replacement Cache',
  slru: 'Segmented Least Recently Used',
  lirs: 'Low Inter-Reference Recency Set',
  car: 'Clock with Adaptive Replacement',
  gdsf: 'Greedy Dual-Size Frequency',
  mq: 'Multi-Queue',
  lecar: 'Learning Cache Replacement',
  'sha 256': 'Secure Hash Algorithm 256',
  'sha 1': 'Secure Hash Algorithm 1',
  'sha 3': 'Secure Hash Algorithm 3',
  aes: 'Advanced Encryption Standard',
  rsa: 'Rivest-Shamir-Adleman',
  md5: 'Message-Digest Algorithm 5',
  ecdsa: 'Elliptic Curve Digital Signature Algorithm',
  p: 'Polynomial Time',
  np: 'Nondeterministic Polynomial Time',
  pspace: 'Polynomial Space',
  exptime: 'Exponential Time',
  bpp: 'Bounded-Error Probabilistic Polynomial Time',
  bqp: 'Bounded-Error Quantum Polynomial Time',
  'co np': 'Complement Nondeterministic Polynomial Time',
  l: 'Logarithmic Space',
  nl: 'Nondeterministic Logarithmic Space',
  '#p': 'Sharp Polynomial Time',
  ppad: 'Polynomial Parity Arguments on Directed Graphs',
  nc: "Nick's Class",
  rp: 'Randomized Polynomial Time',
  ph: 'Polynomial Hierarchy',
  qma: 'Quantum Merlin Arthur',
  ip: 'Interactive Polynomial Time',
  tfnp: 'Total Function Nondeterministic Polynomial',
  pls: 'Polynomial Local Search',
  cas: 'Compare-and-Swap',
  rcu: 'Read-Copy-Update',
  stm: 'Software Transactional Memory',
  futex: 'Fast Userspace Mutex',
  'mcs lock': 'Mellor-Crummey and Scott Lock',

  // Physics & Applied Mathematics
  'am gm': 'Arithmetic Mean-Geometric Mean Inequality',
  dpi: 'Data Processing Inequality',
  lu: 'Lower-Upper Decomposition',
  qr: 'QR Orthogonal-Triangular Decomposition',
  rrqr: 'Rank-Revealing QR Decomposition',
  kdv: 'Korteweg-de Vries Equation',
  hjb: 'Hamilton-Jacobi-Bellman Equation',
  rk4: 'Runge-Kutta Fourth Order',
  fem: 'Finite Element Method',
  fft: 'Fast Fourier Transform',
  dwt: 'Discrete Wavelet Transform',
  dct: 'Discrete Cosine Transform',
  stft: 'Short-Time Fourier Transform',
  wht: 'Walsh-Hadamard Transform',
  clt: 'Central Limit Theorem',
};

/**
 * Returns the mapped long form for a short-form term if one exists.
 */
export function mapShortToLong(term: string): string | null {
  const norm = normalizeAnswer(term);
  return SHORT_TO_LONG[norm] ?? null;
}

/**
 * Formats an AnswerEntry with its mapped long form when the canonical name is a short form
 * (e.g., "PCA" -> "Principal Component Analysis (PCA)").
 */
export function formatMappedAnswer(entry: AnswerEntry): string {
  const mappedLong = entry.longForm ?? mapShortToLong(entry.canonical);
  if (
    mappedLong &&
    normalizeAnswer(mappedLong) !== normalizeAnswer(entry.canonical)
  ) {
    return `${mappedLong} (${entry.canonical})`;
  }
  if (
    entry.shortForm &&
    normalizeAnswer(entry.shortForm) !== normalizeAnswer(entry.canonical)
  ) {
    return `${entry.canonical} (${entry.shortForm})`;
  }
  return entry.canonical;
}

/**
 * Collects all normalized searchable strings for an entry, automatically
 * expanding every short form to its mapped long form.
 */
export function expandEntryTerms(entry: AnswerEntry): string[] {
  const rawTerms = [
    entry.canonical,
    ...(entry.longForm ? [entry.longForm] : []),
    ...(entry.shortForm ? [entry.shortForm] : []),
    ...entry.aliases,
  ];

  const expanded = new Set<string>();
  for (const raw of rawTerms) {
    const norm = normalizeAnswer(raw);
    if (!norm) continue;
    expanded.add(norm);

    const mappedLong = SHORT_TO_LONG[norm];
    if (mappedLong) {
      const normLong = normalizeAnswer(mappedLong);
      if (normLong) expanded.add(normLong);
    }
  }

  return Array.from(expanded);
}
