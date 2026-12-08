import { describe, expect, it } from 'vitest';
import { ALL_PACKS } from './packs';
import { evaluateEntryRarity } from '../engine/citations';
import { matchAnswer } from '../engine/matcher';
import { expandEntryTerms } from '../engine/terminology';
import type { RarityTier } from '../types';

const REQUIRED_TIERS: Exclude<RarityTier, 'miss'>[] = [
  'surface',
  'trap',
  'mid',
  'rare',
  'deep',
  'krillion',
];

describe('Curated STEM Pack Integrity', () => {
  it('ships 6 complete 7-prompt packs (42 prompts total)', () => {
    expect(ALL_PACKS.length).toBe(6);
    const totalPrompts = ALL_PACKS.reduce((sum, p) => sum + p.prompts.length, 0);
    expect(totalPrompts).toBe(42);
    for (const pack of ALL_PACKS) {
      expect(pack.prompts.length).toBe(7);
      expect(pack.roundDurationSec).toBe(25);
    }
  });

  it('ensures unique prompt IDs, all 6 rarity tiers per prompt, and no duplicate aliases', () => {
    const seenPromptIds = new Set<string>();
    const errors: string[] = [];

    for (const pack of ALL_PACKS) {
      for (const prompt of pack.prompts) {
        if (seenPromptIds.has(prompt.id)) {
          errors.push(`Duplicate prompt id ${prompt.id}`);
        }
        seenPromptIds.add(prompt.id);

        const tiersPresent = new Set(prompt.answers.map((a) => a.tier));
        for (const requiredTier of REQUIRED_TIERS) {
          if (!tiersPresent.has(requiredTier)) {
            errors.push(`${pack.packId}/${prompt.id} missing tier ${requiredTier}`);
          }
        }

        const seenTerms = new Map<string, string>();
        for (const entry of prompt.answers) {
          if (entry.crowdPct <= 0) {
            errors.push(`Non-positive crowdPct for ${entry.canonical} in ${prompt.id}`);
          }
          const terms = expandEntryTerms(entry);
          for (const norm of terms) {
            const owner = seenTerms.get(norm);
            if (owner && owner !== entry.canonical) {
              errors.push(
                `Collision on "${norm}" between "${owner}" and "${entry.canonical}" in ${pack.packId}/${prompt.id}`,
              );
            }
            seenTerms.set(norm, entry.canonical);
          }

          const rarity = evaluateEntryRarity(entry);
          if (rarity.tier !== entry.tier) {
            errors.push(
              `Citation tier mismatch for "${entry.canonical}" (${rarity.paperCitations} -> ${rarity.tier}, expected ${entry.tier})`,
            );
          }

          const res = matchAnswer(entry.canonical, prompt.answers);
          if (!res.matched || res.entry?.canonical !== entry.canonical) {
            errors.push(`Round-trip mismatch for "${entry.canonical}" in ${pack.packId}/${prompt.id}`);
          }
        }
      }
    }

    expect(errors).toEqual([]);
  });
});
