import {
  Activity,
  CheckCircle2,
  ListPlus,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { SystemFrame } from '../components/SystemFrame';
import { ASSETS } from '../data/initialData';
import type { GameState, IntelMission, NavTab } from '../types/game';
import { computePetStreakBonusPct, formatCountdown } from '../utils/gameMath';

interface QuestsViewProps {
  state: GameState;
  onIncrementPushups: (step: number) => void;
  onIncrementRun: () => void;
  onAddIntelMission: (title: string, category: IntelMission['category']) => void;
  onCompleteIntelMission: (id: string) => void;
  onRemoveIntelMission: (id: string) => void;
  onToggleStreakRestore: () => void;
  onNavigate: (tab: NavTab) => void;
}

export function QuestsView({
  state,
  onIncrementPushups,
  onIncrementRun,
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

  const equippedPet = state.pets.find((p) => p.id === state.equippedPetId);
  const streakBonusPct = computePetStreakBonusPct(
    equippedPet,
    state.streakDays,
    state.streakBroken
  );

  const pushupsCleared = state.pushups >= state.pushupsTarget;
  const runCleared = state.runKm >= state.runTargetKm;
  const pushupPct = Math.round((state.pushups / state.pushupsTarget) * 100);
  const runPct = Math.round((state.runKm / state.runTargetKm) * 100);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddIntelMission(newTitle, newCategory);
    setNewTitle('');
    setFormOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Quest Info Header */}
        <SystemFrame className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
                Quest Info
              </span>
              <span
                className={`font-mono text-xs font-semibold uppercase tabular-nums ${
                  state.streakBroken
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-emerald-700 dark:text-success'
                }`}
              >
                {state.streakBroken ? 'Streak paused' : `Streak +${streakBonusPct}%`}
              </span>
            </div>
            <h1 className="font-display text-[26px] sm:text-[32px] leading-tight font-bold text-light-on-surface dark:text-dark-on-surface uppercase text-balance">
              Preparation to Become Powerful
            </h1>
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

        {/* Daily Streak Shadow Companion */}
        <section className="lg:col-span-5 p-4 sm:p-5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <SafeImage
              src={equippedPet?.image ?? ASSETS.beru}
              alt={`Shadow Pet ${equippedPet?.name ?? 'Beru'}`}
              fallbackLabel={equippedPet?.name ?? 'Beru'}
              className="w-16 h-16 rounded-sm object-cover border border-light-primary dark:border-dark-primary shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface uppercase truncate">
                  Shadow Pet: {equippedPet?.name ?? 'Beru'}
                </h2>
                <span className="px-2 py-0.5 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-mono text-[11px] font-semibold uppercase shrink-0">
                  {equippedPet?.rank ?? 'S-RANK'}
                </span>
              </div>
              <p
                className={`font-mono text-xs uppercase ${
                  state.streakBroken
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-light-primary dark:text-dark-primary'
                }`}
              >
                {state.streakBroken
                  ? 'Streak broken today · Restore available'
                  : `${state.streakDays}D streak · +${streakBonusPct}% summon power`}
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Clears feed shadow growth.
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
              className={`min-h-[40px] px-3 py-2 rounded-sm font-label text-xs font-semibold uppercase shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan ${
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
                  ? 'Test Break'
                  : '0 Left'}
            </button>
          </div>
        </section>
      </div>

      {/* Missions 2-Column Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Physical Missions */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
              Physical Missions
            </h2>
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
              Sensor &amp; vision tracked · STR, SPD, AGI, VIT
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {/* Push-ups */}
            <article
              className={`p-4 rounded-sm border flex flex-col gap-3 transition-opacity ${
                pushupsCleared
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-outline-variant dark:border-dark-outline-variant opacity-75'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={`font-title text-[15px] font-semibold ${
                    pushupsCleared
                      ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {state.pushupsTarget} Push-ups
                </h3>
                <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums">
                  {state.pushups} / {state.pushupsTarget}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
                  <Video className="w-4 h-4" aria-hidden="true" />
                  <span className="font-mono text-xs uppercase">
                    {pushupsCleared ? 'CV Vision · Verified' : 'CV Vision Detector · Ready'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="font-label text-xs text-light-primary dark:text-dark-primary uppercase underline shrink-0"
                >
                  Camera View
                </button>
              </div>
              <div className="w-full h-1.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-system-cyan rounded-sm transition-all duration-200"
                  style={{ width: `${pushupPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  +1 STR · +40 XP · +30 Stones
                </span>
                <button
                  type="button"
                  disabled={pushupsCleared}
                  onClick={() => onIncrementPushups(10)}
                  className={`min-h-[40px] px-4 py-2 rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                    pushupsCleared
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant cursor-not-allowed'
                      : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary'
                  }`}
                >
                  {pushupsCleared ? 'Completed' : 'Log +10 Reps'}
                </button>
              </div>
            </article>

            {/* Squats (Cleared) */}
            <article className="p-4 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant opacity-75 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-title text-[15px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant line-through">
                  100 Squats
                </h3>
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  100 / 100
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Pose Vision · Verified
                </span>
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  +1 STR · +40 XP
                </span>
              </div>
            </article>

            {/* Tempo Run */}
            <article
              className={`p-4 rounded-sm border flex flex-col gap-3 transition-opacity ${
                runCleared
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-outline-variant dark:border-dark-outline-variant opacity-75'
                  : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={`font-title text-[15px] font-semibold ${
                    runCleared
                      ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  5.0 km Tempo Run
                </h3>
                <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums">
                  {state.runKm.toFixed(1)} / {state.runTargetKm.toFixed(1)} km
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <Activity className="w-4 h-4" aria-hidden="true" />
                <span className="font-mono text-xs uppercase">
                  {runCleared ? 'GPS + Cadence · Verified' : 'GPS + Cadence Sensor · Ready'}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-system-cyan rounded-sm transition-all duration-200"
                  style={{ width: `${runPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  +1 SPD, +1 VIT · +60 XP
                </span>
                <button
                  type="button"
                  disabled={runCleared}
                  onClick={onIncrementRun}
                  className={`min-h-[40px] px-4 py-2 rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                    runCleared
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant cursor-not-allowed'
                      : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary'
                  }`}
                >
                  {runCleared ? 'Completed' : 'Log +1 km'}
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* Intelligence Missions */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
                Intelligence Missions
              </h2>
              <span className="font-mono text-xs text-light-secondary dark:text-dark-secondary uppercase">
                School &amp; career · INT
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan"
            >
              <ListPlus className="w-4 h-4" aria-hidden="true" />
              <span>{formOpen ? 'Close' : 'Add Quest'}</span>
            </button>
          </div>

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
                placeholder="e.g., Complete Linear Algebra Problem Set"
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
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        mission.completed
                          ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-primary dark:text-dark-primary'
                      }`}
                    >
                      {mission.completedSteps} / {mission.totalSteps}
                    </span>
                    {mission.category === 'Custom' && (
                      <button
                        type="button"
                        onClick={() => onRemoveIntelMission(mission.id)}
                        aria-label={`Remove ${mission.title}`}
                        className="p-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    +{mission.rewardInt} INT · +{mission.rewardXp} XP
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
                onClick={() => onIncrementPushups(1)}
                className="min-h-[44px] px-4 py-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase disabled:opacity-40"
              >
                Detect +1
              </button>
              <button
                type="button"
                disabled={pushupsCleared}
                onClick={() => onIncrementPushups(10)}
                className="min-h-[44px] px-4 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase disabled:opacity-40"
              >
                Detect +10
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
