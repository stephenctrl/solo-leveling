export type NavTab = 'status' | 'quests' | 'dungeon' | 'skills' | 'ranks';

export type StatKey = 'str' | 'spd' | 'agi' | 'vit' | 'int' | 'per';

export type RankTier = 'E-RANK' | 'D-RANK' | 'C-RANK' | 'B-RANK' | 'A-RANK' | 'S-RANK';

export type LeaderboardScope = 'Global' | 'Guild' | 'Friends';

export interface PlayerStats {
  str: number;
  spd: number;
  agi: number;
  vit: number;
  int: number;
  per: number;
}

export interface IntelMission {
  id: string;
  title: string;
  completedSteps: number;
  totalSteps: number;
  completed: boolean;
  rewardInt: number;
  rewardXp: number;
  category: 'Study' | 'Career' | 'Custom';
}

export interface SkillItem {
  id: string;
  name: string;
  rank: RankTier;
  level: number;
  owned: boolean;
  upgradeCostBase: number;
  duplicateShards: number;
  scalingStat: 'INT & AGI' | 'SPD' | 'STR & VIT' | 'INT & PER';
  description: string;
}

export interface ShadowPetItem {
  id: string;
  name: string;
  rank: RankTier;
  level: number;
  owned: boolean;
  upgradeCostBase: number;
  duplicateShards: number;
  bonusPerStreakDay: number;
  description: string;
  image?: string;
}

export interface DungeonBoss {
  id: string;
  name: string;
  rank: RankTier;
  floor: string;
  maxHp: number;
  currentHp: number;
  requiredLevel: number;
  requiredCp: number;
  rewardStones: number;
  rewardXp: number;
  rewardShards: number;
  clearedCount: number;
  image?: string;
  accentColor: 'error' | 'secondary' | 'primary';
}

export interface CombatLogEntry {
  id: string;
  text: string;
  kind: 'info' | 'strike' | 'skill' | 'pet' | 'victory';
}

export interface HunterEntry {
  id: string;
  name: string;
  rank: RankTier;
  status: 'ONLINE' | 'IN DUNGEON' | 'IDLE';
  cp: number;
  level: number;
  balancePct: number;
  isPlayer?: boolean;
}

export interface GachaPullRecord {
  id: string;
  pool: 'skills' | 'pets';
  items: {
    name: string;
    rank: RankTier;
    isDuplicate: boolean;
    shardsGained: number;
  }[];
}

export interface SystemToast {
  id: string;
  message: string;
  tone: 'cyan' | 'success' | 'gold' | 'error';
}

export interface GameState {
  playerName: string;
  job: string;
  title: string;
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  fatigue: number;
  availablePoints: number;
  stats: PlayerStats;

  streakDays: number;
  streakBroken: boolean;
  restoresLeft: number;
  maxRestoresPerMonth: number;
  resetSecondsRemaining: number;

  pushups: number;
  pushupsTarget: number;
  squatsCompleted: boolean;
  runKm: number;
  runTargetKm: number;
  intelMissions: IntelMission[];

  manaStones: number;
  shards: number;
  equippedPetId: string;
  skills: SkillItem[];
  pets: ShadowPetItem[];
  lastPull: GachaPullRecord | null;

  activeBossId: string;
  bosses: DungeonBoss[];
  combatLog: CombatLogEntry[];

  theme: 'dark' | 'light';
}
