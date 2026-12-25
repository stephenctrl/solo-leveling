import { type FormEvent, useState } from 'react';
import { BitArtSprite } from './BitArtSprite';

interface OnboardingModalProps {
  defaultName: string;
  onComplete: (name: string, studyMinutesTarget: number) => void;
}

const STUDY_PRESETS = [
  { label: 'None', value: 0 },
  { label: '15m', value: 15 },
  { label: '30m', value: 30 },
  { label: '45m', value: 45 },
  { label: '60m', value: 60 },
  { label: '90m', value: 90 },
];

export function OnboardingModal({
  defaultName,
  onComplete,
}: OnboardingModalProps) {
  const [name, setName] = useState(defaultName);
  const [studyMinutes, setStudyMinutes] = useState<number>(30);
  const [customMinutes, setCustomMinutes] = useState<string>('');

  const effectiveStudy =
    customMinutes.trim() !== ''
      ? Math.max(0, Math.min(480, Math.round(Number(customMinutes) || 0)))
      : studyMinutes;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onComplete(name.trim() || 'Player', effectiveStudy);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 bg-dark-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary p-5 sm:p-6 flex flex-col gap-5">
        <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-system-cyan" />
        <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-system-cyan" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-system-cyan" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-system-cyan" />

        <div className="flex items-center gap-3.5">
          <BitArtSprite
            category="dungeon"
            id="Standard Gate"
            size={48}
            label="System Gate"
            className="border border-system-cyan rounded-sm"
          />
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary uppercase">
              Player Registration
            </span>
            <h1
              id="onboarding-title"
              className="font-display text-2xl font-bold text-light-on-surface dark:text-dark-on-surface uppercase"
            >
              System Setup
            </h1>
          </div>
        </div>

        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Your stats start at Level 1 with beginner-friendly daily quests that scale up as you grow. All data is saved locally on this device only.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="setup-player-name"
              className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
            >
              Hunter Name
            </label>
            <input
              id="setup-player-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Player"
              className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-sm focus:outline-none focus:border-system-cyan"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                Daily Study Time (Optional)
              </span>
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums">
                {effectiveStudy === 0 ? 'Disabled' : `${effectiveStudy} min / day`}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {STUDY_PRESETS.map((preset) => {
                const active =
                  customMinutes.trim() === '' && studyMinutes === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => {
                      setStudyMinutes(preset.value);
                      setCustomMinutes('');
                    }}
                    className={`min-h-[38px] rounded-sm font-mono text-xs transition-colors ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <input
              type="number"
              min={0}
              max={480}
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              placeholder="Or enter custom minutes per day (0 to disable)"
              aria-label="Custom daily study minutes"
              className="w-full px-3 py-2 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-xs focus:outline-none focus:border-system-cyan"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onComplete(name.trim() || 'Player', 0)}
              className="min-h-[44px] px-4 py-2.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold uppercase"
            >
              Skip Study Goal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase hover:opacity-90 transition-opacity"
            >
              Begin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
