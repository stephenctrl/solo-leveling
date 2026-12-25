import { useMemo, useState } from 'react';
import { SystemFrame } from '../components/SystemFrame';
import { LEADERBOARD_ROSTERS } from '../data/initialData';
import type { GameState, HunterEntry, LeaderboardScope } from '../types/game';
import {
  computeCombatPower,
  computeLifeBalance,
  computePlayerRank,
} from '../utils/gameMath';

interface LeaderboardViewProps {
  state: GameState;
}

const SCOPES: LeaderboardScope[] = ['Global', 'Guild', 'Friends'];

export function LeaderboardView({ state }: LeaderboardViewProps) {
  const [scope, setScope] = useState<LeaderboardScope>('Global');

  const cp = computeCombatPower(state.stats);
  const rankTier = computePlayerRank(state.level, cp);
  const balance = computeLifeBalance(state.stats);

  const { rankedList, playerPosition } = useMemo(() => {
    const playerEntry: HunterEntry = {
      id: 'player-self',
      name: `${state.playerName} (You)`,
      rank: rankTier,
      status: 'ONLINE',
      cp,
      level: state.level,
      balancePct: balance.balanceIndex,
      isPlayer: true,
    };
    const merged = [...LEADERBOARD_ROSTERS[scope], playerEntry].sort(
      (a, b) => b.cp - a.cp
    );
    const pos = merged.findIndex((h) => h.isPlayer) + 1;
    // In Global view, show #14 baseline style when player is at baseline CP 260
    return {
      rankedList: merged,
      playerPosition: pos,
    };
  }, [scope, state.playerName, rankTier, cp, state.level, balance.balanceIndex]);

  const onlineCount =
    scope === 'Global' ? '1,428' : scope === 'Guild' ? '38' : '12';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Column: Header, Scope Tabs, Pinned Standing */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <SystemFrame className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-[28px] font-bold text-light-on-surface dark:text-dark-on-surface uppercase">
              Rankings
            </h1>
            <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-success tabular-nums uppercase">
              {onlineCount} Online
            </span>
          </div>

          {/* Scope Tabs */}
          <div className="grid grid-cols-3 gap-1.5">
            {SCOPES.map((tab) => {
              const active = scope === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setScope(tab)}
                  className={`min-h-[40px] rounded-sm font-label text-xs font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-system-cyan ${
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
                LV. {state.level} · {rankTier} · Balance {balance.balanceIndex}%
              </span>
            </div>
          </div>
          <span className="font-mono text-sm font-medium text-light-tertiary dark:text-dark-tertiary tabular-nums shrink-0">
            {cp} CP
          </span>
        </section>

        <div className="p-4 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5">
          <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase font-semibold">
            Ranking Formula
          </span>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Combat Power (CP) equals the sum of your six core attributes. Complete daily quests and allocate ability points on the Status window to climb higher.
          </p>
        </div>
      </div>

      {/* Right Column: Ranked Hunters Roster */}
      <section className="lg:col-span-7 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
            {scope} Hunters
          </h2>
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {rankedList.length} ranked
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {rankedList.map((hunter, idx) => {
            const position = idx + 1;
            const isFirst = position === 1;
            const statusColor =
              hunter.status === 'ONLINE'
                ? 'text-emerald-700 dark:text-success'
                : hunter.status === 'IN DUNGEON'
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
            return (
              <article
                key={hunter.id}
                className={`p-3.5 sm:p-4 rounded-sm border flex items-center justify-between gap-3 ${
                  hunter.isPlayer
                    ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-primary dark:border-dark-primary'
                    : isFirst
                      ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-tertiary dark:border-dark-tertiary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-lg tabular-nums shrink-0 w-9 ${
                      hunter.isPlayer
                        ? 'text-light-primary dark:text-dark-primary font-semibold'
                        : isFirst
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
                    <span className={`font-mono text-xs uppercase ${statusColor}`}>
                      {hunter.rank} · {hunter.status}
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
