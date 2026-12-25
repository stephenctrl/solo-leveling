import { RANK_THRESHOLDS } from '../data/initialData';
import type {
  DailyTargets,
  GameState,
  PlayerStats,
  RankTier,
  ShadowPetItem,
} from '../types/game';

export function computeDailyTargets(level: number): DailyTargets {
  if (level <= 2) {
    return {
      stage: 1,
      label: 'Beginner',
      pushups: 15,
      situps: 15,
      squats: 15,
      runKm: 1.0,
      repStep: 5,
      runStepKm: 0.5,
    };
  }
  if (level <= 5) {
    return {
      stage: 2,
      label: 'Novice',
      pushups: 25,
      situps: 25,
      squats: 25,
      runKm: 2.0,
      repStep: 5,
      runStepKm: 0.5,
    };
  }
  if (level <= 9) {
    return {
      stage: 3,
      label: 'Hunter',
      pushups: 40,
      situps: 40,
      squats: 40,
      runKm: 3.5,
      repStep: 10,
      runStepKm: 0.5,
    };
  }
  if (level <= 14) {
    return {
      stage: 4,
      label: 'Veteran',
      pushups: 60,
      situps: 60,
      squats: 60,
      runKm: 5.0,
      repStep: 10,
      runStepKm: 1.0,
    };
  }
  if (level <= 19) {
    return {
      stage: 5,
      label: 'Elite',
      pushups: 80,
      situps: 80,
      squats: 80,
      runKm: 7.5,
      repStep: 10,
      runStepKm: 1.0,
    };
  }
  return {
    stage: 6,
    label: 'Monarch',
    pushups: 100,
    situps: 100,
    squats: 100,
    runKm: 10.0,
    repStep: 10,
    runStepKm: 1.0,
  };
}

export function computeCombatPower(stats: PlayerStats): number {
  return stats.str + stats.spd + stats.agi + stats.vit + stats.int + stats.per;
}

export function computePlayerRank(level: number, cp: number): RankTier {
  for (const tier of RANK_THRESHOLDS) {
    if (level >= tier.minLevel || cp >= tier.minCp) {
      return tier.rank;
    }
  }
  return 'E-RANK';
}

export function computeJobForLevel(level: number): string {
  if (level >= 25) return 'Shadow Monarch';
  if (level >= 15) return 'Monarch Candidate';
  if (level >= 10) return 'Necromancer';
  return 'None';
}

export function computeLifeBalance(stats: PlayerStats): {
  physicalPct: number;
  mentalPct: number;
  balanceIndex: number;
  label: string;
} {
  const physAvg = (stats.str + stats.spd + stats.agi + stats.vit) / 4;
  const mentalAvg = (stats.int + stats.per) / 2;
  const denom = physAvg + mentalAvg || 1;
  const physicalPct = Math.max(10, Math.min(90, Math.round((physAvg / denom) * 100)));
  const mentalPct = 100 - physicalPct;
  const diff = Math.abs(physicalPct - mentalPct);
  const balanceIndex = Math.max(40, Math.min(100, Math.round(100 - diff)));
  const label =
    balanceIndex >= 88
      ? 'OPTIMAL'
      : balanceIndex >= 72
        ? 'STEADY'
        : 'UNBALANCED';
  return { physicalPct, mentalPct, balanceIndex, label };
}

export function computePetStreakBonusPct(
  pet: ShadowPetItem | undefined,
  streakDays: number,
  streakBroken: boolean
): number {
  if (!pet || streakBroken) return 0;
  const levelBoost = (pet.level - 1) * 3;
  const streakBoost = Math.round(streakDays * pet.bonusPerStreakDay);
  return Math.max(0, streakBoost + levelBoost);
}

export function computeCritChance(agi: number): number {
  return Math.min(65, Math.round(agi * 0.65));
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds].map((v) => String(v).padStart(2, '0')).join(':');
}

export function computeQuestSummary(state: GameState): {
  cleared: number;
  total: number;
  physicalAllCleared: boolean;
  studyCleared: boolean;
} {
  const physicalCleared =
    (state.pushups >= state.pushupsTarget ? 1 : 0) +
    (state.situps >= state.situpsTarget ? 1 : 0) +
    (state.squats >= state.squatsTarget ? 1 : 0) +
    (state.runKm >= state.runTargetKm ? 1 : 0);
  const hasStudy = state.studyMinutesTarget > 0;
  const studyCleared =
    hasStudy && state.studyMinutesCompleted >= state.studyMinutesTarget;
  const intelCleared = state.intelMissions.filter((m) => m.completed).length;

  return {
    cleared: physicalCleared + (studyCleared ? 1 : 0) + intelCleared,
    total: 4 + (hasStudy ? 1 : 0) + state.intelMissions.length,
    physicalAllCleared: physicalCleared === 4,
    studyCleared,
  };
}

export function getSkillUpgradeCost(base: number, level: number): number {
  return base + Math.max(0, level - 1);
}
