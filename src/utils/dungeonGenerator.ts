import {
  DUNGEON_BIOMES,
  GATE_TYPE_META,
  MONSTER_BESTIARY,
} from '../data/soloLevelingLore';
import type { DungeonBoss, GateType, RankTier } from '../types/game';

const RANK_ORDER: RankTier[] = [
  'E-RANK',
  'D-RANK',
  'C-RANK',
  'B-RANK',
  'A-RANK',
  'S-RANK',
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function makeGateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function pickGateTypeForRank(rank: RankTier, preferred: GateType[]): GateType {
  const roll = Math.random();
  if (rank === 'E-RANK' || rank === 'D-RANK') {
    return roll < 0.35 ? 'Instant Dungeon' : 'Standard Gate';
  }
  if (rank === 'C-RANK') {
    if (roll < 0.14) return 'Red Gate';
    if (roll < 0.4) return 'Instant Dungeon';
    return 'Standard Gate';
  }
  if (rank === 'B-RANK' || rank === 'A-RANK') {
    if (roll < 0.25) return 'Red Gate';
    if (roll < 0.42) return 'Double Dungeon';
    if (roll < 0.65) return 'Instant Dungeon';
    return preferred[0] ?? 'Standard Gate';
  }
  // S-Rank
  if (roll < 0.35) return 'Double Dungeon';
  if (roll < 0.55) return 'Red Gate';
  return 'Standard Gate';
}

function rankIndexForPlayer(level: number, cp: number): number {
  if (level >= 24 || cp >= 340) return 5; // S-Rank
  if (level >= 16 || cp >= 225) return 4; // A-Rank
  if (level >= 10 || cp >= 150) return 3; // B-Rank
  if (level >= 5 || cp >= 100) return 2; // C-Rank
  if (level >= 2 || cp >= 72) return 1; // D-Rank
  return 0; // E-Rank
}

function accentForGate(
  rank: RankTier,
  gateType: GateType
): DungeonBoss['accentColor'] {
  if (gateType === 'Red Gate') return 'error';
  if (gateType === 'Double Dungeon') return 'tertiary';
  if (rank === 'S-RANK' || rank === 'A-RANK') return 'error';
  if (rank === 'B-RANK') return 'primary';
  return 'secondary';
}

export function generateRandomGate(
  targetRank: RankTier,
  excludeMonsterIds: string[] = []
): DungeonBoss {
  const rankMonsters = MONSTER_BESTIARY.filter((m) => m.rank === targetRank);
  const available = rankMonsters.filter((m) => !excludeMonsterIds.includes(m.id));
  const monster = pickRandom(available.length > 0 ? available : rankMonsters);

  const matchingBiomes = DUNGEON_BIOMES.filter((b) =>
    b.ranks.includes(targetRank)
  );
  const biome = pickRandom(
    matchingBiomes.length > 0 ? matchingBiomes : DUNGEON_BIOMES
  );
  const gateType = pickGateTypeForRank(targetRank, biome.preferredGateTypes);
  const typeMeta = GATE_TYPE_META[gateType];

  const hpJitter = 0.92 + Math.random() * 0.18;
  const maxHp = Math.round(monster.baseHp * typeMeta.hpMult * hpJitter);

  const rankIdx = RANK_ORDER.indexOf(targetRank);
  const baseStones = [90, 140, 210, 310, 440, 620][rankIdx] ?? 100;
  const baseXp = [65, 110, 170, 260, 380, 560][rankIdx] ?? 80;
  const baseShards = [1, 2, 3, 4, 6, 9][rankIdx] ?? 1;

  const rewardStones = Math.round(
    baseStones * typeMeta.rewardMult * (0.9 + Math.random() * 0.25)
  );
  const rewardXp = Math.round(
    baseXp * typeMeta.xpMult * (0.9 + Math.random() * 0.2)
  );
  const rewardShards = Math.max(
    1,
    Math.round(baseShards * (gateType === 'Double Dungeon' ? 1.5 : 1))
  );

  const lootDrop = pickRandom(monster.lootDrops);
  const floor = pickRandom(biome.defaultFloors);

  return {
    id: makeGateId(monster.id),
    monsterId: monster.id,
    name: monster.name,
    title: monster.title,
    dungeonName: biome.name,
    gateType,
    rank: targetRank,
    floor,
    maxHp,
    currentHp: maxHp,
    requiredLevel: monster.requiredLevel,
    requiredCp: monster.requiredCp,
    rewardStones,
    rewardXp,
    rewardShards,
    lootDrop,
    minions: monster.minions,
    lore: monster.lore,
    extractableShadowId: monster.extractableShadowId,
    extracted: false,
    clearedCount: 0,
    image: monster.image,
    accentColor: accentForGate(targetRank, gateType),
  };
}

export function generateGateBatch(level: number, cp: number): DungeonBoss[] {
  const idx = rankIndexForPlayer(level, cp);
  const primaryRank = RANK_ORDER[idx];
  const challengeRank = RANK_ORDER[Math.min(RANK_ORDER.length - 1, idx + 1)];
  const stretchRank = RANK_ORDER[Math.min(RANK_ORDER.length - 1, idx + 2)];

  const gate1 = generateRandomGate(primaryRank);
  const gate2 = generateRandomGate(challengeRank, [gate1.monsterId]);
  const gate3 = generateRandomGate(stretchRank, [gate1.monsterId, gate2.monsterId]);

  return [gate1, gate2, gate3];
}
