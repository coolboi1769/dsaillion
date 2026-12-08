import type { AnswerEntry, RarityTier } from '../types';

export const BASE_ROUND_DEPTH_METERS = 1000;

export interface CitationRarityResult {
  paperCitations: number;
  tier: Exclude<RarityTier, 'miss'>;
  penaltyMeters: number;
  meters: number;
  points: number;
}

const BAND_RANGES: Record<Exclude<RarityTier, 'miss'>, [number, number]> = {
  surface: [140_000, 1_850_000],
  trap: [24_000, 112_000],
  mid: [4_200, 18_500],
  rare: [720, 3_300],
  deep: [95, 560],
  krillion: [8, 72],
};

function hashTerm(text: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

/**
 * Resolves the paper citation count for an answer entry.
 * Uses explicit `paperCitations` when present, or deterministically maps
 * its prominence band so common terminology yields higher citation counts.
 */
export function getPaperCitations(entry: AnswerEntry): number {
  if (typeof entry.paperCitations === 'number' && entry.paperCitations > 0) {
    return Math.round(entry.paperCitations);
  }
  const [minC, maxC] = BAND_RANGES[entry.tier];
  const weight = Math.min(1, Math.max(0, 0.35 + hashTerm(entry.canonical) * 0.45 + Math.min(0.2, entry.crowdPct / 200)));
  return Math.round(minC + (maxC - minC) * weight);
}

/**
 * Computes rarity tier, commonality penalty, and final depth strictly from
 * scholarly paper citation count: higher citations incur a larger penalty.
 */
export function scoreFromCitations(paperCitations: number): CitationRarityResult {
  const c = Math.max(1, Math.round(paperCitations));

  let tier: Exclude<RarityTier, 'miss'>;
  let penaltyMeters: number;

  if (c >= 120_000) {
    tier = 'surface';
    penaltyMeters = 900;
  } else if (c >= 20_000) {
    tier = 'trap';
    penaltyMeters = 850;
  } else if (c >= 3_500) {
    tier = 'mid';
    penaltyMeters = 700;
  } else if (c >= 600) {
    tier = 'rare';
    penaltyMeters = 400;
  } else if (c >= 80) {
    tier = 'deep';
    penaltyMeters = 150;
  } else {
    tier = 'krillion';
    penaltyMeters = 0;
  }

  const meters = BASE_ROUND_DEPTH_METERS - penaltyMeters;
  return {
    paperCitations: c,
    tier,
    penaltyMeters,
    meters,
    points: meters / 10,
  };
}

export function evaluateEntryRarity(entry: AnswerEntry): CitationRarityResult {
  return scoreFromCitations(getPaperCitations(entry));
}

export function formatCitationCount(citations: number): string {
  if (citations >= 1_000_000) {
    return `${(citations / 1_000_000).toFixed(1)}M`;
  }
  if (citations >= 1_000) {
    return `${(citations / 1_000).toFixed(citations >= 10_000 ? 0 : 1)}k`;
  }
  return String(citations);
}
