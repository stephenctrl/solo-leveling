import { Moon, RotateCcw, Shield, Sun, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { GameState } from '../types/game';
import { computeDailyTargets } from '../utils/gameMath';

interface SettingsModalProps {
  state: GameState;
  onClose: () => void;
  onSaveSettings: (name: string, studyMinutesTarget: number) => void;
  onToggleTheme: () => void;
  onResetProgress: () => void;
}

const STUDY_PRESETS = [0, 15, 30, 45, 60, 90, 120];

export function SettingsModal({
  state,
  onClose,
  onSaveSettings,
  onToggleTheme,
  onResetProgress,
}: SettingsModalProps) {
  const [name, setName] = useState(state.playerName);
  const [studyTarget, setStudyTarget] = useState(String(state.studyMinutesTarget));
  const [confirmReset, setConfirmReset] = useState(false);

  const targets = computeDailyTargets(state.level);
  const parsedStudy = Math.max(
    0,
    Math.min(480, Math.round(Number(studyTarget) || 0))
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveSettings(name.trim() || 'Player', parsedStudy);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 bg-dark-surface-container-lowest/85 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary p-5 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <h2
            id="settings-title"
            className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface uppercase"
          >
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-name"
              className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
            >
              Hunter Name
            </label>
            <input
              id="settings-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-sm focus:outline-none focus:border-system-cyan"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="settings-study"
                className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
              >
                Daily Study Time (Minutes)
              </label>
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums">
                {parsedStudy === 0 ? 'Disabled' : `${parsedStudy} min / day`}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STUDY_PRESETS.map((val) => {
                const active = parsedStudy === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStudyTarget(String(val))}
                    className={`min-h-[36px] px-2.5 rounded-sm font-mono text-xs transition-colors ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {val === 0 ? 'Off' : `${val}m`}
                  </button>
                );
              })}
            </div>
            <input
              id="settings-study"
              type="number"
              min={0}
              max={480}
              value={studyTarget}
              onChange={(e) => setStudyTarget(e.target.value)}
              className="w-full px-3 py-2 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-sm tabular-nums focus:outline-none focus:border-system-cyan"
            />
          </div>

          <div className="p-3 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface uppercase">
                Training Tier · Stage {targets.stage} ({targets.label})
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {targets.pushups} push-ups · {targets.situps} sit-ups · {targets.squats} squats · {targets.runKm.toFixed(1)} km
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
              Appearance
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[40px] inline-flex items-center gap-2 px-3 py-2 rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface uppercase"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" aria-hidden="true" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>

          <button
            type="submit"
            className="min-h-[44px] w-full px-4 py-2.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold uppercase hover:opacity-90 transition-opacity"
          >
            Save Settings
          </button>
        </form>

        <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            All user data stays strictly in local storage on this device.
          </span>
          {confirmReset ? (
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-light-error dark:text-dark-error">
                Reset all progress?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-mono text-xs font-semibold uppercase"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="self-start inline-flex items-center gap-1.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset local data</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
