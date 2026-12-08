import type { PackDefinition, Pillar, PromptItem } from '../types';

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAY_MS = 86_400_000;
const PILLARS: Pillar[] = ['ai-ml', 'ds-stats', 'cs-algo', 'phys-math'];

function formatUtcDateParts(shiftedDate: Date): string {
  const year = shiftedDate.getUTCFullYear();
  const month = String(shiftedDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shiftedDate.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the YYYY-MM-DD calendar date in Indian Standard Time (UTC+05:30).
 * Day boundaries always occur at 00:00:00 IST (18:30:00 UTC).
 */
export function getIstDateKey(date = new Date()): string {
  return formatUtcDateParts(new Date(date.getTime() + IST_OFFSET_MS));
}

export function getMsUntilNextIstReset(date = new Date()): number {
  const shiftedMs = date.getTime() + IST_OFFSET_MS;
  const nextMidnightShifted = (Math.floor(shiftedMs / DAY_MS) + 1) * DAY_MS;
  return Math.max(0, nextMidnightShifted - shiftedMs);
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSec % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getDiveNumberForIstDate(istDateKey: string): number {
  const epoch = new Date('2026-12-01T00:00:00Z').getTime();
  const current = new Date(`${istDateKey}T00:00:00Z`).getTime();
  return Math.max(1, Math.round((current - epoch) / DAY_MS) + 1);
}

/**
 * Picks the final slot (bucket N-1) of cycleIdx purely from cycleIdx's seed,
 * ensuring O(1) cross-cycle boundary consistency.
 */
function pickCycleTerminalBucket(allPrompts: PromptItem[], cycleIdx: number): PromptItem[] {
  const rng = mulberry32(hashSeed(`dsaillion-ist-terminal-${cycleIdx}`));
  const chosen: PromptItem[] = [];
  const used = new Set<string>();

  for (const pillar of PILLARS) {
    const pick = shuffleWithRng(
      allPrompts.filter((p) => p.pillar === pillar && !used.has(p.id)),
      rng,
    )[0];
    if (pick) {
      chosen.push(pick);
      used.add(pick.id);
    }
  }

  const remaining = shuffleWithRng(
    allPrompts.filter((p) => !used.has(p.id)),
    rng,
  );
  for (const item of remaining) {
    if (chosen.length >= 7) break;
    chosen.push(item);
    used.add(item.id);
  }

  return shuffleWithRng(chosen, rng);
}

function buildCycleBuckets(allPrompts: PromptItem[], cycleIdx: number): PromptItem[][] {
  const numBuckets = Math.max(1, Math.floor(allPrompts.length / 7));
  const terminalBucket = pickCycleTerminalBucket(allPrompts, cycleIdx);
  if (numBuckets === 1) {
    return [terminalBucket];
  }

  const rng = mulberry32(hashSeed(`dsaillion-ist-cycle-${cycleIdx}`));
  const buckets: PromptItem[][] = Array.from({ length: numBuckets }, () => []);
  buckets[numBuckets - 1] = terminalBucket;

  const used = new Set<string>(terminalBucket.map((p) => p.id));
  const prevTerminalIds =
    cycleIdx > 0
      ? new Set(pickCycleTerminalBucket(allPrompts, cycleIdx - 1).map((p) => p.id))
      : new Set<string>();

  // Bucket 0 must avoid prevCycle's terminal bucket and this cycle's terminal bucket
  for (const pillar of PILLARS) {
    const eligible = shuffleWithRng(
      allPrompts.filter(
        (p) => p.pillar === pillar && !used.has(p.id) && !prevTerminalIds.has(p.id),
      ),
      rng,
    );
    const pick =
      eligible[0] ??
      shuffleWithRng(
        allPrompts.filter((p) => p.pillar === pillar && !used.has(p.id)),
        rng,
      )[0];
    if (pick) {
      buckets[0].push(pick);
      used.add(pick.id);
    }
  }

  const extraForZero = shuffleWithRng(
    allPrompts.filter((p) => !used.has(p.id) && !prevTerminalIds.has(p.id)),
    rng,
  );
  for (const item of extraForZero) {
    if (buckets[0].length >= 7) break;
    buckets[0].push(item);
    used.add(item.id);
  }

  // Remaining middle buckets 1 .. numBuckets - 2
  for (let b = 1; b < numBuckets - 1; b += 1) {
    for (const pillar of PILLARS) {
      const pick = shuffleWithRng(
        allPrompts.filter((p) => p.pillar === pillar && !used.has(p.id)),
        rng,
      )[0];
      if (pick) {
        buckets[b].push(pick);
        used.add(pick.id);
      }
    }
  }

  const leftover = shuffleWithRng(
    allPrompts.filter((p) => !used.has(p.id)),
    rng,
  );
  let cursor = 0;
  for (let b = 1; b < numBuckets - 1; b += 1) {
    while (buckets[b].length < 7 && cursor < leftover.length) {
      buckets[b].push(leftover[cursor]);
      used.add(leftover[cursor].id);
      cursor += 1;
    }
  }

  return buckets.map((bucket, idx) =>
    idx === numBuckets - 1 ? bucket : shuffleWithRng(bucket, rng),
  );
}

/**
 * Generates a deterministic 7-prompt cross-STEM Daily Dive for a given IST date,
 * rotating every 24 hours at 00:00 IST with zero consecutive-day repeats.
 */
export function buildDailyPackForIstDate(
  allPrompts: PromptItem[],
  istDateKey: string,
): PackDefinition {
  const diveNumber = getDiveNumberForIstDate(istDateKey);
  const numBuckets = Math.max(1, Math.floor(allPrompts.length / 7));
  const zeroBasedDay = diveNumber - 1;
  const cycleIdx = Math.floor(zeroBasedDay / numBuckets);
  const slotIdx = zeroBasedDay % numBuckets;

  const cycleBuckets = buildCycleBuckets(allPrompts, cycleIdx);
  const prompts = cycleBuckets[slotIdx] ?? allPrompts.slice(0, 7);

  return {
    packId: `daily-ist-${istDateKey}`,
    title: `Daily Dive #${String(diveNumber).padStart(3, '0')}`,
    subtitle: '24h IST Cross-STEM Rotation',
    mode: 'daily',
    dateKey: istDateKey,
    roundDurationSec: 25,
    prompts,
  };
}

export function getTodaysDailyPack(
  allPacks: PackDefinition[],
  date = new Date(),
): { pack: PackDefinition; dateKey: string; diveNumber: number } {
  const allPrompts = allPacks.flatMap((p) => p.prompts);
  const dateKey = getIstDateKey(date);
  const pack = buildDailyPackForIstDate(allPrompts, dateKey);
  const diveNumber = getDiveNumberForIstDate(dateKey);
  return { pack, dateKey, diveNumber };
}
