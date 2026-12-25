import { useCallback, useEffect, useState } from 'react';
import { createStartingGameState } from '../data/initialData';
import type {
  CombatLogEntry,
  GameState,
  IntelMission,
  RankTier,
  StatKey,
  SystemToast,
} from '../types/game';
import { generateGateBatch, generateRandomGate } from '../utils/dungeonGenerator';
import {
  computeCombatPower,
  computeCritChance,
  computeDailyTargets,
  computeJobForLevel,
  computePetStreakBonusPct,
} from '../utils/gameMath';

const STORAGE_KEY = 'sl_system_state_v3';

function loadInitialState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createStartingGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const fallback = createStartingGameState();
    const level = typeof parsed.level === 'number' ? parsed.level : fallback.level;
    const targets = computeDailyTargets(level);

    return {
      ...fallback,
      ...parsed,
      stats: { ...fallback.stats, ...(parsed.stats ?? {}) },
      pushupsTarget: targets.pushups,
      situpsTarget: targets.situps,
      squatsTarget: targets.squats,
      runTargetKm: targets.runKm,
      intelMissions: Array.isArray(parsed.intelMissions)
        ? parsed.intelMissions
        : fallback.intelMissions,
      skills:
        Array.isArray(parsed.skills) && parsed.skills.length > 0
          ? parsed.skills
          : fallback.skills,
      pets:
        Array.isArray(parsed.pets) && parsed.pets.length > 0
          ? parsed.pets
          : fallback.pets,
      bosses:
        Array.isArray(parsed.bosses) && parsed.bosses.length > 0
          ? parsed.bosses
          : fallback.bosses,
      combatLog:
        Array.isArray(parsed.combatLog) && parsed.combatLog.length > 0
          ? parsed.combatLog
          : fallback.combatLog,
      collectedArtifacts: Array.isArray(parsed.collectedArtifacts)
        ? parsed.collectedArtifacts
        : [],
    };
  } catch {
    return createStartingGameState();
  }
}

function applyXpGain(
  prev: GameState,
  gainedXp: number
): {
  xp: number;
  level: number;
  xpToNext: number;
  maxHp: number;
  hp: number;
  maxMp: number;
  mp: number;
  availablePoints: number;
  job: string;
  title: string;
  pushupsTarget: number;
  situpsTarget: number;
  squatsTarget: number;
  runTargetKm: number;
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
    xpToNext = Math.round(xpToNext * 1.25);
    maxHp += 35;
    hp = maxHp;
    maxMp += 15;
    mp = maxMp;
    availablePoints += 3;
    leveledUp = true;
  }

  const targets = computeDailyTargets(level);
  const job = computeJobForLevel(level);
  const title =
    level >= 25
      ? 'Shadow Monarch'
      : prev.dungeonsClearedTotal >= 5
        ? 'Gate Conqueror'
        : prev.streakDays >= 7
          ? 'Daily Survivor'
          : level >= 5
            ? 'Wolf Slayer'
            : prev.title;

  return {
    xp,
    level,
    xpToNext,
    maxHp,
    hp,
    maxMp,
    mp,
    availablePoints,
    job,
    title,
    pushupsTarget: targets.pushups,
    situpsTarget: targets.situps,
    squatsTarget: targets.squats,
    runTargetKm: targets.runKm,
    leveledUp,
  };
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
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Local storage quota guard
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => {
        if (prev.resetSecondsRemaining <= 0) {
          const targets = computeDailyTargets(prev.level);
          return {
            ...prev,
            resetSecondsRemaining: 24 * 3600,
            pushups: 0,
            situps: 0,
            squats: 0,
            runKm: 0,
            pushupsTarget: targets.pushups,
            situpsTarget: targets.situps,
            squatsTarget: targets.squats,
            runTargetKm: targets.runKm,
            studyMinutesCompleted: 0,
            studyRewardClaimed: false,
            dailyRewardClaimed: false,
          };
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

  const completeOnboarding = useCallback(
    (name: string, studyMinutesTarget: number) => {
      setState((prev) => ({
        ...prev,
        onboardingComplete: true,
        playerName: name.trim().slice(0, 24) || 'Player',
        studyMinutesTarget: Math.max(0, Math.min(480, studyMinutesTarget)),
      }));
      pushToast('Player registered locally', 'cyan');
    },
    [pushToast]
  );

  const saveSettings = useCallback(
    (name: string, studyMinutesTarget: number) => {
      setState((prev) => ({
        ...prev,
        playerName: name.trim().slice(0, 24) || 'Player',
        studyMinutesTarget: Math.max(0, Math.min(480, studyMinutesTarget)),
      }));
      pushToast('Settings saved locally', 'cyan');
    },
    [pushToast]
  );

  const updatePlayerName = useCallback(
    (name: string) => {
      const clean = name.trim().slice(0, 24);
      if (!clean) return;
      setState((prev) => ({ ...prev, playerName: clean }));
      pushToast(`Hunter name updated to ${clean}`, 'cyan');
    },
    [pushToast]
  );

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
          maxHp: key === 'vit' ? prev.maxHp + 15 : prev.maxHp,
          hp: key === 'vit' ? prev.hp + 15 : prev.hp,
          maxMp: key === 'int' ? prev.maxMp + 10 : prev.maxMp,
          mp: key === 'int' ? prev.mp + 10 : prev.mp,
        };
      });
      pushToast(`+1 ${key.toUpperCase()} allocated`, 'cyan');
    },
    [pushToast]
  );

  const incrementPhysical = useCallback(
    (exercise: 'pushups' | 'situps' | 'squats' | 'run', step: number) => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        if (exercise === 'run') {
          if (prev.runKm >= prev.runTargetKm) return prev;
          const nextVal = Math.min(prev.runTargetKm, +(prev.runKm + step).toFixed(1));
          const justCleared = nextVal >= prev.runTargetKm;
          if (!justCleared) {
            return { ...prev, runKm: nextVal };
          }
          const xpInfo = applyXpGain(prev, 55);
          notification = {
            msg: xpInfo.leveledUp
              ? `${prev.runTargetKm.toFixed(1)} km Run cleared! Level up to LV. ${xpInfo.level}`
              : `${prev.runTargetKm.toFixed(1)} km Run cleared: +1 SPD, +1 VIT, +55 XP, +40 Stones`,
            tone: 'success',
          };
          return {
            ...prev,
            runKm: nextVal,
            ...xpInfo,
            stats: {
              ...prev.stats,
              spd: prev.stats.spd + 1,
              vit: prev.stats.vit + 1,
            },
            manaStones: prev.manaStones + 40,
          };
        }

        const targetKey =
          exercise === 'pushups'
            ? 'pushupsTarget'
            : exercise === 'situps'
              ? 'situpsTarget'
              : 'squatsTarget';
        if (prev[exercise] >= prev[targetKey]) return prev;
        const nextVal = Math.min(prev[targetKey], prev[exercise] + step);
        const justCleared = nextVal >= prev[targetKey];
        if (!justCleared) {
          return { ...prev, [exercise]: nextVal };
        }
        const xpInfo = applyXpGain(prev, 40);
        const statKey: StatKey = exercise === 'situps' ? 'vit' : 'str';
        const label =
          exercise === 'pushups'
            ? `${prev[targetKey]} Push-ups`
            : exercise === 'situps'
              ? `${prev[targetKey]} Sit-ups`
              : `${prev[targetKey]} Squats`;
        notification = {
          msg: xpInfo.leveledUp
            ? `${label} cleared! Level up to LV. ${xpInfo.level}`
            : `${label} cleared: +1 ${statKey.toUpperCase()}, +40 XP, +30 Stones`,
          tone: 'success',
        };
        return {
          ...prev,
          [exercise]: nextVal,
          ...xpInfo,
          stats: { ...prev.stats, [statKey]: prev.stats[statKey] + 1 },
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

  const logStudyMinutes = useCallback(
    (minutes: number) => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        if (prev.studyMinutesTarget <= 0) return prev;
        const nextMin = Math.min(
          prev.studyMinutesTarget,
          prev.studyMinutesCompleted + minutes
        );
        const hitGoal =
          nextMin >= prev.studyMinutesTarget && !prev.studyRewardClaimed;
        if (!hitGoal) {
          return { ...prev, studyMinutesCompleted: nextMin };
        }
        const xpInfo = applyXpGain(prev, 45);
        notification = {
          msg: xpInfo.leveledUp
            ? `Study goal hit! Level up to LV. ${xpInfo.level}`
            : `Daily study goal cleared: +1 INT, +45 XP, +35 Stones`,
          tone: 'success',
        };
        return {
          ...prev,
          studyMinutesCompleted: nextMin,
          studyRewardClaimed: true,
          ...xpInfo,
          stats: { ...prev.stats, int: prev.stats.int + 1 },
          manaStones: prev.manaStones + 35,
        };
      });
      if (notification) {
        const n = notification as { msg: string; tone: SystemToast['tone'] };
        pushToast(n.msg, n.tone);
      }
    },
    [pushToast]
  );

  const claimDailyReward = useCallback(() => {
    let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
    setState((prev) => {
      const allCleared =
        prev.pushups >= prev.pushupsTarget &&
        prev.situps >= prev.situpsTarget &&
        prev.squats >= prev.squatsTarget &&
        prev.runKm >= prev.runTargetKm;
      if (!allCleared || prev.dailyRewardClaimed) return prev;
      notification = {
        msg: 'Daily Quest complete! Status recovered, +3 Ability Pts, +150 Stones',
        tone: 'gold',
      };
      return {
        ...prev,
        hp: prev.maxHp,
        mp: prev.maxMp,
        fatigue: 0,
        availablePoints: prev.availablePoints + 3,
        manaStones: prev.manaStones + 150,
        shards: prev.shards + 2,
        streakDays: prev.streakDays + 1,
        streakBroken: false,
        dailyRewardClaimed: true,
      };
    });
    if (notification) {
      const n = notification as { msg: string; tone: SystemToast['tone'] };
      pushToast(n.msg, n.tone);
    }
  }, [pushToast]);

  const addIntelMission = useCallback(
    (title: string, category: IntelMission['category'] = 'Study') => {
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
      pushToast('Custom quest saved locally', 'cyan');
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
            : `Mission cleared: +${target.rewardInt} INT, +${target.rewardXp} XP, +25 Stones`,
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
          msg: 'Penalty Zone warning active. Same-day streak restore available.',
          tone: 'error',
        };
        return { ...prev, streakBroken: true };
      }
      const nextRestores = Math.max(0, prev.restoresLeft - 1);
      notification = {
        msg: `Streak restored (${nextRestores} / ${prev.maxRestoresPerMonth} left this month)`,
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

  const scanNewGates = useCallback(() => {
    setState((prev) => {
      const cp = computeCombatPower(prev.stats);
      const nextGates = generateGateBatch(prev.level, cp);
      const entry: CombatLogEntry = {
        id: makeId('log'),
        text: `Gate scanner refreshed. ${nextGates.length} unidentified gates detected.`,
        kind: 'info',
      };
      return {
        ...prev,
        activeBossId: nextGates[0].id,
        enteredGateId: null, // Return to lobby so monsters remain concealed until entered
        bosses: nextGates,
        combatLog: [entry, ...prev.combatLog.slice(0, 7)],
      };
    });
    pushToast('Scanned 3 new unidentified gates', 'cyan');
  }, [pushToast]);

  const spawnRankGate = useCallback(
    (rank: RankTier) => {
      setState((prev) => {
        const fresh = generateRandomGate(rank);
        const entry: CombatLogEntry = {
          id: makeId('log'),
          text: `Detected unidentified ${fresh.rank} ${fresh.gateType} at ${fresh.dungeonName}. Enter to reveal its guardian.`,
          kind: 'info',
        };
        return {
          ...prev,
          activeBossId: fresh.id,
          enteredGateId: null, // Must explicitly enter the gate to reveal the monster
          bosses: [fresh, ...prev.bosses.slice(0, 4)],
          combatLog: [entry, ...prev.combatLog.slice(0, 7)],
        };
      });
      pushToast(`Detected new ${rank} gate`, 'cyan');
    },
    [pushToast]
  );

  const enterGate = useCallback((bossId: string) => {
    setState((prev) => {
      const boss = prev.bosses.find((b) => b.id === bossId);
      if (!boss) return prev;
      const cp = computeCombatPower(prev.stats);
      if (prev.level < boss.requiredLevel && cp < boss.requiredCp) {
        return prev;
      }
      const entry: CombatLogEntry = {
        id: makeId('log'),
        text: `Entered ${boss.dungeonName} (${boss.floor}) — encountered ${boss.name}!`,
        kind: 'info',
      };
      return {
        ...prev,
        activeBossId: bossId,
        enteredGateId: bossId,
        combatLog: [entry, ...prev.combatLog.slice(0, 7)],
      };
    });
  }, []);

  const leaveGate = useCallback(() => {
    setState((prev) => ({
      ...prev,
      enteredGateId: null,
    }));
  }, []);

  const resetBossEncounter = useCallback((bossId: string) => {
    setState((prev) => {
      const boss = prev.bosses.find((b) => b.id === bossId);
      if (!boss) return prev;
      const entry: CombatLogEntry = {
        id: makeId('log'),
        text: `${boss.name} respawned inside ${boss.dungeonName}.`,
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

  const extractShadowFromBoss = useCallback(
    (bossId: string) => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        const boss = prev.bosses.find((b) => b.id === bossId);
        if (!boss || boss.currentHp > 0 || !boss.extractableShadowId || boss.extracted) {
          return prev;
        }
        const shadowId = boss.extractableShadowId;
        const targetPet = prev.pets.find((p) => p.id === shadowId);
        if (!targetPet) return prev;

        const alreadyOwned = targetPet.owned;
        const shardsGain = alreadyOwned ? targetPet.duplicateShards : 0;

        const entry: CombatLogEntry = {
          id: makeId('log'),
          text: alreadyOwned
            ? `Arise! Duplicate shadow essence from ${targetPet.name} converted to +${shardsGain} Shards.`
            : `Arise! Shadow Soldier ${targetPet.name} (${targetPet.shadowTier}) extracted!`,
          kind: 'extract',
        };
        notification = {
          msg: alreadyOwned
            ? `${targetPet.name} already bound (+${shardsGain} Shards)`
            : `Arise! Extracted ${targetPet.name} (${targetPet.rank})`,
          tone: 'gold',
        };

        return {
          ...prev,
          shards: prev.shards + shardsGain,
          equippedPetId: prev.equippedPetId ?? targetPet.id,
          pets: prev.pets.map((p) =>
            p.id === shadowId ? { ...p, owned: true } : p
          ),
          bosses: prev.bosses.map((b) =>
            b.id === bossId ? { ...b, extracted: true } : b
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

  const attackBoss = useCallback(
    (mode: 'physical' | 'skill' | 'pet') => {
      let notification: { msg: string; tone: SystemToast['tone'] } | null = null;
      setState((prev) => {
        if (!prev.enteredGateId) return prev;
        const boss = prev.bosses.find((b) => b.id === prev.enteredGateId);
        if (!boss || boss.currentHp <= 0) return prev;

        const equippedPet = prev.pets.find((p) => p.id === prev.equippedPetId);
        const streakBonusPct = computePetStreakBonusPct(
          equippedPet,
          prev.streakDays,
          prev.streakBroken
        );
        const ownedActiveSkill =
          prev.skills.find((s) => s.id === 'mutilation' && s.owned) ??
          prev.skills.find((s) => s.id === 'vital-strike' && s.owned) ??
          prev.skills.find((s) => s.id === 'dagger-rush' && s.owned) ??
          prev.skills.find((s) => s.id === 'sprint' && s.owned);

        const skillMult = ownedActiveSkill
          ? 1 + (ownedActiveSkill.level - 1) * 0.16
          : 1;
        const critChance = computeCritChance(prev.stats.agi);
        const isCrit = Math.random() * 100 < critChance;

        let baseDmg = 0;
        let logKind: CombatLogEntry['kind'] = 'strike';
        let label = 'Physical Strike';

        if (mode === 'physical') {
          baseDmg = Math.round((prev.stats.str + prev.stats.spd) * 3.1);
          logKind = 'strike';
          label = 'Physical Strike';
        } else if (mode === 'skill') {
          baseDmg = Math.round((prev.stats.int * 4.2 + prev.stats.agi * 3.4) * skillMult);
          logKind = 'skill';
          label = ownedActiveSkill ? `Cast ${ownedActiveSkill.name}` : 'Basic Slash';
        } else {
          if (!equippedPet) return prev;
          const petBase = 110 + equippedPet.level * 45;
          baseDmg = Math.round(petBase + prev.stats.per * 2.1);
          logKind = 'pet';
          label = `${equippedPet.name} Shadow Assist`;
        }

        if (isCrit) {
          baseDmg = Math.round(baseDmg * 1.4);
        }
        const streakBonus = Math.round(baseDmg * (streakBonusPct / 100));
        const totalDmg = baseDmg + streakBonus;
        const nextHp = Math.max(0, boss.currentHp - totalDmg);

        const critTag = isCrit ? ' CRIT' : '';
        const bonusTag =
          streakBonusPct > 0 ? ` (+${streakBonusPct}% Streak)` : '';

        if (nextHp === 0) {
          const xpInfo = applyXpGain(prev, boss.rewardXp);
          const gotArtifact =
            boss.lootDrop && !prev.collectedArtifacts.includes(boss.lootDrop);
          const victoryEntry: CombatLogEntry = {
            id: makeId('log'),
            text: `Gate cleared: ${boss.name} defeated! +${boss.rewardStones} Stones, +${boss.rewardXp} XP, +${boss.rewardShards} Shards${gotArtifact ? ` · Looted ${boss.lootDrop}` : ''}.`,
            kind: 'victory',
          };
          notification = {
            msg: xpInfo.leveledUp
              ? `${boss.name} defeated! Level up to LV. ${xpInfo.level}`
              : `${boss.name} cleared! +${boss.rewardStones} Stones · +${boss.rewardShards} Shards`,
            tone: 'gold',
          };
          return {
            ...prev,
            ...xpInfo,
            dungeonsClearedTotal: prev.dungeonsClearedTotal + 1,
            manaStones: prev.manaStones + boss.rewardStones,
            shards: prev.shards + boss.rewardShards,
            collectedArtifacts:
              gotArtifact && boss.lootDrop
                ? [boss.lootDrop, ...prev.collectedArtifacts]
                : prev.collectedArtifacts,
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
        let firstNewPetId: string | null = null;
        const pulledItems: {
          name: string;
          rank: RankTier;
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
            if (pool === 'pets' && !firstNewPetId) {
              firstNewPetId = item.id;
            }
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
              ? `Unlocked ${newUnlocks} new ${pool === 'skills' ? 'skill' : 'shadow soldier'}${totalShardsGained > 0 ? ` · +${totalShardsGained} Shards` : ''}`
              : `Converted duplicates to +${totalShardsGained} Shards`,
          tone: 'gold',
        };

        return {
          ...prev,
          manaStones: prev.manaStones - cost,
          shards: prev.shards + totalShardsGained,
          equippedPetId: prev.equippedPetId ?? firstNewPetId,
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
      pushToast('Active Shadow Soldier updated', 'cyan');
    },
    [pushToast]
  );

  const resetProgress = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(createStartingGameState());
    pushToast('Local data reset to Level 1 defaults', 'cyan');
  }, [pushToast]);

  return {
    state,
    toasts,
    dismissToast,
    toggleTheme,
    completeOnboarding,
    saveSettings,
    updatePlayerName,
    allocateStat,
    incrementPhysical,
    logStudyMinutes,
    claimDailyReward,
    addIntelMission,
    completeIntelMission,
    removeIntelMission,
    toggleBreakOrRestoreStreak,
    scanNewGates,
    spawnRankGate,
    enterGate,
    leaveGate,
    resetBossEncounter,
    extractShadowFromBoss,
    attackBoss,
    pullGacha,
    upgradeSkill,
    upgradePet,
    equipPet,
    resetProgress,
  };
}
