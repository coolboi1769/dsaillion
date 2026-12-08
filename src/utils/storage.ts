import type { CompletedDiveRecord, PlayerStats } from '../types';

const STORAGE_KEY = 'dsaillion.stats.v1';

const DEFAULT_STATS: PlayerStats = {
  totalDives: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastDailyDate: null,
  bestDepthMeters: 0,
  krillionHits: 0,
  muted: false,
  bestMetersByPack: {},
};

export function loadStats(): PlayerStats {
  if (typeof window === 'undefined') return { ...DEFAULT_STATS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      bestMetersByPack: parsed.bestMetersByPack ?? {},
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: PlayerStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore quota/storage errors in restricted browser modes
  }
}

function isYesterday(prevIso: string | null, currentIso: string): boolean {
  if (!prevIso) return false;
  const prev = new Date(`${prevIso}T00:00:00Z`);
  const curr = new Date(`${currentIso}T00:00:00Z`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
  return diffDays === 1;
}

export function recordCompletedDive(
  prev: PlayerStats,
  record: CompletedDiveRecord,
  dailyDateKey?: string,
): PlayerStats {
  const krillionInRun = record.results.filter((r) => r.tier === 'krillion').length;

  let currentStreak = prev.currentStreak;
  let lastDailyDate = prev.lastDailyDate;
  let todayDaily = prev.todayDaily;

  if (dailyDateKey) {
    if (prev.lastDailyDate !== dailyDateKey) {
      currentStreak = isYesterday(prev.lastDailyDate, dailyDateKey)
        ? prev.currentStreak + 1
        : 1;
      lastDailyDate = dailyDateKey;
    }
    todayDaily = record;
  }

  const bestStreak = Math.max(prev.bestStreak, currentStreak);
  const prevPackBest = prev.bestMetersByPack[record.packId] ?? 0;

  const next: PlayerStats = {
    ...prev,
    totalDives: prev.totalDives + 1,
    currentStreak,
    bestStreak,
    lastDailyDate,
    bestDepthMeters: Math.max(prev.bestDepthMeters, record.totalMeters),
    krillionHits: prev.krillionHits + krillionInRun,
    bestMetersByPack: dailyDateKey
      ? prev.bestMetersByPack
      : {
          ...prev.bestMetersByPack,
          [record.packId]: Math.max(prevPackBest, record.totalMeters),
        },
    todayDaily,
  };

  saveStats(next);
  return next;
}
