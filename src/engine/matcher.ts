import type { AnswerEntry } from '../types';
import { normalizeAnswer } from './normalize';
import { expandEntryTerms } from './terminology';

export { normalizeAnswer } from './normalize';

export interface MatchResult {
  matched: boolean;
  entry: AnswerEntry | null;
  distance: number;
  fuzzy: boolean;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j += 1) {
    prev[j] = j;
  }

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

function maxAllowedDistance(a: string, b: string): number {
  const minLen = Math.min(a.length, b.length);
  const maxLen = Math.max(a.length, b.length);
  // Short tokens (<= 4 chars) require exact canonical/alias match to prevent SVM/SVD collisions.
  if (minLen <= 4) return 0;
  if (maxLen <= 8) return 1;
  return 2;
}

/**
 * Matches a player's input against a prompt's curated answer entries,
 * expanding short forms to long forms and applying bounded typo tolerance.
 */
export function matchAnswer(input: string, answers: AnswerEntry[]): MatchResult {
  const normInput = normalizeAnswer(input);
  if (!normInput) {
    return { matched: false, entry: null, distance: Infinity, fuzzy: false };
  }

  // Pass 1: exact normalized match across canonical, aliases, and mapped long forms
  for (const entry of answers) {
    const terms = expandEntryTerms(entry);
    if (terms.includes(normInput)) {
      return { matched: true, entry, distance: 0, fuzzy: false };
    }
  }

  // Pass 2: bounded typo forgiveness for longer strings (>= 5 chars)
  let bestEntry: AnswerEntry | null = null;
  let bestDistance = Infinity;

  for (const entry of answers) {
    const terms = expandEntryTerms(entry);
    for (const normCandidate of terms) {
      const allowed = maxAllowedDistance(normInput, normCandidate);
      if (allowed === 0) continue;
      if (Math.abs(normInput.length - normCandidate.length) > allowed) continue;

      const dist = levenshtein(normInput, normCandidate);
      if (dist <= allowed && dist < bestDistance) {
        bestDistance = dist;
        bestEntry = entry;
      }
    }
  }

  if (bestEntry) {
    return { matched: true, entry: bestEntry, distance: bestDistance, fuzzy: true };
  }

  return { matched: false, entry: null, distance: Infinity, fuzzy: false };
}
