export type Pillar = 'ai-ml' | 'ds-stats' | 'cs-algo' | 'phys-math';

export type RarityTier =
  | 'miss'
  | 'surface'
  | 'trap'
  | 'mid'
  | 'rare'
  | 'deep'
  | 'krillion';

export interface AnswerEntry {
  canonical: string;
  longForm?: string;
  shortForm?: string;
  aliases: string[];
  tier: Exclude<RarityTier, 'miss'>;
  paperCitations?: number;
  crowdPct: number;
  fact?: string;
}

export interface PromptItem {
  id: string;
  pillar: Pillar;
  promptText: string;
  boundaryNote?: string;
  answers: AnswerEntry[];
}

export type PackMode = 'daily' | 'themed';

export interface PackDefinition {
  packId: string;
  title: string;
  subtitle: string;
  mode: PackMode;
  pillarFocus?: Pillar;
  dateKey?: string;
  roundDurationSec: number;
  prompts: PromptItem[];
}

export interface RoundResult {
  promptId: string;
  promptText: string;
  pillar: Pillar;
  submittedRaw: string;
  matchedEntry: AnswerEntry | null;
  paperCitations: number;
  penaltyMeters: number;
  tier: RarityTier;
  points: number;
  meters: number;
  elapsedSec: number;
  fuzzyMatched: boolean;
}

export interface CompletedDiveRecord {
  packId: string;
  completedAt: string;
  totalMeters: number;
  totalPoints: number;
  results: RoundResult[];
}

export interface PlayerStats {
  totalDives: number;
  currentStreak: number;
  bestStreak: number;
  lastDailyDate: string | null;
  bestDepthMeters: number;
  krillionHits: number;
  muted: boolean;
  bestMetersByPack: Record<string, number>;
  todayDaily?: CompletedDiveRecord;
}
