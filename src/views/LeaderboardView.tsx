import { useMemo, useState } from 'react';
import { SystemFrame } from '../components/SystemFrame';
import { REGISTRY_SCOPES } from '../data/initialData';
import { CANON_HUNTER_REGISTRY } from '../data/soloLevelingLore';
import type { GameState, RegistryHunter, RegistryScope } from '../types/game';
import { computeCombatPower, computePlayerRank } from '../utils/gameMath';

interface LeaderboardViewProps {
  state: GameState;
}

export function LeaderboardView({ state }: LeaderboardViewProps) {
  const [scope, setScope] = useState<RegistryScope>('Korea');

  const cp = computeCombatPower(state.stats);
  const rankTier = computePlayerRank(state.level, cp);

  const { rankedList, playerPosition } = useMemo(() => {
    const playerEntry: RegistryHunter = {
      id: 'player-self',
      name: `${state.playerName} (You)`,
      rank: rankTier,
      nation: 'Local Device',
      guild: 'Independent',
      role: state.job === 'None' ? 'Awakened Player' : state.job,
      cp,
      level: state.level,
      isPlayer: true,
    };
    const merged = [...CANON_HUNTER_REGISTRY[scope], playerEntry].sort(
      (a, b) => b.cp - a.cp
    );
    const pos = merged.findIndex((h) => h.isPlayer) + 1;
    return {
      rankedList: merged,
      playerPosition: pos,
    };
  }, [scope, state.playerName, rankTier, state.job, cp, state.level]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Column: Hunter Association Registry */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <SystemFrame className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-[26px] sm:text-[28px] font-bold text-light-on-surface dark:text-dark-on-surface uppercase">
              Hunter Registry
            </h1>
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
              Local Benchmark
            </span>
          </div>

          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Compare your local Combat Power against canon hunters from the Solo Leveling Association records. All personal progress stays strictly on this device.
          </p>

          <div className="grid grid-cols-3 gap-1.5">
            {REGISTRY_SCOPES.map((tab) => {
              const active = scope === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setScope(tab)}
                  className={`min-h-[40px] rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </SystemFrame>

        {/* Pinned Player Standing */}
        <section className="p-4 sm:p-5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-primary dark:border-dark-primary flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-2xl font-medium text-light-primary dark:text-dark-primary tabular-nums shrink-0">
              #{String(playerPosition).padStart(2, '0')}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                {state.playerName} (You)
              </span>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                LV. {state.level} · {rankTier} · {state.dungeonsClearedTotal} gates cleared
              </span>
            </div>
          </div>
          <span className="font-mono text-sm font-medium text-light-tertiary dark:text-dark-tertiary tabular-nums shrink-0">
            {cp} CP
          </span>
        </section>
      </div>

      {/* Right Column: Canon Hunters Benchmark Roster */}
      <section className="lg:col-span-7 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
            {scope} Association Records
          </h2>
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {rankedList.length} hunters
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {rankedList.map((hunter, idx) => {
            const position = idx + 1;
            const isTop = position === 1;
            const rankColor =
              hunter.rank === 'NATIONAL'
                ? 'text-light-tertiary dark:text-dark-tertiary'
                : hunter.rank === 'S-RANK'
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
            return (
              <article
                key={hunter.id}
                className={`p-3.5 sm:p-4 rounded-sm border flex items-center justify-between gap-3 ${
                  hunter.isPlayer
                    ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-primary dark:border-dark-primary'
                    : isTop
                      ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-tertiary dark:border-dark-tertiary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-lg tabular-nums shrink-0 w-9 ${
                      hunter.isPlayer
                        ? 'text-light-primary dark:text-dark-primary font-semibold'
                        : isTop
                          ? 'text-light-tertiary dark:text-dark-tertiary font-semibold'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    #{String(position).padStart(2, '0')}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {hunter.name}
                    </span>
                    <span className={`font-mono text-xs truncate ${rankColor}`}>
                      {hunter.rank} · {hunter.guild} · {hunter.role}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0 tabular-nums">
                  <span className="font-mono text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                    {hunter.cp} CP
                  </span>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    LV. {hunter.level}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
