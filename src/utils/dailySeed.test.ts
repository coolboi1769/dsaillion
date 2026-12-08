import { describe, expect, it } from 'vitest';
import { ALL_PACKS } from '../data/packs';
import {
  buildDailyPackForIstDate,
  formatCountdown,
  getIstDateKey,
  getMsUntilNextIstReset,
} from './dailySeed';

describe('IST 24-hour Daily Reset', () => {
  it('switches IST date exactly at 18:30:00 UTC (00:00:00 IST)', () => {
    const beforeMidnightIst = new Date('2026-12-07T18:29:59Z');
    const afterMidnightIst = new Date('2026-12-07T18:30:01Z');

    expect(getIstDateKey(beforeMidnightIst)).toBe('2026-12-07');
    expect(getIstDateKey(afterMidnightIst)).toBe('2026-12-08');
  });

  it('computes milliseconds until next 00:00 IST reset accurately', () => {
    const twoSecondsBefore = new Date('2026-12-07T18:29:58Z');
    expect(getMsUntilNextIstReset(twoSecondsBefore)).toBe(2000);
    expect(formatCountdown(2000)).toBe('00:00:02');

    const oneSecondAfter = new Date('2026-12-07T18:30:01Z');
    expect(getMsUntilNextIstReset(oneSecondAfter)).toBe(86_399_000);
  });

  it('generates a deterministic 7-prompt cross-STEM bank that rotates for 30 days with zero consecutive repeats', () => {
    const allPrompts = ALL_PACKS.flatMap((p) => p.prompts);
    const dayA = buildDailyPackForIstDate(allPrompts, '2026-12-08');
    const dayASame = buildDailyPackForIstDate(allPrompts, '2026-12-08');
    expect(dayA.prompts.map((p) => p.id)).toEqual(dayASame.prompts.map((p) => p.id));

    let prevIds = new Set<string>();
    for (let day = 1; day <= 30; day += 1) {
      const dateStr = `2026-12-${String(day).padStart(2, '0')}`;
      const pack = buildDailyPackForIstDate(allPrompts, dateStr);
      expect(pack.prompts.length).toBe(7);

      const pillars = new Set(pack.prompts.map((p) => p.pillar));
      expect(pillars.size).toBe(4);

      const currentIds = new Set(pack.prompts.map((p) => p.id));
      expect(currentIds.size).toBe(7);
      const overlap = pack.prompts.filter((p) => prevIds.has(p.id));
      expect(overlap.length).toBe(0);
      prevIds = currentIds;
    }
  });
});
