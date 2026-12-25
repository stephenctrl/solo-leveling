import { Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { ASSETS } from '../data/initialData';
import type { GameState } from '../types/game';
import {
  computePetStreakBonusPct,
  getSkillUpgradeCost,
} from '../utils/gameMath';

interface SkillsGachaViewProps {
  state: GameState;
  onPullGacha: (pool: 'skills' | 'pets', count: 1 | 5) => void;
  onUpgradeSkill: (skillId: string, cost: number) => void;
  onUpgradePet: (petId: string, cost: number) => void;
  onEquipPet: (petId: string) => void;
}

export function SkillsGachaView({
  state,
  onPullGacha,
  onUpgradeSkill,
  onUpgradePet,
  onEquipPet,
}: SkillsGachaViewProps) {
  const [activePool, setActivePool] = useState<'skills' | 'pets'>('skills');

  const canAfford1 = state.manaStones >= 100;
  const canAfford5 = state.manaStones >= 450;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Row: Summon Gate Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary overflow-hidden items-stretch">
        <div className="relative h-44 lg:h-auto lg:min-h-[220px] lg:col-span-6 w-full">
          <SafeImage
            src={ASSETS.gachaGate}
            alt="Glowing cyan and gold holographic skill summon portal"
            fallbackLabel="Summon Gate"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-lowest via-dark-surface-container-lowest/45 to-transparent" />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-lowest/90 text-dark-primary font-mono text-xs tabular-nums uppercase">
              Stones: {state.manaStones.toLocaleString()}
            </span>
            <span className="px-2.5 py-1 rounded-sm bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-mono text-xs font-semibold tabular-nums uppercase">
              Shards: {state.shards}
            </span>
          </div>
          <div className="absolute bottom-3 left-4 right-4">
            <h1 className="font-display text-2xl sm:text-[28px] font-bold text-dark-on-surface uppercase">
              Summon Gate
            </h1>
          </div>
        </div>

        <div className="lg:col-span-6 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            {/* Pool Selector */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setActivePool('skills')}
                className={`min-h-[40px] rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                  activePool === 'skills'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Skills Pool
              </button>
              <button
                type="button"
                onClick={() => setActivePool('pets')}
                className={`min-h-[40px] rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                  activePool === 'pets'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Shadow Pets
              </button>
            </div>

            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Summon combat skills or Shadow Pets. Duplicate pulls automatically convert into Shards to upgrade &amp; evolve your roster.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!canAfford1}
                onClick={() => onPullGacha(activePool, 1)}
                className="min-h-[44px] px-4 py-2.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-xs font-semibold uppercase hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed tabular-nums"
              >
                1× Pull · 100
              </button>
              <button
                type="button"
                disabled={!canAfford5}
                onClick={() => onPullGacha(activePool, 5)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed tabular-nums"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>5× Pull · 450</span>
              </button>
            </div>

            {state.lastPull && (
              <div className="p-3 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-tertiary dark:border-dark-tertiary flex flex-col gap-1.5">
                <span className="font-mono text-xs text-light-tertiary dark:text-dark-tertiary font-semibold uppercase">
                  Last Summon Result
                </span>
                <div className="flex flex-col gap-1">
                  {state.lastPull.items.map((item, idx) => (
                    <div
                      key={`${state.lastPull?.id}-${idx}`}
                      className="flex items-center justify-between gap-2 font-mono text-xs"
                    >
                      <span className="text-light-on-surface dark:text-dark-on-surface">
                        {item.name} · {item.rank}
                      </span>
                      <span
                        className={
                          item.isDuplicate
                            ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : 'text-emerald-700 dark:text-success font-medium'
                        }
                      >
                        {item.isDuplicate
                          ? `+${item.shardsGained} Shards`
                          : 'New unlock'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Split: Skill Grimoire & Shadow Pets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Skill Grimoire */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
              Skill Grimoire
            </h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              Duplicate copies convert to upgrade shards
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {state.skills.map((skill) => {
              const cost = getSkillUpgradeCost(skill.upgradeCostBase, skill.level);
              const canUpgrade = skill.owned && state.shards >= cost;
              return (
                <article
                  key={skill.id}
                  className={`p-4 rounded-sm border flex flex-col gap-3 ${
                    !skill.owned
                      ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant opacity-70'
                      : skill.rank === 'S-RANK'
                        ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {skill.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold uppercase shrink-0 ${
                          skill.rank === 'S-RANK'
                            ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                            : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        }`}
                      >
                        {skill.rank}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                      {skill.owned ? `LV. ${skill.level}` : 'Locked'}
                    </span>
                  </div>

                  <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {skill.description}{' '}
                    <span className="font-mono text-xs">
                      (Scales with {skill.scalingStat})
                    </span>
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                    {skill.owned ? (
                      <>
                        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          Cost: {cost} Shards
                        </span>
                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeSkill(skill.id, cost)}
                          className={`min-h-[40px] px-4 py-2 rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                            canUpgrade
                              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90'
                              : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-50 cursor-not-allowed'
                          }`}
                        >
                          Upgrade
                        </button>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        Pull from Skills Pool to unlock
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Shadow Pets */}
        <section id="shadow-summons" className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface uppercase">
              Shadow Pets
            </h2>
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
              Streak {state.streakDays}D · Stronger every consecutive day
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {state.pets.map((pet) => {
              const isEquipped = state.equippedPetId === pet.id;
              const cost = getSkillUpgradeCost(pet.upgradeCostBase, pet.level);
              const canEvolve = pet.owned && state.shards >= cost;
              const bonusPct = computePetStreakBonusPct(
                pet,
                state.streakDays,
                state.streakBroken
              );

              return (
                <article
                  key={pet.id}
                  className={`p-4 rounded-sm border flex flex-col gap-3 ${
                    !pet.owned
                      ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant opacity-70'
                      : isEquipped
                        ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={pet.image}
                        alt={`Shadow Pet ${pet.name}`}
                        fallbackLabel={pet.name}
                        className="w-12 h-12 rounded-sm object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                      />
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                            {pet.name}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold uppercase shrink-0 ${
                              pet.rank === 'S-RANK'
                                ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                                : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                            }`}
                          >
                            {pet.rank}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
                          {pet.owned
                            ? `${isEquipped ? 'Equipped · ' : ''}+${bonusPct}% streak power`
                            : 'Locked companion'}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                      {pet.owned ? `LV. ${pet.level}` : '—'}
                    </span>
                  </div>

                  <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {pet.description}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                    {pet.owned ? (
                      <>
                        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          Cost: {cost} Shards
                        </span>
                        <div className="flex items-center gap-2">
                          {!isEquipped && (
                            <button
                              type="button"
                              onClick={() => onEquipPet(pet.id)}
                              className="min-h-[40px] px-3 py-2 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold uppercase hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                            >
                              Equip
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={!canEvolve}
                            onClick={() => onUpgradePet(pet.id, cost)}
                            className={`min-h-[40px] px-4 py-2 rounded-sm font-label text-xs font-semibold uppercase transition-colors ${
                              canEvolve
                                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90'
                                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-50 cursor-not-allowed'
                            }`}
                          >
                            Evolve
                          </button>
                        </div>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        Pull from Shadow Pets Pool to unlock
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
