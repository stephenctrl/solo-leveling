import { useCallback, useEffect, useState } from 'react';
import { INITIAL_GAME_STATE } from '../data/initialData';
import type {
  CombatLogEntry,
  GameState,
  IntelMission,
  StatKey,
  SystemToast,
} from '../types/game';
import {
  computeCombatPower,
  computeCritChance,
  computePetStreakBonusPct,
} from '../utils/gameMath';

const STORAGE_KEY = 'sl_system_state_v1';

function loadInitialState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_GAME_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      ...INITIAL_GAME_STATE,
      ...parsed,
      stats: { ...INITIAL_GAME_STATE.stats, ...(parsed.stats ?? {}) },
      intelMissions: parsed.intelMissions ?? INITIAL_GAME_STATE.intelMissions,
      skills: parsed.skills ?? INITIAL_GAME_STATE.skills,
      pets: parsed.pets ?? INITIAL_GAME_STATE.pets,
      bosses: parsed.bosses ?? INITIAL_GAME_STATE.bosses,
      combatLog: parsed.combatLog ?? INITIAL_GAME_STATE.combatLog,
    };
  } catch {
    return INITIAL_GAME_STATE;
  }
}

function applyXpGain(prev: GameState, gainedXp: number): {
  xp: number;
  level: number;
  xpToNext: number;
  maxHp: number;
  hp: number;
  maxMp: number;
  mp: number;
  availablePoints: number;
  leveledUp: boolean;
} {
  let xp = prev.xp + gainedXp;
  let level = prev.level;
  let xpToNext = prev.xpToNext;
  let maxHp = prev.maxHp;
  let hp = prev.hp;
  let maxMp = prev.maxMp;
  let mp = prev.mp;
  let availablePoints = prev.availablePoints;
  let leveledUp = false;

  while (xp >= xpToNext) {
    xp -= xpToNext;
    level += 1;
    xpToNext = Math.round(xpToNext * 1.15);
    maxHp += 60;
    hp = maxHp;
    maxMp += 40;
    mp = maxMp;
    availablePoints += 3;
    leveledUp = true;
  }

  return { xp, level, xpToNext, maxHp, hp, maxMp, mp, availablePoints, leveledUp };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function useGameStore() {
  const [state, setState] = useState<GameState>(loadInitialState);
  const [toasts, setToasts] = useState<SystemToast[]>([]);

  const pushToast = useCallback((message: string, tone: SystemToast['tone'] = 'cyan') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => {
        if (prev.resetSecondsRemaining <= 0) {
          return { ...prev, resetSecondsRemaining: 24 * 3600 };
        }
        return { ...prev, resetSecondsRemaining: prev.resetSecondsRemaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const allocateStat = useCallback(
    (key: StatKey) => {
      setState((prev) => {
        if (prev.availablePoints <= 0) return prev;
        return {
          ...prev,
          availablePoints: prev.availablePoints - 1,
          stats: {
            ...prev.stats,
            [key]: prev.stats[key] + 1,
          },
          maxHp: key === 'vit' ? prev.maxHp + 20 : prev.maxHp,
          hp: key === 'vit' ? prev.hp + 20 : prev.hp,
          maxMp: key === 'int' ? prev.maxMp + 15 : prev.maxMp,
          mp: key === 'int' ? prev.mp + 15 : prev.mp,
        };
      });
      pushToast(`+1 ${key.toUpperCase()} allocated`, 'cyan');
    },
    [pushToast]
  );

  const incrementPushups = useCallback(
    (step: number) => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        if (prev.pushups >= prev.pushupsTarget) return prev;
        const nextPushups = Math.min(prev.pushupsTarget, prev.pushups + step);
        const justCleared = nextPushups >= prev.pushupsTarget;
        if (!justCleared) {
          return { ...prev, pushups: nextPushups };
        }
        const xpInfo = applyXpGain(prev, 40);
        notification = {
          msg: xpInfo.leveledUp
            ? `Push-ups cleared! Level up to LV. ${xpInfo.level} (+3 Ability Pts)`
            : '100 Push-ups cleared: +1 STR, +40 XP, +30 Stones',
          tone: 'success',
        };
        return {
          ...prev,
          pushups: nextPushups,
          ...xpInfo,
          stats: { ...prev.stats, str: prev.stats.str + 1 },
          manaStones: prev.manaStones + 30,
        };
      });
      if (notification) {
        const n = notification as { msg: string; tone: SystemToast['tone'] };
        pushToast(n.msg, n.tone);
      }
    },
    [pushToast]
  );

  const incrementRun = useCallback(() => {
    let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
    setState((prev) => {
      if (prev.runKm >= prev.runTargetKm) return prev;
      const nextRun = Math.min(prev.runTargetKm, +(prev.runKm + 1.0).toFixed(1));
      const justCleared = nextRun >= prev.runTargetKm;
      if (!justCleared) {
        return { ...prev, runKm: nextRun };
      }
      const xpInfo = applyXpGain(prev, 60);
      notification = {
        msg: xpInfo.leveledUp
          ? `Tempo Run cleared! Level up to LV. ${xpInfo.level} (+3 Ability Pts)`
          : '5.0 km Tempo Run cleared: +1 SPD, +1 VIT, +60 XP',
        tone: 'success',
      };
      return {
        ...prev,
        runKm: nextRun,
        ...xpInfo,
        stats: {
          ...prev.stats,
          spd: prev.stats.spd + 1,
          vit: prev.stats.vit + 1,
        },
        manaStones: prev.manaStones + 40,
      };
    });
    if (notification) {
      const n = notification as { msg: string; tone: SystemToast['tone'] };
      pushToast(n.msg, n.tone);
    }
  }, [pushToast]);

  const addIntelMission = useCallback(
    (title: string, category: IntelMission['category'] = 'Custom') => {
      const clean = title.trim();
      if (!clean) return;
      const newMission: IntelMission = {
        id: makeId('intel'),
        title: clean,
        completedSteps: 0,
        totalSteps: 1,
        completed: false,
        rewardInt: 1,
        rewardXp: 35,
        category,
      };
      setState((prev) => ({
        ...prev,
        intelMissions: [newMission, ...prev.intelMissions],
      }));
      pushToast('Custom quest registered', 'cyan');
    },
    [pushToast]
  );

  const completeIntelMission = useCallback(
    (missionId: string) => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        const target = prev.intelMissions.find((m) => m.id === missionId);
        if (!target || target.completed) return prev;
        const xpInfo = applyXpGain(prev, target.rewardXp);
        notification = {
          msg: xpInfo.leveledUp
            ? `${target.title} cleared! Level up to LV. ${xpInfo.level}`
            : `Mission cleared: +${target.rewardInt} INT, +${target.rewardXp} XP`,
          tone: 'success',
        };
        return {
          ...prev,
          ...xpInfo,
          stats: { ...prev.stats, int: prev.stats.int + target.rewardInt },
          manaStones: prev.manaStones + 25,
          intelMissions: prev.intelMissions.map((m) =>
            m.id === missionId
              ? { ...m, completed: true, completedSteps: m.totalSteps }
              : m
          ),
        };
      });
      if (notification) {
        const n = notification as { msg: string; tone: SystemToast['tone'] };
        pushToast(n.msg, n.tone);
      }
    },
    [pushToast]
  );

  const removeIntelMission = useCallback((missionId: string) => {
    setState((prev) => ({
      ...prev,
      intelMissions: prev.intelMissions.filter((m) => m.id !== missionId),
    }));
  }, []);

  const toggleBreakOrRestoreStreak = useCallback(() => {
    let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
    setState((prev) => {
      if (!prev.streakBroken) {
        if (prev.restoresLeft <= 0) return prev;
        notification = {
          msg: 'Streak break simulated. Restore available today.',
          tone: 'error',
        };
        return { ...prev, streakBroken: true };
      }
      const nextRestores = Math.max(0, prev.restoresLeft - 1);
      notification = {
        msg: `${prev.streakDays}D streak restored (${nextRestores} left this month)`,
        tone: 'success',
      };
      return {
        ...prev,
        streakBroken: false,
        restoresLeft: nextRestores,
      };
    });
    if (notification) {
      const n = notification as { msg: string; tone: SystemToast['tone'] };
      pushToast(n.msg, n.tone);
    }
  }, [pushToast]);

  const selectBoss = useCallback(
    (bossId: string) => {
      setState((prev) => {
        const boss = prev.bosses.find((b) => b.id === bossId);
        if (!boss) return prev;
        const cp = computeCombatPower(prev.stats);
        if (prev.level < boss.requiredLevel || cp < boss.requiredCp) {
          return prev;
        }
        const entry: CombatLogEntry = {
          id: makeId('log'),
          text: `Entered ${boss.rank} Gate: ${boss.name}.`,
          kind: 'info',
        };
        return {
          ...prev,
          activeBossId: bossId,
          combatLog: [entry, ...prev.combatLog.slice(0, 7)],
        };
      });
    },
    []
  );

  const resetBossEncounter = useCallback((bossId: string) => {
    setState((prev) => {
      const boss = prev.bosses.find((b) => b.id === bossId);
      if (!boss) return prev;
      const entry: CombatLogEntry = {
        id: makeId('log'),
        text: `${boss.name} re-summoned. Gate is open.`,
        kind: 'info',
      };
      return {
        ...prev,
        bosses: prev.bosses.map((b) =>
          b.id === bossId ? { ...b, currentHp: b.maxHp } : b
        ),
        combatLog: [entry, ...prev.combatLog.slice(0, 7)],
      };
    });
  }, []);

  const attackBoss = useCallback(
    (mode: 'physical' | 'skill' | 'pet') => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        const boss = prev.bosses.find((b) => b.id === prev.activeBossId);
        if (!boss || boss.currentHp <= 0) return prev;

        const equippedPet = prev.pets.find((p) => p.id === prev.equippedPetId);
        const streakBonusPct = computePetStreakBonusPct(
          equippedPet,
          prev.streakDays,
          prev.streakBroken
        );
        const mutilateSkill = prev.skills.find((s) => s.id === 'mutilate');
        const skillMult = mutilateSkill ? 1 + (mutilateSkill.level - 1) * 0.14 : 1;
        const critChance = computeCritChance(prev.stats.agi);
        const isCrit = Math.random() * 100 < critChance;

        let baseDmg = 0;
        let logKind: CombatLogEntry['kind'] = 'strike';
        let label = 'Physical Strike';

        if (mode === 'physical') {
          baseDmg = Math.round((prev.stats.str + prev.stats.spd) * 2.4);
          logKind = 'strike';
          label = 'Physical Strike';
        } else if (mode === 'skill') {
          baseDmg = Math.round((prev.stats.int * 5.2 + prev.stats.agi * 1.9) * skillMult);
          logKind = 'skill';
          label = 'Cast Mutilate';
        } else {
          const petBase = 340 + (equippedPet ? equippedPet.level * 28 : 0);
          baseDmg = Math.round(petBase + prev.stats.per * 1.2);
          logKind = 'pet';
          label = `${equippedPet?.name ?? 'Shadow Pet'} Shadow Strike`;
        }

        if (isCrit) {
          baseDmg = Math.round(baseDmg * 1.35);
        }
        const streakBonus = Math.round(baseDmg * (streakBonusPct / 100));
        const totalDmg = baseDmg + streakBonus;
        const nextHp = Math.max(0, boss.currentHp - totalDmg);

        const critTag = isCrit ? ' CRIT' : '';
        const bonusTag =
          streakBonusPct > 0 ? ` (+${streakBonusPct}% Streak)` : '';

        if (nextHp === 0) {
          const xpInfo = applyXpGain(prev, boss.rewardXp);
          const victoryEntry: CombatLogEntry = {
            id: makeId('log'),
            text: `Gate cleared: ${boss.name} defeated! +${boss.rewardStones} Stones, +${boss.rewardXp} XP, +${boss.rewardShards} Shards.`,
            kind: 'victory',
          };
          notification = {
            msg: xpInfo.leveledUp
              ? `${boss.name} cleared! Level up to LV. ${xpInfo.level}`
              : `${boss.name} cleared! +${boss.rewardStones} Stones, +${boss.rewardShards} Shards`,
            tone: 'gold',
          };
          return {
            ...prev,
            ...xpInfo,
            manaStones: prev.manaStones + boss.rewardStones,
            shards: prev.shards + boss.rewardShards,
            bosses: prev.bosses.map((b) =>
              b.id === boss.id
                ? { ...b, currentHp: 0, clearedCount: b.clearedCount + 1 }
                : b
            ),
            combatLog: [victoryEntry, ...prev.combatLog.slice(0, 7)],
          };
        }

        const entry: CombatLogEntry = {
          id: makeId('log'),
          text: `${label}${critTag} dealt ${totalDmg.toLocaleString()} DMG${bonusTag}.`,
          kind: logKind,
        };
        return {
          ...prev,
          bosses: prev.bosses.map((b) =>
            b.id === boss.id ? { ...b, currentHp: nextHp } : b
          ),
          combatLog: [entry, ...prev.combatLog.slice(0, 7)],
        };
      });

      if (notification) {
        const n = notification as { msg: string; tone: SystemToast['tone'] };
        pushToast(n.msg, n.tone);
      }
    },
    [pushToast]
  );

  const pullGacha = useCallback(
    (pool: 'skills' | 'pets', count: 1 | 5) => {
      const cost = count === 5 ? 450 : 100;
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        if (prev.manaStones < cost) {
          notification = { msg: `Need ${cost} Mana Stones to summon`, tone: 'error' };
          return prev;
        }
        const nextSkills = prev.skills.map((s) => ({ ...s }));
        const nextPets = prev.pets.map((p) => ({ ...p }));
        let totalShardsGained = 0;
        const pulledItems: {
          name: string;
          rank: GameState['skills'][number]['rank'];
          isDuplicate: boolean;
          shardsGained: number;
        }[] = [];

        for (let i = 0; i < count; i += 1) {
          const source = pool === 'skills' ? nextSkills : nextPets;
          const idx = Math.floor(Math.random() * source.length);
          const item = source[idx];
          if (item.owned) {
            totalShardsGained += item.duplicateShards;
            pulledItems.push({
              name: item.name,
              rank: item.rank,
              isDuplicate: true,
              shardsGained: item.duplicateShards,
            });
          } else {
            item.owned = true;
            pulledItems.push({
              name: item.name,
              rank: item.rank,
              isDuplicate: false,
              shardsGained: 0,
            });
          }
        }

        const newUnlocks = pulledItems.filter((x) => !x.isDuplicate).length;
        notification = {
          msg:
            newUnlocks > 0
              ? `Unlocked ${newUnlocks} new ${pool === 'skills' ? 'skill' : 'shadow pet'}${totalShardsGained > 0 ? ` · +${totalShardsGained} Shards` : ''}`
              : `Converted duplicates to +${totalShardsGained} Shards`,
          tone: 'gold',
        };

        return {
          ...prev,
          manaStones: prev.manaStones - cost,
          shards: prev.shards + totalShardsGained,
          skills: nextSkills,
          pets: nextPets,
          lastPull: {
            id: makeId('pull'),
            pool,
            items: pulledItems,
          },
        };
      });

      if (notification) {
        const n = notification as { msg: string; tone: SystemToast['tone'] };
        pushToast(n.msg, n.tone);
      }
    },
    [pushToast]
  );

  const upgradeSkill = useCallback(
    (skillId: string, cost: number) => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        const target = prev.skills.find((s) => s.id === skillId);
        if (!target || !target.owned || prev.shards < cost) {
          notification = { msg: `Need ${cost} Shards to upgrade`, tone: 'error' };
          return prev;
        }
        notification = {
          msg: `${target.name} upgraded to LV. ${target.level + 1}`,
          tone: 'success',
        };
        return {
          ...prev,
          shards: prev.shards - cost,
          skills: prev.skills.map((s) =>
            s.id === skillId ? { ...s, level: s.level + 1 } : s
          ),
        };
      });
      if (notification) {
        const n = notification as { msg: string; tone: SystemToast['tone'] };
        pushToast(n.msg, n.tone);
      }
    },
    [pushToast]
  );

  const upgradePet = useCallback(
    (petId: string, cost: number) => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        const target = prev.pets.find((p) => p.id === petId);
        if (!target || !target.owned || prev.shards < cost) {
          notification = { msg: `Need ${cost} Shards to evolve`, tone: 'error' };
          return prev;
        }
        notification = {
          msg: `${target.name} evolved to LV. ${target.level + 1}`,
          tone: 'gold',
        };
        return {
          ...prev,
          shards: prev.shards - cost,
          pets: prev.pets.map((p) =>
            p.id === petId ? { ...p, level: p.level + 1 } : p
          ),
        };
      });
      if (notification) {
        const n = notification as { msg: string; tone: SystemToast['tone'] };
        pushToast(n.msg, n.tone);
      }
    },
    [pushToast]
  );

  const equipPet = useCallback(
    (petId: string) => {
      setState((prev) => {
        const target = prev.pets.find((p) => p.id === petId && p.owned);
        if (!target || prev.equippedPetId === petId) return prev;
        return {
          ...prev,
          equippedPetId: petId,
        };
      });
      pushToast('Active Shadow Pet updated', 'cyan');
    },
    [pushToast]
  );

  const resetProgress = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_GAME_STATE);
    pushToast('System data reset to baseline', 'cyan');
  }, [pushToast]);

  return {
    state,
    toasts,
    dismissToast,
    toggleTheme,
    allocateStat,
    incrementPushups,
    incrementRun,
    addIntelMission,
    completeIntelMission,
    removeIntelMission,
    toggleBreakOrRestoreStreak,
    selectBoss,
    resetBossEncounter,
    attackBoss,
    pullGacha,
    upgradeSkill,
    upgradePet,
    equipPet,
    resetProgress,
  };
}
