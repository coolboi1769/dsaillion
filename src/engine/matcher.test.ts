import { describe, expect, it } from 'vitest';
import {
  evaluateEntryRarity,
  formatCitationCount,
  scoreFromCitations,
} from './citations';
import { levenshtein, matchAnswer, normalizeAnswer } from './matcher';
import { buildShareSummary, getAbyssStratum, scoreForTier } from './scoring';
import { formatMappedAnswer, mapShortToLong } from './terminology';
import type { AnswerEntry, RoundResult } from '../types';

const SAMPLE_BANK: AnswerEntry[] = [
  { canonical: 'PCA', aliases: ['principal component analysis'], tier: 'surface', crowdPct: 40 },
  { canonical: 'SVD', aliases: ['singular value decomposition'], tier: 'mid', crowdPct: 3 },
  { canonical: 'SVM', aliases: ['support vector machine'], tier: 'trap', crowdPct: 8 },
  { canonical: 'Schrodinger Equation', aliases: ['schrödinger'], tier: 'surface', crowdPct: 33 },
  { canonical: 'Backpropagation', aliases: [], tier: 'surface', crowdPct: 45 },
  { canonical: 'Kruskal', aliases: ["kruskal's"], tier: 'mid', crowdPct: 1.5 },
];

describe('normalizeAnswer', () => {
  it('strips accents, apostrophes, and separators consistently', () => {
    expect(normalizeAnswer("Schrödinger's")).toBe('schrodingers');
    expect(normalizeAnswer('Schrödinger')).toBe('schrodinger');
    expect(normalizeAnswer('  K-Means / Clustering  ')).toBe('k means clustering');
  });
});

describe('levenshtein', () => {
  it('computes exact edit distances', () => {
    expect(levenshtein('kruskal', 'kruskall')).toBe(1);
    expect(levenshtein('backpropagation', 'backpropogation')).toBe(1);
  });
});

describe('matchAnswer', () => {
  it('matches canonical and alias terms with distance 0', () => {
    const res = matchAnswer('Principal Component Analysis', SAMPLE_BANK);
    expect(res.matched).toBe(true);
    expect(res.entry?.canonical).toBe('PCA');
    expect(res.fuzzy).toBe(false);
  });

  it('prevents short acronym cross-collisions (<= 4 chars)', () => {
    expect(matchAnswer('pca', SAMPLE_BANK).entry?.canonical).toBe('PCA');
    expect(matchAnswer('ica', SAMPLE_BANK).matched).toBe(false);
    expect(matchAnswer('svx', SAMPLE_BANK).matched).toBe(false);
  });

  it('forgives bounded typos on longer terms', () => {
    const typoMid = matchAnswer('kruskall', SAMPLE_BANK);
    expect(typoMid.matched).toBe(true);
    expect(typoMid.entry?.canonical).toBe('Kruskal');
    expect(typoMid.fuzzy).toBe(true);

    const typoLong = matchAnswer('backpropogaton', SAMPLE_BANK);
    expect(typoLong.matched).toBe(true);
    expect(typoLong.entry?.canonical).toBe('Backpropagation');
  });

  it('rejects empty or unrelated terms', () => {
    expect(matchAnswer('   ', SAMPLE_BANK).matched).toBe(false);
    expect(matchAnswer('banana', SAMPLE_BANK).matched).toBe(false);
  });

  it('maps short forms to long forms bidirectionally and formats both', () => {
    const dbscanOnly: AnswerEntry[] = [
      { canonical: 'DBSCAN', aliases: [], tier: 'trap', crowdPct: 7.6 },
    ];
    const longInput = matchAnswer(
      'Density-Based Spatial Clustering of Applications with Noise',
      dbscanOnly,
    );
    expect(longInput.matched).toBe(true);
    expect(longInput.entry?.canonical).toBe('DBSCAN');
    expect(formatMappedAnswer(dbscanOnly[0])).toBe(
      'Density-Based Spatial Clustering of Applications with Noise (DBSCAN)',
    );
    expect(mapShortToLong('PCA')).toBe('Principal Component Analysis');
  });
});

describe('citation-based rarity penalty', () => {
  it('penalizes higher paper citations with steeper depth deductions', () => {
    const common = scoreFromCitations(500_000);
    const trap = scoreFromCitations(45_000);
    const mid = scoreFromCitations(8_000);
    const rare = scoreFromCitations(1_200);
    const deep = scoreFromCitations(250);
    const gem = scoreFromCitations(18);

    expect(common.penaltyMeters).toBeGreaterThan(trap.penaltyMeters);
    expect(trap.penaltyMeters).toBeGreaterThan(mid.penaltyMeters);
    expect(mid.penaltyMeters).toBeGreaterThan(rare.penaltyMeters);
    expect(rare.penaltyMeters).toBeGreaterThan(deep.penaltyMeters);
    expect(deep.penaltyMeters).toBeGreaterThan(gem.penaltyMeters);

    expect(common.meters).toBe(100);
    expect(gem.meters).toBe(1000);
    expect(formatCitationCount(1_460_000)).toBe('1.5M');
    expect(formatCitationCount(48_200)).toBe('48k');
    expect(evaluateEntryRarity(SAMPLE_BANK[0]).tier).toBe('surface');
  });
});

describe('scoring and share summary', () => {
  it('maps tiers to exact points and 10m-per-point depths', () => {
    expect(scoreForTier('miss')).toEqual({ points: 0, meters: 0 });
    expect(scoreForTier('surface')).toEqual({ points: 10, meters: 100 });
    expect(scoreForTier('trap')).toEqual({ points: 15, meters: 150 });
    expect(scoreForTier('mid')).toEqual({ points: 30, meters: 300 });
    expect(scoreForTier('rare')).toEqual({ points: 60, meters: 600 });
    expect(scoreForTier('deep')).toEqual({ points: 85, meters: 850 });
    expect(scoreForTier('krillion')).toEqual({ points: 100, meters: 1000 });
  });

  it('maps cumulative depths to abyss strata', () => {
    expect(getAbyssStratum(0).name).toBe('Epipelagic');
    expect(getAbyssStratum(1200).name).toBe('Mesopelagic');
    expect(getAbyssStratum(2500).name).toBe('Bathypelagic');
    expect(getAbyssStratum(4800).name).toBe('Abyssopelagic');
    expect(getAbyssStratum(7000).name).toBe('Hadal Trench');
  });

  it('formats a 7-round shareable summary', () => {
    const sampleResults: RoundResult[] = Array.from({ length: 7 }, (_, i) => ({
      promptId: `p-${i}`,
      promptText: `Prompt ${i}`,
      pillar: 'ai-ml',
      submittedRaw: 'TeLU',
      matchedEntry: null,
      paperCitations: i === 6 ? 18 : 1200,
      penaltyMeters: i === 6 ? 0 : 400,
      tier: i === 6 ? 'krillion' : 'rare',
      points: i === 6 ? 100 : 60,
      meters: i === 6 ? 1000 : 600,
      elapsedSec: 4.2,
      fuzzyMatched: false,
    }));
    const summary = buildShareSummary('Daily Dive #001', sampleResults);
    expect(summary).toContain('4,600 m / 7,000 m');
    expect(summary).toContain('Abyssopelagic');
    expect(summary).toContain('🟦🟦🟦🟦🟦🟦💠');
  });
});
