import { ChevronRight, Plus, RotateCcw } from 'lucide-react';
import { StatRadarChart } from '../components/StatRadarChart';
import { SystemFrame } from '../components/SystemFrame';
import { STAT_META } from '../data/initialData';
import type { GameState, NavTab, StatKey } from '../types/game';
import {
  computeCombatPower,
  computeLifeBalance,
  computePetStreakBonusPct,
  computePlayerRank,
  computeQuestSummary,
  formatCountdown,
} from '../utils/gameMath';

interface StatusViewProps {
  state: GameState;
  onAllocateStat: (key: StatKey) => void;
  onNavigate: (tab: NavTab) => void;
  onResetProgress: () => void;
}

export function StatusView({
  state,
  onAllocateStat,
  onNavigate,
  onResetProgress,
}: StatusViewProps) {
  const hpPct = Math.round((state.hp / Math.max(1, state.maxHp)) * 100);
  const mpPct = Math.round((state.mp / Math.max(1, state.maxMp)) * 100);
  const xpPct = Math.round((state.xp / Math.max(1, state.xpToNext)) * 100);
  const balance = computeLifeBalance(state.stats);
  const cp = computeCombatPower(state.stats);
  const rank = computePlayerRank(state.level, cp);
  const questSummary = computeQuestSummary(state);
  const equippedPet = state.pets.find((p) => p.id === state.equippedPetId);
  const streakBonusPct = computePetStreakBonusPct(
    equippedPet,
    state.streakDays,
    state.streakBroken
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Column: Identity Frame, Life Balance, Daily Quest Bridge */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <SystemFrame className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
                System Window · {rank}
              </span>
              <h1 className="font-display text-[28px] sm:text-[32px] leading-tight font-bold text-light-on-surface dark:text-dark-on-surface uppercase text-balance">
                Status
              </h1>
            </div>
            <div className="flex flex-col items-end gap-0.5 shrink-0">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Level
              </span>
              <span className="font-display text-[32px] leading-none font-bold text-light-tertiary dark:text-dark-tertiary tabular-nums">
                {state.level}
              </span>
            </div>
          </div>

          {/* Player Identity Grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Player
              </span>
              <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {state.playerName}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Job
              </span>
              <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {state.job}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Title
              </span>
              <span className="font-body text-sm text-light-primary dark:text-dark-primary font-medium">
                {state.title}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Fatigue
              </span>
              <span className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {state.fatigue}% · {state.fatigue < 35 ? 'Low' : state.fatigue < 70 ? 'Moderate' : 'High'}
              </span>
            </div>
          </div>

          {/* Vitals */}
          <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
                  HP · Physical Recovery
                </span>
                <span className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {state.hp.toLocaleString()} / {state.maxHp.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-success rounded-sm transition-all duration-200"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
                  MP · Mental Focus
                </span>
                <span className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {state.mp.toLocaleString()} / {state.maxMp.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-system-cyan rounded-sm transition-all duration-200"
                  style={{ width: `${mpPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-light-tertiary dark:text-dark-tertiary uppercase">
                  EXP · Next Level
                </span>
                <span className="font-mono text-xs text-light-tertiary dark:text-dark-tertiary tabular-nums">
                  {state.xp.toLocaleString()} / {state.xpToNext.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-light-tertiary dark:bg-dark-tertiary rounded-sm transition-all duration-200"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span>Combat Power: {cp} CP</span>
            <span>{state.manaStones.toLocaleString()} Stones</span>
          </div>
        </SystemFrame>

        {/* Life Balance Index */}
        <section className="p-4 sm:p-5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
              Life Balance Index
            </h2>
            <span
              className={`font-mono text-xs font-semibold uppercase tabular-nums ${
                balance.balanceIndex >= 88
                  ? 'text-emerald-700 dark:text-success'
                  : 'text-light-tertiary dark:text-dark-tertiary'
              }`}
            >
              {balance.balanceIndex}% {balance.label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Physical
              </span>
              <span className="font-mono text-xl text-light-primary dark:text-dark-primary tabular-nums">
                {balance.physicalPct}%
              </span>
            </div>
            <div className="p-3 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Career &amp; Study
              </span>
              <span className="font-mono text-xl text-light-secondary dark:text-dark-secondary tabular-nums">
                {balance.mentalPct}%
              </span>
            </div>
          </div>
        </section>

        {/* Active Daily Quest Bridge */}
        <button
          type="button"
          onClick={() => onNavigate('quests')}
          className="text-left p-4 sm:p-5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <h3 className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
              Daily Quest: Preparation
            </h3>
            <ChevronRight
              className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0"
              aria-hidden="true"
            />
          </div>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {questSummary.cleared} of {questSummary.total} physical &amp; intelligence missions cleared ·{' '}
            <span className="font-mono tabular-nums">
              {formatCountdown(state.resetSecondsRemaining)}
            </span>{' '}
            left
          </p>
          <p className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
            {state.streakBroken
              ? 'Streak broken · Restore available in Quests'
              : `${state.streakDays}D streak active · Shadow Pet ${equippedPet?.name ?? 'None'} (+${streakBonusPct}% Power)`}
          </p>
        </button>

        {/* Quiet Data Reset */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset progress</span>
          </button>
        </div>
      </div>

      {/* Right Column: Attributes Radar & Allocation Grid */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
            Attributes
          </h2>
          <span
            className={`px-2.5 py-1 rounded-sm font-mono text-xs font-semibold tabular-nums uppercase ${
              state.availablePoints > 0
                ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {state.availablePoints} Ability Pts
          </span>
        </div>

        <StatRadarChart stats={state.stats} theme={state.theme} />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-stretch">
          {STAT_META.map((meta) => {
            const value = state.stats[meta.key];
            const isHighlighted = meta.key === 'int';
            const disabled = state.availablePoints <= 0;
            return (
              <article
                key={meta.key}
                className={`h-full p-4 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border flex flex-col justify-between gap-4 ${
                  isHighlighted
                    ? 'border-light-primary dark:border-dark-primary'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <h3 className="font-title text-[15px] font-semibold text-light-primary dark:text-dark-primary uppercase">
                      {meta.code}
                    </h3>
                    <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {meta.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onAllocateStat(meta.key)}
                    aria-label={`Allocate point to ${meta.label}`}
                    className={`min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan ${
                      disabled
                        ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-40 cursor-not-allowed'
                        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary'
                    }`}
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {value}
                  </span>
                  <span
                    className={`font-mono text-[11px] uppercase ${
                      isHighlighted
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {meta.domain}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
