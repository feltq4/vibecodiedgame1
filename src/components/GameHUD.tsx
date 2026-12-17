import React from 'react';
import {
  Award,
  Backpack,
  Compass,
  Hammer,
  Pause,
  Sparkles,
  ArrowUp,
  Hand,
} from 'lucide-react';
import { xpRequiredForLevel } from '../data/worldData';
import { IslandDef, NearbyPrompt, SaveState, ToastMessage } from '../types/game';
import { CameraTouchZone } from './CameraTouchZone';
import { VirtualJoystick } from './VirtualJoystick';

export type ActiveModalType =
  | null
  | 'inventory'
  | 'upgrades'
  | 'islands'
  | 'achievements'
  | 'settings'
  | 'pause'
  | 'controls';

interface GameHUDProps {
  saveState: SaveState;
  currentIsland: IslandDef;
  nearbyPrompt: NearbyPrompt | null;
  toasts: ToastMessage[];
  unclaimedAchievementsCount: number;
  onJoystick: (x: number, y: number) => void;
  onCameraRotate: (dx: number, dy: number) => void;
  onJump: () => void;
  onAction: () => void;
  onOpenModal: (modal: ActiveModalType) => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  saveState,
  currentIsland,
  nearbyPrompt,
  toasts,
  unclaimedAchievementsCount,
  onJoystick,
  onCameraRotate,
  onJump,
  onAction,
  onOpenModal,
}) => {
  const neededXp = xpRequiredForLevel(saveState.level);
  const xpPct = Math.min(100, Math.round((saveState.xp / neededXp) * 100));

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Right-side invisible touch camera drag zone */}
      <CameraTouchZone onRotate={onCameraRotate} />

      {/* TOP BAR: Level & Resources & Quick Menu Buttons */}
      <div className="relative z-20 flex flex-wrap items-start justify-between gap-2 p-2.5 sm:p-4">
        {/* Top-Left: Level + Current Island */}
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/20 bg-slate-950/78 px-3 py-2 shadow-lg">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-base font-black text-slate-950 shadow">
            {saveState.level}
          </div>
          <div className="min-w-[115px] sm:min-w-[140px]">
            <div className="flex items-center justify-between text-xs font-bold text-white">
              <span className="truncate max-w-[100px] sm:max-w-none">{currentIsland.name}</span>
              <span className="tabular-nums text-[10px] text-sky-300">LVL {saveState.level}</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-slate-300 tabular-nums">
              XP {saveState.xp}/{neededXp} · {saveState.unlockedIslands.length}/5 Islands
            </div>
          </div>
        </div>

        {/* Top-Center: Resource & Coin Counters */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2 rounded-2xl border border-white/20 bg-slate-950/78 px-2.5 py-2 shadow-lg">
          <ResourceChip
            testId="hud-coins"
            label="Coins"
            value={saveState.coins}
            dotColor="bg-amber-400"
            textColor="text-amber-300"
          />
          <ResourceChip
            testId="hud-wood"
            label="Wood"
            value={saveState.wood}
            dotColor="bg-amber-700"
            textColor="text-emerald-300"
          />
          <ResourceChip
            testId="hud-stone"
            label="Stone"
            value={saveState.stone}
            dotColor="bg-slate-400"
            textColor="text-slate-200"
          />
          <ResourceChip
            testId="hud-crystal"
            label="Crystal"
            value={saveState.crystal}
            dotColor="bg-sky-400"
            textColor="text-sky-300"
          />
        </div>

        {/* Top-Right: Menu & Pause Buttons (>= 44px touch targets) */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <HudIconButton
            testId="btn-inventory"
            label="Bag"
            onClick={() => onOpenModal('inventory')}
            icon={<Backpack className="h-4 w-4 sm:h-5 sm:w-5" />}
          />
          <HudIconButton
            testId="btn-upgrades"
            label="Build"
            onClick={() => onOpenModal('upgrades')}
            icon={<Hammer className="h-4 w-4 sm:h-5 sm:w-5" />}
            accent="bg-emerald-600/90 hover:bg-emerald-500 border-emerald-300/40"
          />
          <HudIconButton
            testId="btn-islands"
            label="Islands"
            onClick={() => onOpenModal('islands')}
            icon={<Compass className="h-4 w-4 sm:h-5 sm:w-5" />}
            accent="bg-sky-600/90 hover:bg-sky-500 border-sky-300/40"
          />
          <HudIconButton
            testId="btn-achievements"
            label="Goals"
            onClick={() => onOpenModal('achievements')}
            icon={<Award className="h-4 w-4 sm:h-5 sm:w-5" />}
            badge={unclaimedAchievementsCount}
          />
          <HudIconButton
            testId="btn-pause"
            label="Pause"
            onClick={() => onOpenModal('pause')}
            icon={<Pause className="h-4 w-4 sm:h-5 sm:w-5" />}
          />
        </div>
      </div>

      {/* TOAST NOTIFICATIONS */}
      <div className="pointer-events-none fixed top-20 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5 w-[90vw] max-w-xs">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2 rounded-xl border border-white/25 bg-slate-950/88 px-3.5 py-2 text-center shadow-xl"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
            <div className="text-left">
              <div className="text-xs font-extrabold text-white">{t.title}</div>
              {t.subtitle && <div className="text-[11px] font-medium text-sky-200">{t.subtitle}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* BOTTOM CONTROLS: Left Joystick & Right Jump + Interact */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between p-4 sm:p-6">
        {/* Left Virtual Joystick */}
        <div className="flex flex-col items-start gap-1.5">
          <VirtualJoystick onChange={onJoystick} />
        </div>

        {/* Center Contextual Prompt Banner (non-blocking) */}
        {nearbyPrompt && (
          <div className="pointer-events-none hidden sm:flex flex-col items-center rounded-2xl border border-amber-300/40 bg-slate-950/80 px-4 py-2 text-center shadow-lg">
            <span className="text-xs font-black tracking-wide text-amber-300 uppercase">
              {nearbyPrompt.label}
            </span>
            {nearbyPrompt.sublabel && (
              <span className="text-[11px] font-medium text-slate-200">{nearbyPrompt.sublabel}</span>
            )}
          </div>
        )}

        {/* Right Touch Buttons: Interact + Jump */}
        <div className="pointer-events-auto flex items-end gap-3 sm:gap-4">
          {/* Context-Sensitive Action / Interact Button */}
          <button
            type="button"
            data-testid="btn-action"
            onPointerDown={(e) => {
              e.stopPropagation();
              onAction();
            }}
            className={`flex min-h-[68px] min-w-[68px] sm:min-h-[76px] sm:min-w-[76px] flex-col items-center justify-center rounded-full border-2 px-2 shadow-xl transition active:scale-90 touch-none ${
              nearbyPrompt
                ? 'border-amber-200 bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950'
                : 'border-white/30 bg-slate-900/75 text-white/85'
            }`}
            aria-label={nearbyPrompt ? nearbyPrompt.label : 'Interact / Gather'}
          >
            <Hand className="h-6 w-6" />
            <span className="mt-0.5 max-w-[68px] truncate text-[10px] font-black uppercase leading-tight">
              {nearbyPrompt ? nearbyPrompt.label.split(' ')[0] : 'Act'}
            </span>
          </button>

          {/* Jump Button */}
          <button
            type="button"
            data-testid="btn-jump"
            onPointerDown={(e) => {
              e.stopPropagation();
              onJump();
            }}
            className="flex h-16 w-16 sm:h-18 sm:w-18 flex-col items-center justify-center rounded-full border-2 border-sky-200/70 bg-gradient-to-b from-sky-400 to-sky-600 text-slate-950 shadow-xl transition active:scale-90 touch-none"
            aria-label="Jump"
          >
            <ArrowUp className="h-6 w-6 stroke-[2.8]" />
            <span className="text-[10px] font-black uppercase">Jump</span>
          </button>
        </div>
      </div>

      {/* Mobile compact nearby prompt above action buttons */}
      {nearbyPrompt && (
        <div className="pointer-events-none fixed bottom-24 right-4 z-20 flex sm:hidden flex-col items-end">
          <div className="rounded-xl border border-amber-300/40 bg-slate-950/85 px-3 py-1.5 text-right shadow-lg">
            <div className="text-xs font-black text-amber-300">{nearbyPrompt.label}</div>
            {nearbyPrompt.sublabel && (
              <div className="text-[10px] font-medium text-slate-200">{nearbyPrompt.sublabel}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ResourceChip: React.FC<{
  testId: string;
  label: string;
  value: number;
  dotColor: string;
  textColor: string;
}> = ({ testId, label, value, dotColor, textColor }) => (
  <div
    data-testid={testId}
    className="flex items-center gap-1.5 rounded-xl bg-slate-900/90 px-2.5 py-1 text-xs font-bold"
  >
    <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
    <span className="hidden md:inline text-slate-400">{label}</span>
    <span className={`tabular-nums ${textColor}`}>{value}</span>
  </div>
);

const HudIconButton: React.FC<{
  testId: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  accent?: string;
  badge?: number;
}> = ({ testId, label, icon, onClick, accent, badge }) => (
  <button
    type="button"
    data-testid={testId}
    onClick={onClick}
    className={`relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center rounded-xl border px-2 py-1 text-white shadow-lg transition active:scale-95 ${
      accent ?? 'border-white/20 bg-slate-950/78 hover:bg-slate-800/90'
    }`}
    aria-label={label}
  >
    {icon}
    <span className="mt-0.5 text-[9px] font-bold tracking-wide uppercase">{label}</span>
    {badge !== undefined && badge > 0 && (
      <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-slate-950">
        {badge}
      </span>
    )}
  </button>
);
