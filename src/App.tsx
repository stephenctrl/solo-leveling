import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { OnboardingModal } from './components/OnboardingModal';
import { SettingsModal } from './components/SettingsModal';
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
  const [settingsOpen, setSettingsOpen] = useState(false);

  const {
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
  } = useGameStore();

  const cp = computeCombatPower(state.stats);
  const playerRank = computePlayerRank(state.level, cp);

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onTabChange={setActiveTab}
        streakDays={state.streakDays}
        streakBroken={state.streakBroken}
        playerRank={playerRank}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
        toasts={toasts}
        onDismissToast={dismissToast}
      >
        {activeTab === 'status' && (
          <StatusView
            state={state}
            onUpdatePlayerName={updatePlayerName}
            onAllocateStat={allocateStat}
            onNavigate={setActiveTab}
            onResetProgress={resetProgress}
          />
        )}

        {activeTab === 'quests' && (
          <QuestsView
            state={state}
            onIncrementPhysical={incrementPhysical}
            onLogStudyMinutes={logStudyMinutes}
            onOpenSettings={() => setSettingsOpen(true)}
            onClaimDailyReward={claimDailyReward}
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
            onEnterGate={enterGate}
            onLeaveGate={leaveGate}
            onResetBoss={resetBossEncounter}
            onScanNewGates={scanNewGates}
            onSpawnRankGate={spawnRankGate}
            onExtractShadow={extractShadowFromBoss}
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

      {!state.onboardingComplete && (
        <OnboardingModal
          defaultName={state.playerName}
          onComplete={completeOnboarding}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          state={state}
          onClose={() => setSettingsOpen(false)}
          onSaveSettings={saveSettings}
          onToggleTheme={toggleTheme}
          onResetProgress={resetProgress}
        />
      )}
    </>
  );
}
