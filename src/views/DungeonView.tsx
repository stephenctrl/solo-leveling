import { ArrowLeft, Dices, DoorOpen, HelpCircle, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { BitArtSprite } from '../components/BitArtSprite';
import { SafeImage } from '../components/SafeImage';
import { ASSETS } from '../data/assets';
import { GATE_TYPE_META } from '../data/soloLevelingLore';
import type { GameState, RankTier } from '../types/game';
import {
  computeCombatPower,
  computeCritChance,
  computePetStreakBonusPct,
} from '../utils/gameMath';

interface DungeonViewProps {
  state: GameState;
  onAttackBoss: (mode: 'physical' | 'skill' | 'pet') => void;
  onEnterGate: (bossId: string) => void;
  onLeaveGate: () => void;
  onResetBoss: (bossId: string) => void;
  onScanNewGates: () => void;
  onSpawnRankGate: (rank: RankTier) => void;
  onExtractShadow: (bossId: string) => void;
}

const RANK_FILTERS: RankTier[] = [
  'E-RANK',
  'D-RANK',
  'C-RANK',
  'B-RANK',
  'A-RANK',
  'S-RANK',
];

const RANK_STYLES: Record<
  RankTier,
  {
    badge: string;
    border: string;
    stripe: string;
    text: string;
    softBg: string;
    button: string;
    dot: string;
  }
> = {
  'E-RANK': {
    badge: 'bg-slate-600 text-white border border-slate-400/70',
    border: 'border-slate-500/70 dark:border-slate-400/60',
    stripe: 'border-l-4 border-l-slate-500 dark:border-l-slate-400',
    text: 'text-slate-700 dark:text-slate-300',
    softBg: 'bg-slate-500/5 dark:bg-slate-400/5',
    button:
      'bg-slate-500/10 border-slate-500/60 text-slate-700 dark:text-slate-200 hover:bg-slate-600 hover:text-white dark:hover:bg-slate-500',
    dot: 'bg-slate-500',
  },
  'D-RANK': {
    badge: 'bg-emerald-600 text-white border border-emerald-400/80',
    border: 'border-emerald-500/75 dark:border-emerald-400/70',
    stripe: 'border-l-4 border-l-emerald-500 dark:border-l-emerald-400',
    text: 'text-emerald-700 dark:text-emerald-300',
    softBg: 'bg-emerald-500/5 dark:bg-emerald-400/5',
    button:
      'bg-emerald-500/10 border-emerald-500/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white',
    dot: 'bg-emerald-500',
  },
  'C-RANK': {
    badge: 'bg-sky-600 text-white border border-sky-400/80',
    border: 'border-sky-500/80 dark:border-sky-400/75',
    stripe: 'border-l-4 border-l-sky-500 dark:border-l-sky-400',
    text: 'text-sky-700 dark:text-sky-300',
    softBg: 'bg-sky-500/5 dark:bg-sky-400/5',
    button:
      'bg-sky-500/10 border-sky-500/70 text-sky-700 dark:text-sky-300 hover:bg-sky-600 hover:text-white',
    dot: 'bg-sky-500',
  },
  'B-RANK': {
    badge: 'bg-violet-600 text-white border border-violet-400/80',
    border: 'border-violet-500/80 dark:border-violet-400/75',
    stripe: 'border-l-4 border-l-violet-500 dark:border-l-violet-400',
    text: 'text-violet-700 dark:text-violet-300',
    softBg: 'bg-violet-500/5 dark:bg-violet-400/5',
    button:
      'bg-violet-500/10 border-violet-500/70 text-violet-700 dark:text-violet-300 hover:bg-violet-600 hover:text-white',
    dot: 'bg-violet-500',
  },
  'A-RANK': {
    badge: 'bg-amber-500 text-slate-950 border border-amber-300',
    border: 'border-amber-500/85 dark:border-amber-400/80',
    stripe: 'border-l-4 border-l-amber-500 dark:border-l-amber-400',
    text: 'text-amber-700 dark:text-amber-300',
    softBg: 'bg-amber-500/5 dark:bg-amber-400/10',
    button:
      'bg-amber-500/10 border-amber-500/80 text-amber-800 dark:text-amber-300 hover:bg-amber-500 hover:text-slate-950',
    dot: 'bg-amber-500',
  },
  'S-RANK': {
    badge: 'bg-red-600 text-white border border-red-400',
    border: 'border-red-500 dark:border-red-400',
    stripe: 'border-l-4 border-l-red-600 dark:border-l-red-500',
    text: 'text-red-700 dark:text-red-300',
    softBg: 'bg-red-500/5 dark:bg-red-500/10',
    button:
      'bg-red-500/10 border-red-500/80 text-red-700 dark:text-red-300 hover:bg-red-600 hover:text-white',
    dot: 'bg-red-600',
  },
};

export function DungeonView({
  state,
  onAttackBoss,
  onEnterGate,
  onLeaveGate,
  onResetBoss,
  onScanNewGates,
  onSpawnRankGate,
  onExtractShadow,
}: DungeonViewProps) {
  const cp = computeCombatPower(state.stats);
  const critPct = computeCritChance(state.stats.agi);
  const strSpdPwr = state.stats.str + state.stats.spd;
  const equippedPet = state.equippedPetId
    ? state.pets.find((p) => p.id === state.equippedPetId)
    : undefined;
  const streakBonusPct = computePetStreakBonusPct(
    equippedPet,
    state.streakDays,
    state.streakBroken
  );
  const ownedActiveSkill =
    state.skills.find((s) => s.id === 'mutilation' && s.owned) ??
    state.skills.find((s) => s.id === 'vital-strike' && s.owned) ??
    state.skills.find((s) => s.id === 'dagger-rush' && s.owned) ??
    state.skills.find((s) => s.id === 'sprint' && s.owned);

  const activeBoss = state.enteredGateId
    ? state.bosses.find((b) => b.id === state.enteredGateId) ?? null
    : null;

  const isInside = Boolean(activeBoss);
  const queueBosses = activeBoss
    ? state.bosses.filter((b) => b.id !== activeBoss.id)
    : state.bosses;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left/Main Column: Gate Lobby (monsters concealed) OR Inside Gate Combat */}
      {!isInside || !activeBoss ? (
        <section className="lg:col-span-7 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary overflow-hidden flex flex-col">
          <div className="relative h-44 sm:h-52 w-full">
            <SafeImage
              src={ASSETS.gachaGate}
              alt="Unidentified dimensional gate portal"
              fallbackLabel="Gate Lobby"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-lowest via-dark-surface-container-lowest/65 to-transparent" />
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 text-dark-primary font-mono text-xs font-semibold uppercase tabular-nums">
                {state.bosses.length} Unidentified Gates
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 text-dark-primary font-mono text-xs tabular-nums uppercase">
                {cp} CP · LV. {state.level}
              </span>
            </div>
            <div className="absolute bottom-3 left-4 right-4 flex flex-col gap-0.5">
              <span className="font-mono text-xs text-dark-primary/90 uppercase">
                Gate Lobby · Outside Perimeter
              </span>
              <h1 className="font-display text-2xl sm:text-[28px] font-bold text-dark-on-surface uppercase text-balance">
                Dimensional Gates
              </h1>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col gap-4">
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              The creatures inside each gate cannot be identified from outside. Choose a detected gate below and step inside to reveal its guardian and begin combat.
            </p>

            {/* Unidentified Gate Cards (NO monster name, HP, art, minions, or lore) */}
            <div className="flex flex-col gap-3">
              {state.bosses.map((gate) => {
                const locked =
                  state.level < gate.requiredLevel && cp < gate.requiredCp;
                const meta = GATE_TYPE_META[gate.gateType];
                const rankStyle = RANK_STYLES[gate.rank];
                return (
                  <article
                    key={gate.id}
                    className={`p-4 rounded-sm border flex flex-col gap-3 transition-colors ${rankStyle.border} ${rankStyle.stripe} ${rankStyle.softBg} ${
                      locked
                        ? 'opacity-85'
                        : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <BitArtSprite
                        category="dungeon"
                        id={gate.gateType}
                        size={56}
                        label={`${gate.rank} ${gate.gateType}`}
                        className={`rounded-sm border-2 ${rankStyle.border} bg-dark-surface-container-lowest shrink-0`}
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col min-w-0">
                            <h2 className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                              {gate.dungeonName}
                            </h2>
                            <span className={`font-mono text-xs font-medium uppercase ${rankStyle.text}`}>
                              {gate.gateType} · {gate.floor}
                            </span>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-sm font-display text-xs sm:text-sm font-bold tracking-wider uppercase inline-flex items-center gap-1.5 shrink-0 ${rankStyle.badge}`}
                          >
                            {locked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                            {gate.rank}
                          </span>
                        </div>

                        <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {meta.note}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                          <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Unknown guardian inside</span>
                        </span>
                        <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          Recommended: LV. {gate.requiredLevel} or {gate.requiredCp} CP
                          {gate.clearedCount > 0 ? ` · Cleared ×${gate.clearedCount}` : ''}
                        </span>
                      </div>

                      {locked ? (
                        <span className="px-3 py-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase shrink-0">
                          Locked
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEnterGate(gate.id)}
                          className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity shrink-0"
                        >
                          <DoorOpen className="w-4 h-4" aria-hidden="true" />
                          <span>Enter Gate</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Recent System Gate Log */}
            <div className="p-3 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5">
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase font-semibold">
                Scanner Log
              </span>
              <ul className="flex flex-col gap-1 max-h-32 overflow-y-auto">
                {state.combatLog.slice(0, 4).map((entry) => (
                  <li
                    key={entry.id}
                    className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {entry.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : (
        <section
          className={`lg:col-span-7 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border-2 ${RANK_STYLES[activeBoss.rank].border} overflow-hidden flex flex-col`}
        >
          {(() => {
            const hpPct = Math.round(
              (activeBoss.currentHp / Math.max(1, activeBoss.maxHp)) * 100
            );
            const defeated = activeBoss.currentHp <= 0;
            const canExtract =
              defeated &&
              Boolean(activeBoss.extractableShadowId) &&
              !activeBoss.extracted;
            const gateMeta = GATE_TYPE_META[activeBoss.gateType];
            const activeRankStyle = RANK_STYLES[activeBoss.rank];

            return (
              <>
                <div className="relative h-52 sm:h-64 w-full">
                  <SafeImage
                    src={activeBoss.image ?? ASSETS.gachaGate}
                    alt={activeBoss.name}
                    fallbackLabel={activeBoss.dungeonName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-lowest via-dark-surface-container-lowest/65 to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onLeaveGate}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-dark-surface-container-lowest/90 text-dark-primary border border-dark-primary/60 font-mono text-xs font-semibold uppercase hover:bg-dark-primary hover:text-dark-on-primary transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Leave Gate</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-3 py-1 rounded-sm font-display text-sm font-bold tracking-wider uppercase ${activeRankStyle.badge}`}
                      >
                        {activeBoss.rank}
                      </span>
                      <span className="hidden sm:inline-block px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 text-dark-primary font-mono text-xs tabular-nums uppercase">
                        {activeBoss.floor}
                      </span>
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                    <div className="flex items-end gap-3 min-w-0">
                      <BitArtSprite
                        category="monster"
                        id={activeBoss.monsterId}
                        size={64}
                        label={activeBoss.name}
                        className={`rounded-sm border-2 ${activeRankStyle.border} bg-dark-surface-container-lowest/90 shrink-0`}
                      />
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-mono text-xs text-dark-primary/90 uppercase truncate">
                          {activeBoss.dungeonName} · {activeBoss.title}
                        </span>
                        <h1 className="font-display text-xl sm:text-2xl font-bold text-dark-on-surface uppercase truncate">
                          {activeBoss.name}
                        </h1>
                      </div>
                    </div>
                    {activeBoss.clearedCount > 0 && (
                      <span className="font-mono text-xs text-success uppercase shrink-0 tabular-nums">
                        Cleared ×{activeBoss.clearedCount}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex flex-col gap-4">
                  {/* Boss lore & minions */}
                  <div className="flex flex-col gap-1">
                    <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeBoss.lore}
                    </p>
                    <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Minions: {activeBoss.minions.join(' · ')}
                    </p>
                    <p className="font-mono text-xs text-light-primary dark:text-dark-primary">
                      {activeBoss.gateType} — {gateMeta.note}
                    </p>
                  </div>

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

                  {/* Equipped Shadow Soldier */}
                  <div className="p-3 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BitArtSprite
                        category={equippedPet ? 'pet' : 'dungeon'}
                        id={equippedPet ? equippedPet.id : 'Instant Dungeon'}
                        size={44}
                        label={equippedPet ? `Shadow ${equippedPet.name}` : 'Empty shadow slot'}
                        className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-dark-surface-container-lowest shrink-0"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface uppercase truncate">
                          {equippedPet
                            ? `Shadow: ${equippedPet.name}`
                            : 'No Shadow Soldier Equipped'}
                        </span>
                        <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
                          {equippedPet
                            ? state.streakBroken
                              ? 'Penalty active · 0% streak bonus'
                              : `${state.streakDays}D streak · +${streakBonusPct}% DMG`
                            : 'Defeat shadow-grade bosses or summon in Skills'}
                        </span>
                      </div>
                    </div>
                    {equippedPet && (
                      <span className="px-2 py-1 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-mono text-[11px] font-semibold uppercase shrink-0">
                        {equippedPet.rank}
                      </span>
                    )}
                  </div>

                  {/* Combat / Extraction Actions */}
                  {defeated ? (
                    <div className="flex flex-col gap-2.5">
                      {canExtract && (
                        <button
                          type="button"
                          onClick={() => onExtractShadow(activeBoss.id)}
                          className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
                        >
                          <Sparkles className="w-4 h-4" aria-hidden="true" />
                          <span>Arise · Extract Shadow</span>
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => onResetBoss(activeBoss.id)}
                          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          <span>Rematch</span>
                        </button>
                        <button
                          type="button"
                          onClick={onScanNewGates}
                          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase"
                        >
                          <Dices className="w-4 h-4" aria-hidden="true" />
                          <span>New Gates</span>
                        </button>
                      </div>
                    </div>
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
                          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase tracking-wider hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors"
                        >
                          {ownedActiveSkill && (
                            <BitArtSprite
                              category="skill"
                              id={ownedActiveSkill.id}
                              size={20}
                              label={ownedActiveSkill.name}
                            />
                          )}
                          <span className="truncate">
                            {ownedActiveSkill ? ownedActiveSkill.name : 'Skill'} [INT]
                          </span>
                        </button>
                      </div>
                      {equippedPet && (
                        <button
                          type="button"
                          onClick={() => onAttackBoss('pet')}
                          className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-label text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
                        >
                          <BitArtSprite
                            category="pet"
                            id={equippedPet.id}
                            size={20}
                            label={equippedPet.name}
                          />
                          <span>
                            Shadow Assist ({equippedPet.name} +{streakBonusPct}%)
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Combat Log */}
                  <div className="p-3 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase font-semibold">
                        Combat Log
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        Drop: +{activeBoss.rewardStones} Stones · +{activeBoss.rewardXp} XP
                      </span>
                    </div>
                    <ul className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                      {state.combatLog.slice(0, 6).map((entry) => (
                        <li
                          key={entry.id}
                          className={`font-mono text-xs ${
                            entry.kind === 'victory'
                              ? 'text-emerald-700 dark:text-success font-medium'
                              : entry.kind === 'extract' || entry.kind === 'pet'
                                ? 'text-light-tertiary dark:text-dark-tertiary font-medium'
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
              </>
            );
          })()}
        </section>
      )}

      {/* Right Column: Random Gate Scanner & Unidentified Queue */}
      <section className="lg:col-span-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
              Gate Scanner
            </h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              Randomly generated locally
            </span>
          </div>
          <button
            type="button"
            onClick={onScanNewGates}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <Dices className="w-4 h-4" aria-hidden="true" />
            <span>Scan Gates</span>
          </button>
        </div>

        {/* Manual Rank Generator */}
        <div className="p-3 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
            Generate Random Gate by Rank
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {RANK_FILTERS.map((rank) => {
              const rankStyle = RANK_STYLES[rank];
              return (
                <button
                  key={rank}
                  type="button"
                  onClick={() => onSpawnRankGate(rank)}
                  className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-sm border font-mono text-[11px] font-semibold transition-colors ${rankStyle.button}`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${rankStyle.dot}`}
                    aria-hidden="true"
                  />
                  <span>{rank}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Other Detected Gates (only shown when inside a gate to avoid duplicating lobby list) */}
        {isInside && queueBosses.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              Other Detected Gates
            </span>
            {queueBosses.map((gate) => {
              const locked =
                state.level < gate.requiredLevel && cp < gate.requiredCp;
              const rankStyle = RANK_STYLES[gate.rank];
              return (
                <article
                  key={gate.id}
                  className={`p-3.5 rounded-sm border flex items-center gap-3 ${rankStyle.border} ${rankStyle.stripe} ${rankStyle.softBg} ${
                    locked ? 'opacity-80' : ''
                  }`}
                >
                  <BitArtSprite
                    category="dungeon"
                    id={gate.gateType}
                    size={44}
                    label={`${gate.rank} ${gate.gateType}`}
                    className={`rounded-sm border-2 ${rankStyle.border} bg-dark-surface-container-lowest shrink-0`}
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {gate.dungeonName}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-sm font-display text-[11px] font-bold tracking-wider uppercase inline-flex items-center gap-1 shrink-0 ${rankStyle.badge}`}
                      >
                        {locked && <Lock className="w-3 h-3" aria-hidden="true" />}
                        {gate.rank}
                      </span>
                    </div>
                    <span className={`font-mono text-[11px] font-medium uppercase truncate ${rankStyle.text}`}>
                      {gate.gateType} · Unknown guardian
                    </span>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {locked
                          ? `Req LV. ${gate.requiredLevel} or ${gate.requiredCp} CP`
                          : gate.floor}
                      </span>
                      {!locked && (
                        <button
                          type="button"
                          onClick={() => onEnterGate(gate.id)}
                          className="min-h-[34px] px-3 py-1 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-[11px] font-semibold uppercase hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors shrink-0"
                        >
                          Enter
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Gate Type Reference Legend with Bit Art */}
        <div className="p-3.5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5">
          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
            Gate Classifications
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                'Standard Gate',
                'Instant Dungeon',
                'Red Gate',
                'Double Dungeon',
              ] as const
            ).map((type) => (
              <div key={type} className="flex items-center gap-2 min-w-0">
                <BitArtSprite
                  category="dungeon"
                  id={type}
                  size={28}
                  label={type}
                  className="rounded-sm bg-dark-surface-container-lowest shrink-0"
                />
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {type.replace(' Gate', '').replace(' Dungeon', '')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
