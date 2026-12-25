import type { GameState, RankTier, RegistryScope } from '../types/game';
import { generateGateBatch } from '../utils/dungeonGenerator';
import { computeDailyTargets } from '../utils/gameMath';
import {
  CANON_INITIAL_SHADOWS,
  CANON_INITIAL_SKILLS,
} from './soloLevelingLore';

export const STAT_META: {
  key: 'str' | 'spd' | 'agi' | 'vit' | 'int' | 'per';
  code: string;
  label: string;
  domain: string;
  group: 'physical' | 'mental';
}[] = [
  { key: 'str', code: 'STR', label: 'Strength', domain: 'PUSH/SQUAT', group: 'physical' },
  { key: 'spd', code: 'SPD', label: 'Speed', domain: 'RUN/CARDIO', group: 'physical' },
  { key: 'agi', code: 'AGI', label: 'Agility', domain: 'MOBILITY', group: 'physical' },
  { key: 'vit', code: 'VIT', label: 'Vitality', domain: 'ENDURANCE', group: 'physical' },
  { key: 'int', code: 'INT', label: 'Intelligence', domain: 'STUDY/CAREER', group: 'mental' },
  { key: 'per', code: 'PER', label: 'Perception', domain: 'DISCIPLINE', group: 'mental' },
];

export const REGISTRY_SCOPES: RegistryScope[] = ['Korea', 'Global', 'National'];

export const RANK_THRESHOLDS: { rank: RankTier; minLevel: number; minCp: number }[] = [
  { rank: 'S-RANK', minLevel: 24, minCp: 340 },
  { rank: 'A-RANK', minLevel: 16, minCp: 225 },
  { rank: 'B-RANK', minLevel: 10, minCp: 150 },
  { rank: 'C-RANK', minLevel: 5, minCp: 100 },
  { rank: 'D-RANK', minLevel: 2, minCp: 72 },
  { rank: 'E-RANK', minLevel: 1, minCp: 0 },
];

export function createStartingGameState(): GameState {
  const initialStats = {
    str: 10,
    spd: 10,
    agi: 10,
    vit: 10,
    int: 10,
    per: 10,
  };
  const targets = computeDailyTargets(1);
  const startingGates = generateGateBatch(1, 60);
  const firstGate = startingGates[0];

  return {
    onboardingComplete: false,
    playerName: 'Player',
    job: 'None',
    title: 'Awakened One',
    level: 1,
    xp: 0,
    xpToNext: 100,
    hp: 100,
    maxHp: 100,
    mp: 10,
    maxMp: 10,
    fatigue: 0,
    availablePoints: 0,
    stats: initialStats,

    streakDays: 0,
    streakBroken: false,
    restoresLeft: 5,
    maxRestoresPerMonth: 5,
    resetSecondsRemaining: 24 * 3600,
    dailyRewardClaimed: false,

    pushups: 0,
    pushupsTarget: targets.pushups,
    situps: 0,
    situpsTarget: targets.situps,
    squats: 0,
    squatsTarget: targets.squats,
    runKm: 0,
    runTargetKm: targets.runKm,

    studyMinutesTarget: 0,
    studyMinutesCompleted: 0,
    studyRewardClaimed: false,

    intelMissions: [],

    manaStones: 0,
    shards: 0,
    collectedArtifacts: [],
    dungeonsClearedTotal: 0,
    equippedPetId: null,
    skills: CANON_INITIAL_SKILLS.map((s) => ({ ...s })),
    pets: CANON_INITIAL_SHADOWS.map((p) => ({ ...p })),
    lastPull: null,

    activeBossId: firstGate.id,
    enteredGateId: null, // Monsters remain hidden until player enters a gate
    bosses: startingGates,
    combatLog: [
      {
        id: 'init-start',
        text: `Gate Scanner active. ${startingGates.length} unidentified gates detected nearby.`,
        kind: 'info',
      },
    ],

    theme: 'dark',
  };
}
