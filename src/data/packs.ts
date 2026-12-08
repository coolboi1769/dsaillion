import type { PackDefinition } from '../types';
import { DAILY_DIVE_001 } from './dailyDive001';
import { DAILY_DIVE_002 } from './dailyDive002';
import { PACK_AI_ML } from './packAiMl';
import { PACK_DS_STATS } from './packDsStats';
import { PACK_CS_ALGO } from './packCsAlgo';
import { PACK_PHYS_MATH } from './packPhysMath';

export const DAILY_POOL: PackDefinition[] = [DAILY_DIVE_001, DAILY_DIVE_002];

export const THEMED_PACKS: PackDefinition[] = [
  PACK_AI_ML,
  PACK_DS_STATS,
  PACK_CS_ALGO,
  PACK_PHYS_MATH,
];

export const ALL_PACKS: PackDefinition[] = [
  ...DAILY_POOL,
  ...THEMED_PACKS,
];
