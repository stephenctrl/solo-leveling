import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { useGameStore } from './hooks/useGameStore';
import type { NavTab } from './types/game';
import { computeCombatPower, computePlayerRank } from './utils/gameMath';
import { DungeonView } from './views/DungeonView';
import { LeaderboardView } from './views/LeaderboardView';
import { QuestsView } from './views/QuestsView';
import { SkillsGachaView } from './views/SkillsGachaView';
import { StatusView } from './views/StatusView';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('status');
  const {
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
  } = useGameStore();

  const cp = computeCombatPower(state.stats);
  const playerRank = computePlayerRank(state.level, cp);

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      streakDays={state.streakDays}
      streakBroken={state.streakBroken}
      playerRank={playerRank}
      theme={state.theme}
      onToggleTheme={toggleTheme}
      toasts={toasts}
      onDismissToast={dismissToast}
    >
      {activeTab === 'status' && (
        <StatusView
          state={state}
          onAllocateStat={allocateStat}
          onNavigate={setActiveTab}
          onResetProgress={resetProgress}
        />
      )}

      {activeTab === 'quests' && (
        <QuestsView
          state={state}
          onIncrementPushups={incrementPushups}
          onIncrementRun={incrementRun}
          onAddIntelMission={addIntelMission}
          onCompleteIntelMission={completeIntelMission}
          onRemoveIntelMission={removeIntelMission}
          onToggleStreakRestore={toggleBreakOrRestoreStreak}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'dungeon' && (
        <DungeonView
          state={state}
          onAttackBoss={attackBoss}
          onSelectBoss={selectBoss}
          onResetBoss={resetBossEncounter}
        />
      )}

      {activeTab === 'skills' && (
        <SkillsGachaView
          state={state}
          onPullGacha={pullGacha}
          onUpgradeSkill={upgradeSkill}
          onUpgradePet={upgradePet}
          onEquipPet={equipPet}
        />
      )}

      {activeTab === 'ranks' && <LeaderboardView state={state} />}
    </AppShell>
  );
}
