import {
  Activity,
  Award,
  BookOpen,
  ListPlus,
  Settings,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { BitArtSprite } from '../components/BitArtSprite';
import { SafeImage } from '../components/SafeImage';
import { SystemFrame } from '../components/SystemFrame';
import { ASSETS } from '../data/assets';
import type { GameState, IntelMission, NavTab } from '../types/game';
import {
  computeDailyTargets,
  computePetStreakBonusPct,
  computeQuestSummary,
  formatCountdown,
} from '../utils/gameMath';

interface QuestsViewProps {
  state: GameState;
  onIncrementPhysical: (
    exercise: 'pushups' | 'situps' | 'squats' | 'run',
    step: number
  ) => void;
  onLogStudyMinutes: (minutes: number) => void;
  onOpenSettings: () => void;
  onClaimDailyReward: () => void;
  onAddIntelMission: (title: string, category: IntelMission['category']) => void;
  onCompleteIntelMission: (id: string) => void;
  onRemoveIntelMission: (id: string) => void;
  onToggleStreakRestore: () => void;
  onNavigate: (tab: NavTab) => void;
}

export function QuestsView({
  state,
  onIncrementPhysical,
  onLogStudyMinutes,
  onOpenSettings,
  onClaimDailyReward,
  onAddIntelMission,
  onCompleteIntelMission,
  onRemoveIntelMission,
  onToggleStreakRestore,
  onNavigate,
}: QuestsViewProps) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<IntelMission['category']>('Study');

  const targets = computeDailyTargets(state.level);
  const equippedPet = state.equippedPetId
    ? state.pets.find((p) => p.id === state.equippedPetId)
    : undefined;
  const streakBonusPct = computePetStreakBonusPct(
    equippedPet,
    state.streakDays,
    state.streakBroken
  );
  const summary = computeQuestSummary(state);

  const pushupsCleared = state.pushups >= state.pushupsTarget;
  const situpsCleared = state.situps >= state.situpsTarget;
  const squatsCleared = state.squats >= state.squatsTarget;
  const runCleared = state.runKm >= state.runTargetKm;
  const studyPct =
    state.studyMinutesTarget > 0
      ? Math.min(
          100,
          Math.round(
            (state.studyMinutesCompleted / state.studyMinutesTarget) * 100
          )
        )
      : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddIntelMission(newTitle, newCategory);
    setNewTitle('');
    setFormOpen(false);
  };

  const physicalItems = [
    {
      id: 'pushups' as const,
      title: `${state.pushupsTarget} Push-ups`,
      value: state.pushups,
      target: state.pushupsTarget,
      unit: '',
      step: targets.repStep,
      stepLabel: `+${targets.repStep} Reps`,
      sensor: 'CV Vision Detector',
      reward: '+1 STR · +40 XP · +30 Stones',
      cleared: pushupsCleared,
      hasCamera: true,
    },
    {
      id: 'situps' as const,
      title: `${state.situpsTarget} Sit-ups`,
      value: state.situps,
      target: state.situpsTarget,
      unit: '',
      step: targets.repStep,
      stepLabel: `+${targets.repStep} Reps`,
      sensor: 'Motion Sensor',
      reward: '+1 VIT · +40 XP · +30 Stones',
      cleared: situpsCleared,
      hasCamera: false,
    },
    {
      id: 'squats' as const,
      title: `${state.squatsTarget} Squats`,
      value: state.squats,
      target: state.squatsTarget,
      unit: '',
      step: targets.repStep,
      stepLabel: `+${targets.repStep} Reps`,
      sensor: 'Pose Vision Tracker',
      reward: '+1 STR · +40 XP · +30 Stones',
      cleared: squatsCleared,
      hasCamera: false,
    },
    {
      id: 'run' as const,
      title: `${state.runTargetKm.toFixed(1)} km Run`,
      value: state.runKm,
      target: state.runTargetKm,
      unit: ' km',
      step: targets.runStepKm,
      stepLabel: `+${targets.runStepKm.toFixed(1)} km`,
      sensor: 'GPS + Cadence Sensor',
      reward: '+1 SPD, +1 VIT · +55 XP · +40 Stones',
      cleared: runCleared,
      hasCamera: false,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Quest Info Header */}
        <SystemFrame className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
                Daily Quest · Strength Training
              </span>
              <span
                className={`font-mono text-xs font-semibold uppercase tabular-nums ${
                  state.streakBroken
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-emerald-700 dark:text-success'
                }`}
              >
                {state.streakBroken ? 'Penalty warning' : `${state.streakDays}D Streak`}
              </span>
            </div>
            <h1 className="font-display text-[26px] sm:text-[32px] leading-tight font-bold text-light-on-surface dark:text-dark-on-surface uppercase text-balance">
              Preparation to Become Powerful
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Warning: Failing to complete the daily quest transfers you to the Penalty Zone for 4 hours.
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Reset Window
            </span>
            <span className="font-mono text-xl sm:text-2xl text-light-primary dark:text-dark-primary tabular-nums">
              {formatCountdown(state.resetSecondsRemaining)}
            </span>
          </div>
        </SystemFrame>

        {/* Shadow Companion & Penalty Restore */}
        <section className="lg:col-span-5 p-4 sm:p-5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <BitArtSprite
              category={equippedPet ? 'pet' : 'dungeon'}
              id={equippedPet ? equippedPet.id : 'Instant Dungeon'}
              size={56}
              label={equippedPet ? `Shadow Soldier ${equippedPet.name}` : 'Shadow Army slot'}
              className="rounded-sm border border-light-primary dark:border-dark-primary bg-dark-surface-container-lowest shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface uppercase truncate">
                  {equippedPet ? `Shadow: ${equippedPet.name}` : 'No Shadow Equipped'}
                </h2>
                {equippedPet && (
                  <span className="px-2 py-0.5 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-mono text-[11px] font-semibold uppercase shrink-0">
                    {equippedPet.shadowTier}
                  </span>
                )}
              </div>
              <p
                className={`font-mono text-xs uppercase ${
                  state.streakBroken
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-light-primary dark:text-dark-primary'
                }`}
              >
                {state.streakBroken
                  ? 'Penalty Zone warning · Restore available'
                  : equippedPet
                    ? `${state.streakDays}D streak · +${streakBonusPct}% shadow power`
                    : 'Extract shadows from bosses or Summon Gate'}
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Daily clears grow shadow power.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('skills')}
                  className="font-label text-xs text-light-primary dark:text-dark-primary uppercase underline shrink-0"
                >
                  Summon
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Same-Day Streak Restore
              </span>
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums uppercase">
                {state.restoresLeft} / {state.maxRestoresPerMonth} left this month
              </span>
            </div>
            <button
              type="button"
              disabled={!state.streakBroken && state.restoresLeft <= 0}
              onClick={onToggleStreakRestore}
              className={`min-h-[40px] px-3 py-2 rounded-sm font-label text-xs font-semibold uppercase shrink-0 transition-colors ${
                state.streakBroken
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : state.restoresLeft <= 0
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-50 cursor-not-allowed border border-light-outline-variant dark:border-dark-outline-variant'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              {state.streakBroken
                ? 'Restore Streak'
                : state.restoresLeft > 0
                  ? 'Test Penalty'
                  : '0 Left'}
            </button>
          </div>
        </section>
      </div>

      {/* Daily Completion Bonus Card */}
      <section className="p-4 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <Award className="w-5 h-5 text-light-tertiary dark:text-dark-tertiary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Daily Quest Completion Reward
            </span>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Status Recovery · +3 Ability Points · +150 Mana Stones · +2 Shards
            </span>
          </div>
        </div>
        <button
          type="button"
          disabled={!summary.physicalAllCleared || state.dailyRewardClaimed}
          onClick={onClaimDailyReward}
          className={`min-h-[40px] px-4 py-2 rounded-sm font-label text-xs font-semibold uppercase shrink-0 transition-colors ${
            state.dailyRewardClaimed
              ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-not-allowed'
              : summary.physicalAllCleared
                ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container hover:opacity-90'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-50 cursor-not-allowed'
          }`}
        >
          {state.dailyRewardClaimed
            ? 'Claimed Today'
            : summary.physicalAllCleared
              ? 'Claim Reward'
              : 'Complete All 4'}
        </button>
      </section>

      {/* Missions 2-Column Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Physical Missions (4 canon Solo Leveling daily tasks) */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
              Physical Training
            </h2>
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
              Stage {targets.stage} · {targets.label} · Scales with level
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {physicalItems.map((item) => {
              const pct = Math.round((item.value / item.target) * 100);
              const displayVal =
                item.id === 'run'
                  ? `${item.value.toFixed(1)} / ${item.target.toFixed(1)}${item.unit}`
                  : `${item.value} / ${item.target}`;
              return (
                <article
                  key={item.id}
                  className={`p-4 rounded-sm border flex flex-col gap-3 transition-opacity ${
                    item.cleared
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-outline-variant dark:border-dark-outline-variant opacity-75'
                      : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`font-title text-[15px] font-semibold ${
                        item.cleared
                          ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums">
                      {displayVal}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.hasCamera ? (
                        <Video className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                      ) : (
                        <Activity className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span className="font-mono text-xs uppercase">
                        {item.cleared ? `${item.sensor} · Verified` : item.sensor}
                      </span>
                    </div>
                    {item.hasCamera && (
                      <button
                        type="button"
                        onClick={() => setCameraOpen(true)}
                        className="font-label text-xs text-light-primary dark:text-dark-primary uppercase underline shrink-0"
                      >
                        Camera View
                      </button>
                    )}
                  </div>

                  <div className="w-full h-1.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className="h-full bg-system-cyan rounded-sm transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.reward}
                    </span>
                    <button
                      type="button"
                      disabled={item.cleared}
                      onClick={() => onIncrementPhysical(item.id, item.step)}
                      className={`min-h-[40px] px-4 py-2 rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                        item.cleared
                          ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant cursor-not-allowed'
                          : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary'
                      }`}
                    >
                      {item.cleared ? 'Completed' : item.stepLabel}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Intelligence Missions (User-created, zero placeholder clutter) */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
                Intelligence Missions
              </h2>
              <span className="font-mono text-xs text-light-secondary dark:text-dark-secondary uppercase">
                Personal study &amp; career tasks · INT
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              <ListPlus className="w-4 h-4" aria-hidden="true" />
              <span>{formOpen ? 'Close' : 'Add Quest'}</span>
            </button>
          </div>

          {/* Optional Daily Study Goal Card */}
          <article
            className={`p-4 rounded-sm border flex flex-col gap-3 ${
              state.studyMinutesTarget > 0 &&
              state.studyMinutesCompleted >= state.studyMinutesTarget
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-outline-variant dark:border-dark-outline-variant opacity-80'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-primary/60 dark:border-dark-primary/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen
                  className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0"
                  aria-hidden="true"
                />
                <h3 className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Daily Study Goal
                </h3>
              </div>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1 font-mono text-xs text-light-primary dark:text-dark-primary uppercase hover:underline shrink-0"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{state.studyMinutesTarget > 0 ? 'Adjust' : 'Set'}</span>
              </button>
            </div>

            {state.studyMinutesTarget > 0 ? (
              <>
                <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    +1 INT · +45 XP · +35 Stones
                  </span>
                  <span className="text-light-primary dark:text-dark-primary font-semibold">
                    {state.studyMinutesCompleted} / {state.studyMinutesTarget} min
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-light-secondary dark:bg-dark-secondary rounded-sm transition-all duration-200"
                    style={{ width: `${studyPct}%` }}
                  />
                </div>
                {state.studyMinutesCompleted >= state.studyMinutesTarget ? (
                  <span className="font-mono text-xs text-emerald-700 dark:text-success font-medium uppercase">
                    Completed today
                  </span>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onLogStudyMinutes(15)}
                      className="min-h-[40px] px-3 py-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors"
                    >
                      +15 min
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogStudyMinutes(30)}
                      className="min-h-[40px] px-3 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase hover:opacity-90 transition-opacity"
                    >
                      +30 min
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Optional daily study time is disabled. Configure a daily minute target in Settings anytime.
              </p>
            )}
          </article>

          {formOpen && (
            <form
              onSubmit={handleSubmit}
              className="p-4 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary flex flex-col gap-3"
            >
              <label
                htmlFor="mission-title-input"
                className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase"
              >
                New Mission Title
              </label>
              <input
                id="mission-title-input"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Read 2 chapters or finish project task"
                className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-sm focus:outline-none focus:border-system-cyan"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {(['Study', 'Career', 'Custom'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewCategory(cat)}
                      className={`px-3 py-1.5 rounded-sm font-mono text-xs uppercase transition-colors ${
                        newCategory === cat
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="min-h-[40px] px-3 py-2 font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase"
                  >
                    Save Quest
                  </button>
                </div>
              </div>
            </form>
          )}

          {state.intelMissions.length === 0 ? (
            <div className="p-6 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-start gap-2">
              <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No personal study or career quests added yet. Create your own missions to earn INT, XP, and Mana Stones locally.
              </p>
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="font-label text-xs text-light-primary dark:text-dark-primary uppercase underline"
              >
                Create first quest
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {state.intelMissions.map((mission) => (
                <article
                  key={mission.id}
                  className={`p-4 rounded-sm border flex flex-col gap-3 ${
                    mission.completed
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-outline-variant dark:border-dark-outline-variant opacity-75'
                      : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <h3
                        className={`font-title text-[15px] font-semibold ${
                          mission.completed
                            ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {mission.title}
                      </h3>
                      <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {mission.category}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveIntelMission(mission.id)}
                      aria-label={`Remove ${mission.title}`}
                      className="p-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      +{mission.rewardInt} INT · +{mission.rewardXp} XP · +25 Stones
                    </span>
                    {mission.completed ? (
                      <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                        Completed
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCompleteIntelMission(mission.id)}
                        className="min-h-[40px] px-4 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase hover:opacity-90 transition-opacity"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* CV Push-up Camera Overlay Modal */}
      {cameraOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-overlay-title"
          className="fixed inset-0 z-50 bg-dark-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2
                id="cv-overlay-title"
                className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase font-semibold"
              >
                CV Vision · Push-Up Detector
              </h2>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs uppercase"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="relative aspect-video w-full rounded-sm overflow-hidden border border-system-cyan bg-dark-surface-container-lowest">
              <SafeImage
                src={ASSETS.pushupFeed}
                alt="Push-up machine vision camera feed"
                fallbackLabel="CV Pose Feed"
                className="w-full h-full object-cover opacity-80"
              />
              <svg
                viewBox="0 0 320 180"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <line x1="88" y1="78" x2="148" y2="90" stroke="#0EA5E9" strokeWidth="2.5" />
                <line x1="148" y1="90" x2="215" y2="112" stroke="#0EA5E9" strokeWidth="2.5" />
                <line x1="148" y1="90" x2="132" y2="128" stroke="#4ADE80" strokeWidth="2.5" />
                <line x1="132" y1="128" x2="138" y2="152" stroke="#4ADE80" strokeWidth="2.5" />
                <circle cx="76" cy="72" r="7" fill="none" stroke="#0EA5E9" strokeWidth="2" />
                <circle cx="88" cy="78" r="4" fill="#0EA5E9" />
                <circle cx="148" cy="90" r="4" fill="#0EA5E9" />
                <circle cx="215" cy="112" r="4" fill="#0EA5E9" />
                <circle cx="132" cy="128" r="4" fill="#4ADE80" />
                <circle cx="138" cy="152" r="4" fill="#4ADE80" />
              </svg>
              <div className="absolute top-2 left-2 px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 font-mono text-xs text-success uppercase">
                Elbow 88° · Form optimal
              </div>
              <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 font-mono text-xs text-dark-primary tabular-nums uppercase">
                Reps: {state.pushups} / {state.pushupsTarget}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={pushupsCleared}
                onClick={() => onIncrementPhysical('pushups', 1)}
                className="min-h-[44px] px-4 py-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase disabled:opacity-40"
              >
                Detect +1
              </button>
              <button
                type="button"
                disabled={pushupsCleared}
                onClick={() => onIncrementPhysical('pushups', targets.repStep)}
                className="min-h-[44px] px-4 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase disabled:opacity-40"
              >
                Detect +{targets.repStep}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
