import type { Pillar, RarityTier, RoundResult } from '../types';

export interface TierMeta {
  tier: RarityTier;
  label: string;
  points: number;
  meters: number;
  citationBand: string;
  penaltyMeters: number;
  emoji: string;
  badgeClass: string;
  description: string;
}

export const TIER_CONFIG: Record<RarityTier, TierMeta> = {
  miss: {
    tier: 'miss',
    label: 'Timeout',
    points: 0,
    meters: 0,
    citationBand: '—',
    penaltyMeters: 1000,
    emoji: '⬛',
    badgeClass: 'tier-miss',
    description: 'Timer expired without a recognized entry.',
  },
  surface: {
    tier: 'surface',
    label: 'Surface',
    points: 10,
    meters: 100,
    citationBand: '120k+ papers',
    penaltyMeters: 900,
    emoji: '⬜',
    badgeClass: 'tier-surface',
    description: 'Ubiquitous textbook terminology—heaviest citation penalty (-900 m).',
  },
  trap: {
    tier: 'trap',
    label: 'Overfit',
    points: 15,
    meters: 150,
    citationBand: '20k–120k papers',
    penaltyMeters: 850,
    emoji: '🟥',
    badgeClass: 'tier-trap',
    description: 'Heavily cited practitioner staple—steep citation penalty (-850 m).',
  },
  mid: {
    tier: 'mid',
    label: 'Latent',
    points: 30,
    meters: 300,
    citationBand: '3.5k–20k papers',
    penaltyMeters: 700,
    emoji: '🟨',
    badgeClass: 'tier-mid',
    description: 'Moderately cited mid-depth terminology (-700 m penalty).',
  },
  rare: {
    tier: 'rare',
    label: 'Manifold',
    points: 60,
    meters: 600,
    citationBand: '600–3.5k papers',
    penaltyMeters: 400,
    emoji: '🟦',
    badgeClass: 'tier-rare',
    description: 'Specialized literature method or theorem (-400 m penalty).',
  },
  deep: {
    tier: 'deep',
    label: 'Eigen-Cut',
    points: 85,
    meters: 850,
    citationBand: '80–600 papers',
    penaltyMeters: 150,
    emoji: '🟪',
    badgeClass: 'tier-deep',
    description: 'Niche specialist terminology (-150 m penalty).',
  },
  krillion: {
    tier: 'krillion',
    label: 'One in a DSAillion',
    points: 100,
    meters: 1000,
    citationBand: '< 80 papers',
    penaltyMeters: 0,
    emoji: '💠',
    badgeClass: 'tier-krillion',
    description: 'Ultra-rare research gem with zero citation penalty (1,000 m).',
  },
};

export interface AbyssStratum {
  name: string;
  zone: string;
  minMeters: number;
  maxMeters: number;
}

export const ABYSS_STRATA: AbyssStratum[] = [
  { name: 'Epipelagic', zone: 'Surface Layer', minMeters: 0, maxMeters: 700 },
  { name: 'Mesopelagic', zone: 'Twilight Manifold', minMeters: 701, maxMeters: 1800 },
  { name: 'Bathypelagic', zone: 'Midnight Gradient', minMeters: 1801, maxMeters: 3500 },
  { name: 'Abyssopelagic', zone: 'Latent Trench', minMeters: 3501, maxMeters: 5500 },
  { name: 'Hadal Trench', zone: 'Singularity Floor', minMeters: 5501, maxMeters: 7000 },
];

export const PILLAR_LABELS: Record<Pillar, string> = {
  'ai-ml': 'AI & ML',
  'ds-stats': 'Data & Stats',
  'cs-algo': 'CS & Algos',
  'phys-math': 'Physics & Math',
};

export const MAX_TOTAL_METERS = 7000;

export function getAbyssStratum(totalMeters: number): AbyssStratum {
  const clamped = Math.max(0, Math.min(MAX_TOTAL_METERS, totalMeters));
  return (
    ABYSS_STRATA.find((s) => clamped >= s.minMeters && clamped <= s.maxMeters) ??
    ABYSS_STRATA[0]
  );
}

export function scoreForTier(tier: RarityTier): { points: number; meters: number } {
  const meta = TIER_CONFIG[tier];
  return { points: meta.points, meters: meta.meters };
}

export function buildShareSummary(packTitle: string, results: RoundResult[]): string {
  const totalMeters = results.reduce((sum, r) => sum + r.meters, 0);
  const stratum = getAbyssStratum(totalMeters);
  const grid = results.map((r) => TIER_CONFIG[r.tier].emoji).join('');
  const lines = results.map((r, idx) => {
    const meta = TIER_CONFIG[r.tier];
    return `${idx + 1}. ${meta.emoji} ${r.meters} m (${meta.label})`;
  });

  return [
    `DSAillion — ${packTitle}`,
    `${totalMeters.toLocaleString('en-US')} m / 7,000 m · ${stratum.name} (${stratum.zone})`,
    grid,
    '',
    ...lines,
  ].join('\n');
}
