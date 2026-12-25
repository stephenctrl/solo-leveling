import { Lock, RotateCcw } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { ASSETS } from '../data/initialData';
import type { GameState } from '../types/game';
import {
  computeCombatPower,
  computeCritChance,
  computePetStreakBonusPct,
} from '../utils/gameMath';

interface DungeonViewProps {
  state: GameState;
  onAttackBoss: (mode: 'physical' | 'skill' | 'pet') => void;
  onSelectBoss: (bossId: string) => void;
  onResetBoss: (bossId: string) => void;
}

export function DungeonView({
  state,
  onAttackBoss,
  onSelectBoss,
  onResetBoss,
}: DungeonViewProps) {
  const activeBoss =
    state.bosses.find((b) => b.id === state.activeBossId) ?? state.bosses[0];
  const hpPct = Math.round(
    (activeBoss.currentHp / Math.max(1, activeBoss.maxHp)) * 100
  );
  const defeated = activeBoss.currentHp <= 0;

  const cp = computeCombatPower(state.stats);
  const critPct = computeCritChance(state.stats.agi);
  const strSpdPwr = state.stats.str + state.stats.spd;
  const equippedPet = state.pets.find((p) => p.id === state.equippedPetId);
  const streakBonusPct = computePetStreakBonusPct(
    equippedPet,
    state.streakDays,
    state.streakBroken
  );

  const otherBosses = state.bosses.filter((b) => b.id !== activeBoss.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left/Main Column: Active Boss Encounter */}
      <section className="lg:col-span-7 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary overflow-hidden flex flex-col">
        <div className="relative h-48 sm:h-64 w-full">
          <SafeImage
            src={activeBoss.image}
            alt={activeBoss.name}
            fallbackLabel={activeBoss.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-lowest via-dark-surface-container-lowest/55 to-transparent" />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-sm bg-dark-error-container text-dark-on-error-container font-mono text-xs font-semibold uppercase">
              {activeBoss.rank} Gate
            </span>
            <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 text-dark-primary font-mono text-xs tabular-nums uppercase">
              {activeBoss.floor}
            </span>
          </div>
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-dark-on-surface uppercase text-balance">
              {activeBoss.name}
            </h1>
            {activeBoss.clearedCount > 0 && (
              <span className="font-mono text-xs text-success uppercase shrink-0 tabular-nums">
                Cleared ×{activeBoss.clearedCount}
              </span>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-4">
          {/* Boss HP Bar */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-light-error dark:text-dark-error font-semibold uppercase">
                Boss HP
              </span>
              <span className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {activeBoss.currentHp.toLocaleString()} /{' '}
                {activeBoss.maxHp.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
              <div
                className="h-full bg-light-error dark:bg-dark-error rounded-sm transition-all duration-200"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {/* Player Combat Stat Multipliers */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="p-2.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container flex flex-col items-center gap-0.5">
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                STR+SPD
              </span>
              <span className="font-mono text-sm font-medium text-light-primary dark:text-dark-primary tabular-nums">
                {strSpdPwr} PWR
              </span>
            </div>
            <div className="p-2.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container flex flex-col items-center gap-0.5">
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                INT Skill
              </span>
              <span className="font-mono text-sm font-medium text-light-tertiary dark:text-dark-tertiary tabular-nums">
                {state.stats.int} MAG
              </span>
            </div>
            <div className="p-2.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container flex flex-col items-center gap-0.5">
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                AGI Crit
              </span>
              <span className="font-mono text-sm font-medium text-emerald-700 dark:text-success tabular-nums">
                {critPct}%
              </span>
            </div>
          </div>

          {/* Equipped Shadow Companion */}
          <div className="p-3 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-primary dark:border-dark-primary flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src={equippedPet?.image ?? ASSETS.beru}
                alt={`Shadow Pet ${equippedPet?.name ?? 'Beru'}`}
                fallbackLabel={equippedPet?.name ?? 'Beru'}
                className="w-11 h-11 rounded-sm object-cover border border-light-primary dark:border-dark-primary shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface uppercase truncate">
                  Shadow Pet: {equippedPet?.name ?? 'Beru'}
                </span>
                <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
                  {state.streakBroken
                    ? 'Streak broken · 0% DMG bonus'
                    : `${state.streakDays}D streak · +${streakBonusPct}% DMG`}
                </span>
              </div>
            </div>
            <span className="px-2 py-1 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-mono text-[11px] font-semibold uppercase shrink-0">
              {equippedPet?.rank ?? 'S-RANK'}
            </span>
          </div>

          {/* Combat Actions */}
          {defeated ? (
            <button
              type="button"
              onClick={() => onResetBoss(activeBoss.id)}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Re-Enter Gate</span>
            </button>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onAttackBoss('physical')}
                  className="min-h-[44px] px-4 py-2.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
                >
                  Strike [STR]
                </button>
                <button
                  type="button"
                  onClick={() => onAttackBoss('skill')}
                  className="min-h-[44px] px-4 py-2.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase tracking-wider hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors"
                >
                  Mutilate [INT]
                </button>
              </div>
              <button
                type="button"
                onClick={() => onAttackBoss('pet')}
                className="min-h-[44px] w-full px-4 py-2.5 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                Shadow Strike ({equippedPet?.name ?? 'Beru'} +{streakBonusPct}%)
              </button>
            </div>
          )}

          {/* Combat Log */}
          <div className="p-3 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase font-semibold">
                Combat Log
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Reward: +{activeBoss.rewardStones} Stones · +{activeBoss.rewardXp} XP
              </span>
            </div>
            <ul className="flex flex-col gap-1 max-h-36 overflow-y-auto">
              {state.combatLog.slice(0, 5).map((entry) => (
                <li
                  key={entry.id}
                  className={`font-mono text-xs ${
                    entry.kind === 'victory'
                      ? 'text-emerald-700 dark:text-success font-medium'
                      : entry.kind === 'pet'
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : entry.kind === 'skill'
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {entry.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Right Column: Available Gates Queue */}
      <section className="lg:col-span-5 flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
            Available Gates
          </h2>
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
            Clear gates for mana stones, shards &amp; XP
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {otherBosses.map((boss) => {
            const locked =
              state.level < boss.requiredLevel || cp < boss.requiredCp;
            return (
              <article
                key={boss.id}
                className={`p-4 rounded-sm border flex flex-col gap-3 ${
                  locked
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant opacity-75'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {boss.name}
                    </h3>
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {boss.floor} · {boss.maxHp.toLocaleString()} HP
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold uppercase inline-flex items-center gap-1 shrink-0 ${
                      locked
                        ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-high dark:bg-dark-surface-container-high'
                        : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    }`}
                  >
                    {locked && <Lock className="w-3 h-3" aria-hidden="true" />}
                    {boss.rank}
                  </span>
                </div>

                {locked ? (
                  <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Requires Level {boss.requiredLevel} &amp; {boss.requiredCp} CP (current: LV. {state.level} · {cp} CP)
                  </p>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      Req {boss.requiredCp} CP · +{boss.rewardStones} Stones
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectBoss(boss.id)}
                      className="min-h-[40px] px-4 py-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors"
                    >
                      Enter
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
