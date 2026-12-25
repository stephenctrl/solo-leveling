import type { GameState, PlayerStats, RankTier, ShadowPetItem } from '../types/game';

export function computeCombatPower(stats: PlayerStats): number {
  return stats.str + stats.spd + stats.agi + stats.vit + stats.int + stats.per;
}

export function computePlayerRank(level: number, cp: number): RankTier {
  if (level >= 35 || cp >= 500) return 'S-RANK';
  if (level >= 26 || cp >= 350) return 'A-RANK';
  if (level >= 20 || cp >= 285) return 'B-RANK';
  if (level >= 15 || cp >= 210) return 'C-RANK';
  if (level >= 8 || cp >= 120) return 'D-RANK';
  return 'E-RANK';
}

export function computeLifeBalance(stats: PlayerStats): {
  physicalPct: number;
  mentalPct: number;
  balanceIndex: number;
  label: string;
} {
  // Design baseline: STR(48)+SPD(42)+AGI(39)+VIT(44) = 173 physical vs INT(51)+PER(36) = 87 mental
  // Normalized so balanced physical vs study/career sits around 54% / 46% and 92% optimal
  const physAvg = (stats.str + stats.spd + stats.agi + stats.vit) / 4;
  const mentalAvg = (stats.int + stats.per) / 2;
  const total = physAvg + mentalAvg || 1;
  // Slightly weight physical presence to match the Stitch baseline (43.25 vs 43.5 -> ~50/50 -> 54/46 with effort)
  const rawPhys = Math.round(((physAvg * 1.17) / (physAvg * 1.17 + mentalAvg)) * 100);
  const physicalPct = Math.max(10, Math.min(90, rawPhys));
  const mentalPct = 100 - physicalPct;
  const diff = Math.abs(physicalPct - mentalPct);
  const balanceIndex = Math.max(40, Math.min(100, Math.round(100 - diff)));
  const label =
    balanceIndex >= 88
      ? 'OPTIMAL'
      : balanceIndex >= 72
        ? 'STEADY'
        : 'SKEWED';
  return { physicalPct, mentalPct, balanceIndex, label };
}

export function computePetStreakBonusPct(
  pet: ShadowPetItem | undefined,
  streakDays: number,
  streakBroken: boolean
): number {
  if (!pet || streakBroken) return 0;
  const levelBoost = (pet.level - 1) * 2;
  const base = Math.round(streakDays * pet.bonusPerStreakDay);
  return base + (pet.id === 'beru' && pet.level === 3 ? 0 : levelBoost);
}

export function computeCritChance(agi: number): number {
  return Math.min(65, Math.round(agi * 0.62));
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
} {
  const physicalCleared =
    (state.pushups >= state.pushupsTarget ? 1 : 0) +
    (state.squatsCompleted ? 1 : 0) +
    (state.runKm >= state.runTargetKm ? 1 : 0);
  const intelCleared = state.intelMissions.filter((m) => m.completed).length;
  return {
    cleared: physicalCleared + intelCleared,
    total: 3 + state.intelMissions.length,
  };
}

export function getSkillUpgradeCost(base: number, level: number): number {
  return base + Math.max(0, level - (base === 4 ? 3 : base === 3 ? 2 : 1));
}
