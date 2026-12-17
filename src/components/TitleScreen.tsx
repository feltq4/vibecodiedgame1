import React, { useState } from 'react';
import { Play, RotateCcw, Settings, Sparkles } from 'lucide-react';
import { SaveState } from '../types/game';
import { PWAInstallButton } from './usePWAInstall';

interface TitleScreenProps {
  hasSave: boolean;
  savedPreview: SaveState | null;
  onContinue: () => void;
  onNewGame: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  savedPreview,
  onContinue,
  onNewGame,
  onOpenSettings,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Bar: Bespoke SVG Emblem & Title Lockup */}
      <div className="flex flex-col items-center pt-4 sm:pt-6 text-center">
        <div className="pointer-events-auto flex flex-col items-center rounded-3xl border border-white/25 bg-slate-950/60 px-6 py-4 shadow-2xl">
          {/* Custom Inline SVG Floating Island Emblem */}
          <svg
            width="64"
            height="52"
            viewBox="0 0 64 52"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="mb-1"
          >
            <ellipse cx="32" cy="18" rx="22" ry="7" fill="#6EC95B" />
            <path d="M12 19L23 44L32 49L42 42L52 19H12Z" fill="#9B7B5B" />
            <path d="M22 19L32 49L42 42L45 19H22Z" fill="#7C5E42" />
            <polygon points="22,16 28,4 34,16" fill="#2E8B57" />
            <polygon points="35,17 40,7 45,17" fill="#3CB371" />
            <rect x="29" y="13" width="6" height="5" rx="1" fill="#F59E0B" />
            <polygon points="28,13 32,9 36,13" fill="#E11D48" />
            <circle cx="51" cy="9" r="3" fill="#FDE047" />
          </svg>

          <h1 className="text-4xl sm:text-5xl font-black tracking-[0.16em] text-white drop-shadow">
            SKYBOUND
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-semibold tracking-wider text-sky-200 uppercase">
            Floating Island Exploration &amp; Building
          </p>
        </div>
      </div>

      {/* Bottom Action Cluster (keeps central 3D archipelago open) */}
      <div className="flex flex-col items-center gap-3 pb-2 sm:pb-4">
        {hasSave && savedPreview && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-amber-300/35 bg-slate-950/75 px-4 py-1.5 text-xs font-semibold text-amber-200 shadow-lg">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="tabular-nums">
              Level {savedPreview.level} · {savedPreview.coins} Coins · {savedPreview.unlockedIslands.length}/5 Islands
            </span>
          </div>
        )}

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
          {hasSave ? (
            <>
              <button
                type="button"
                data-testid="btn-continue"
                onClick={onContinue}
                className="flex min-h-[48px] items-center gap-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 px-7 py-3 text-base font-black text-slate-950 shadow-xl transition hover:brightness-105 active:scale-95"
              >
                <Play className="h-5 w-5 fill-slate-950" />
                Continue Adventure
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  data-testid="btn-new-game"
                  onClick={() => setConfirmReset(true)}
                  className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-white/25 bg-slate-900/85 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-slate-800 active:scale-95"
                >
                  <RotateCcw className="h-4 w-4" />
                  New Game
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-400/50 bg-slate-950/90 px-3 py-2 shadow-xl">
                  <span className="text-xs font-bold text-rose-200">Reset progress?</span>
                  <button
                    type="button"
                    data-testid="btn-confirm-new-game"
                    onClick={() => {
                      setConfirmReset(false);
                      onNewGame();
                    }}
                    className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-black text-white"
                  >
                    Yes, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              data-testid="btn-start-new"
              onClick={onNewGame}
              className="flex min-h-[50px] items-center gap-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 px-8 py-3.5 text-lg font-black text-slate-950 shadow-xl transition hover:brightness-105 active:scale-95"
            >
              <Play className="h-5 w-5 fill-slate-950" />
              Start Adventure
            </button>
          )}

          <button
            type="button"
            data-testid="btn-title-settings"
            onClick={onOpenSettings}
            className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-white/25 bg-slate-900/85 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-slate-800 active:scale-95"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>

          <PWAInstallButton />
        </div>

        {/* Single flat control hint line */}
        <p className="rounded-xl bg-slate-950/65 px-4 py-1.5 text-[11px] sm:text-xs font-medium text-sky-100">
          Touch: Left Stick Move · Right Drag Camera · Jump &amp; Action Buttons &nbsp;|&nbsp; Desktop: WASD · Drag/Q-R Camera · Space Jump · E Action
        </p>
      </div>
    </div>
  );
};
