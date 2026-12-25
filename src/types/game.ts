export type NavTab = 'status' | 'quests' | 'dungeon' | 'skills' | 'ranks';

export type StatKey = 'str' | 'spd' | 'agi' | 'vit' | 'int' | 'per';

export type RankTier = 'E-RANK' | 'D-RANK' | 'C-RANK' | 'B-RANK' | 'A-RANK' | 'S-RANK';

export type GateType =
  | 'Standard Gate'
  | 'Instant Dungeon'
  | 'Red Gate'
  | 'Double Dungeon';

export type ShadowTier =
  | 'Normal'
  | 'Elite'
  | 'Knight'
  | 'Elite Knight'
  | 'General'
  | 'Marshal'
  | 'Grand Marshal';

export type RegistryScope = 'Korea' | 'Global' | 'National';

export interface PlayerStats {
  str: number;
  spd: number;
  agi: number;
  vit: number;
  int: number;
  per: number;
}

export interface DailyTargets {
  stage: number;
  label: string;
  pushups: number;
  situps: number;
  squats: number;
  runKm: number;
  repStep: number;
  runStepKm: number;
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
  kind: 'Active' | 'Passive' | 'Monarch';
  level: number;
  owned: boolean;
  upgradeCostBase: number;
  duplicateShards: number;
  scalingStat: string;
  description: string;
  sourceLore: string;
}

export interface ShadowPetItem {
  id: string;
  name: string;
  origin: string;
  rank: RankTier;
  shadowTier: ShadowTier;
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
  monsterId: string;
  name: string;
  title: string;
  dungeonName: string;
  gateType: GateType;
  rank: RankTier;
  floor: string;
  maxHp: number;
  currentHp: number;
  requiredLevel: number;
  requiredCp: number;
  rewardStones: number;
  rewardXp: number;
  rewardShards: number;
  lootDrop?: string;
  minions: string[];
  lore: string;
  extractableShadowId?: string;
  extracted?: boolean;
  clearedCount: number;
  image?: string;
  accentColor: 'error' | 'secondary' | 'primary' | 'tertiary';
}

export interface CombatLogEntry {
  id: string;
  text: string;
  kind: 'info' | 'strike' | 'skill' | 'pet' | 'victory' | 'extract';
}

export interface RegistryHunter {
  id: string;
  name: string;
  rank: RankTier | 'NATIONAL';
  nation: string;
  guild: string;
  role: string;
  cp: number;
  level: number;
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
  onboardingComplete: boolean;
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
  dailyRewardClaimed: boolean;

  pushups: number;
  pushupsTarget: number;
  situps: number;
  situpsTarget: number;
  squats: number;
  squatsTarget: number;
  runKm: number;
  runTargetKm: number;

  studyMinutesTarget: number; // 0 = optional / disabled
  studyMinutesCompleted: number;
  studyRewardClaimed: boolean;

  intelMissions: IntelMission[];

  manaStones: number;
  shards: number;
  collectedArtifacts: string[];
  dungeonsClearedTotal: number;
  equippedPetId: string | null;
  skills: SkillItem[];
  pets: ShadowPetItem[];
  lastPull: GachaPullRecord | null;

  activeBossId: string;
  enteredGateId: string | null; // null = player is in Gate Lobby, monsters hidden
  bosses: DungeonBoss[];
  combatLog: CombatLogEntry[];

  theme: 'dark' | 'light';
}
