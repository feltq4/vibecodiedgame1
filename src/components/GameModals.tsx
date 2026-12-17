import React from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Hammer,
  Lock,
  MapPin,
  MessageCircle,
  Play,
  RotateCcw,
  Save,
  Settings,
  Volume2,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  canAfford,
  computeEconomyBonuses,
  ISLANDS,
  STRUCTURES,
} from '../data/worldData';
import { GameSettings, NpcDef, ResourceCost, SaveState } from '../types/game';
import { ActiveModalType } from './GameHUD';
import { PWAInstallButton } from './usePWAInstall';

interface GameModalsProps {
  activeModal: ActiveModalType;
  focusStructureId: string | null;
  focusIslandId: string | null;
  activeNpc: NpcDef | null;
  saveState: SaveState;
  settings: GameSettings;
  onClose: () => void;
  onOpenModal: (m: ActiveModalType) => void;
  onUpgradeStructure: (structureId: string) => void;
  onUnlockIsland: (islandId: string) => void;
  onTravelIsland: (islandId: string) => void;
  onClaimAchievement: (achievementId: string) => void;
  onClaimNpcGift: (npcId: string) => void;
  onUpdateSettings: (next: GameSettings) => void;
  onManualSave: () => void;
  onMainMenu: () => void;
}

const CostPills: React.FC<{ cost: ResourceCost; state: SaveState }> = ({ cost, state }) => {
  const items: { label: string; need: number; have: number; color: string }[] = [
    { label: 'Coins', need: cost.coins, have: state.coins, color: 'text-amber-300' },
    { label: 'Wood', need: cost.wood, have: state.wood, color: 'text-emerald-300' },
    { label: 'Stone', need: cost.stone, have: state.stone, color: 'text-slate-200' },
    { label: 'Crystal', need: cost.crystal, have: state.crystal, color: 'text-sky-300' },
  ].filter((i) => i.need > 0);

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => {
        const ok = item.have >= item.need;
        return (
          <span
            key={item.label}
            className={`rounded-lg border px-2 py-0.5 text-xs font-bold tabular-nums ${
              ok
                ? 'border-emerald-400/35 bg-emerald-950/60 ' + item.color
                : 'border-rose-400/40 bg-rose-950/60 text-rose-300'
            }`}
          >
            {item.have}/{item.need} {item.label}
          </span>
        );
      })}
    </div>
  );
};

export const GameModals: React.FC<GameModalsProps> = ({
  activeModal,
  focusStructureId,
  focusIslandId,
  activeNpc,
  saveState,
  settings,
  onClose,
  onOpenModal,
  onUpgradeStructure,
  onUnlockIsland,
  onTravelIsland,
  onClaimAchievement,
  onClaimNpcGift,
  onUpdateSettings,
  onManualSave,
  onMainMenu,
}) => {
  if (!activeModal && !activeNpc) return null;

  // NPC Dialog Overlay
  if (activeNpc) {
    const alreadyGifted = saveState.talkedNpcs.includes(activeNpc.id);
    return (
      <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-950/65 p-4">
        <div className="w-full max-w-md rounded-3xl border border-amber-300/35 bg-slate-900 p-5 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 shadow"
                style={{ backgroundColor: activeNpc.shirtColor }}
              >
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-black">{activeNpc.name}</h2>
                <p className="text-xs font-semibold text-amber-300">{activeNpc.role}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-4 rounded-2xl bg-slate-800/80 p-3.5 text-sm leading-relaxed text-slate-100">
            &ldquo;{activeNpc.greeting}&rdquo;
          </p>
          <p className="mt-2.5 text-xs leading-relaxed text-sky-200">
            <strong>Tip:</strong> {activeNpc.questHint}
          </p>

          <div className="mt-4 flex gap-2">
            {!alreadyGifted ? (
              <button
                type="button"
                data-testid="btn-npc-gift"
                onClick={() => onClaimNpcGift(activeNpc.id)}
                className="flex-1 rounded-xl bg-amber-400 py-3 text-sm font-black text-slate-950 shadow transition hover:bg-amber-300 active:scale-95"
              >
                Accept Gift (+{activeNpc.giftCoins} Coins)
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl bg-sky-500 py-3 text-sm font-black text-slate-950"
              >
                Back to Exploring
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const bonuses = computeEconomyBonuses(saveState);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-900 text-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/60 px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-lg font-black tracking-wide uppercase">
            {activeModal === 'inventory' && 'Explorer Inventory'}
            {activeModal === 'upgrades' && (
              <>
                <Hammer className="h-5 w-5 text-emerald-400" /> Island Structures
              </>
            )}
            {activeModal === 'islands' && (
              <>
                <Compass className="h-5 w-5 text-sky-400" /> Floating Archipelago
              </>
            )}
            {activeModal === 'achievements' && (
              <>
                <Award className="h-5 w-5 text-amber-400" /> Achievements
              </>
            )}
            {activeModal === 'settings' && (
              <>
                <Settings className="h-5 w-5 text-sky-300" /> Settings
              </>
            )}
            {activeModal === 'pause' && 'Game Paused'}
            {activeModal === 'controls' && 'Controls & Guide'}
          </h2>
          <button
            type="button"
            data-testid="btn-close-modal"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="sky-scroll flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeModal === 'inventory' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="Sky Coins" value={saveState.coins} color="text-amber-300" />
                <StatCard label="Wood" value={saveState.wood} color="text-emerald-300" />
                <StatCard label="Stone" value={saveState.stone} color="text-slate-200" />
                <StatCard label="Crystals" value={saveState.crystal} color="text-sky-300" />
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-sky-300">
                  Explorer Upgrades &amp; Passive Yield
                </h3>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-slate-400">Gather Power</div>
                    <div className="font-black text-white tabular-nums">{bonuses.gatherPower}x</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Coins / Min</div>
                    <div className="font-black text-amber-300 tabular-nums">+{bonuses.coinsPerMin}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Wood / Min</div>
                    <div className="font-black text-emerald-300 tabular-nums">+{bonuses.woodPerMin}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Stone / Min</div>
                    <div className="font-black text-slate-200 tabular-nums">+{bonuses.stonePerMin}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
                  Expedition Records
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div>Wood Collected: <strong className="text-white tabular-nums">{saveState.stats.woodCollected}</strong></div>
                  <div>Stone Collected: <strong className="text-white tabular-nums">{saveState.stats.stoneCollected}</strong></div>
                  <div>Crystals Harvested: <strong className="text-white tabular-nums">{saveState.stats.crystalsCollected}</strong></div>
                  <div>Total Coins Earned: <strong className="text-white tabular-nums">{saveState.stats.coinsEarned}</strong></div>
                  <div>Upgrades Built: <strong className="text-white tabular-nums">{saveState.stats.upgradesPurchased}</strong></div>
                  <div>Chests Opened: <strong className="text-white tabular-nums">{saveState.stats.chestsOpened}/5</strong></div>
                </div>
              </div>
            </>
          )}

          {activeModal === 'upgrades' && (
            <div className="space-y-3">
              {STRUCTURES.filter((st) => saveState.unlockedIslands.includes(st.islandId)).map((st) => {
                const currentLvl = saveState.structureLevels[st.id] ?? 0;
                const nextTier = st.tiers[currentLvl];
                const isl = ISLANDS.find((i) => i.id === st.islandId)!;
                const isFocused = focusStructureId === st.id;
                const affordable = nextTier ? canAfford(saveState, nextTier.cost) : false;

                return (
                  <div
                    key={st.id}
                    data-testid={`structure-card-${st.id}`}
                    className={`rounded-2xl border p-4 transition ${
                      isFocused
                        ? 'border-amber-400 bg-slate-800/95'
                        : 'border-white/15 bg-slate-800/65'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black">{st.title}</h3>
                          <span className="rounded-lg bg-slate-950/70 px-2 py-0.5 text-[11px] font-bold text-sky-300">
                            Tier {currentLvl}/3
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{isl.name}</p>
                      </div>
                      {!nextTier ? (
                        <span className="flex items-center gap-1 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-black text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" /> Maxed Out
                        </span>
                      ) : (
                        <button
                          type="button"
                          data-testid={`btn-upgrade-${st.id}`}
                          disabled={!affordable}
                          onClick={() => onUpgradeStructure(st.id)}
                          className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-black transition active:scale-95 ${
                            affordable
                              ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300 shadow'
                              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {currentLvl === 0 ? 'Build' : 'Upgrade'} to T{nextTier.level}
                        </button>
                      )}
                    </div>

                    {nextTier && (
                      <div className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5">
                        <div className="text-xs font-semibold text-amber-200">
                          Next: {nextTier.name} — <span className="text-slate-300 font-normal">{nextTier.description}</span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <CostPills cost={nextTier.cost} state={saveState} />
                          <span className="text-[11px] font-bold text-emerald-300">
                            +{nextTier.coinBonusPerMin} Coins/m
                            {nextTier.woodBonusPerMin > 0 ? ` · +${nextTier.woodBonusPerMin} Wood/m` : ''}
                            {nextTier.stoneBonusPerMin > 0 ? ` · +${nextTier.stoneBonusPerMin} Stone/m` : ''}
                            {nextTier.gatherPowerBonus > 0 ? ` · +${nextTier.gatherPowerBonus} Tool Power` : ''}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeModal === 'islands' && (
            <div className="space-y-3">
              {ISLANDS.map((isl) => {
                const unlocked = saveState.unlockedIslands.includes(isl.id);
                const parentUnlocked = !isl.parentIslandId || saveState.unlockedIslands.includes(isl.parentIslandId);
                const affordable = canAfford(saveState, isl.unlockCost);
                const isFocused = focusIslandId === isl.id;
                const parentName = isl.parentIslandId
                  ? ISLANDS.find((p) => p.id === isl.parentIslandId)?.name
                  : null;

                return (
                  <div
                    key={isl.id}
                    data-testid={`island-card-${isl.id}`}
                    className={`rounded-2xl border p-4 ${
                      isFocused
                        ? 'border-sky-400 bg-slate-800/95'
                        : 'border-white/15 bg-slate-800/65'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: isl.color }}
                          />
                          <h3 className="text-base font-black">{isl.name}</h3>
                          <span className="text-[11px] font-bold text-slate-400">
                            Alt {isl.center[1]}m
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-sky-300">{isl.subtitle}</p>
                        <p className="mt-1 text-xs text-slate-300">{isl.description}</p>
                      </div>

                      {unlocked ? (
                        <button
                          type="button"
                          data-testid={`btn-travel-${isl.id}`}
                          onClick={() => onTravelIsland(isl.id)}
                          className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-black text-slate-950 shadow transition hover:bg-sky-400 active:scale-95"
                        >
                          <MapPin className="h-4 w-4" />
                          Travel Here
                        </button>
                      ) : !parentUnlocked ? (
                        <div className="flex items-center gap-1.5 rounded-xl bg-slate-900/90 px-3 py-2 text-xs font-bold text-slate-400">
                          <Lock className="h-3.5 w-3.5" />
                          Unlock {parentName} First
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`btn-unlock-${isl.id}`}
                          disabled={!affordable}
                          onClick={() => onUnlockIsland(isl.id)}
                          className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-black transition active:scale-95 ${
                            affordable
                              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow'
                              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          Unlock Island
                        </button>
                      )}
                    </div>

                    {!unlocked && (
                      <div className="mt-3 border-t border-white/10 pt-2.5">
                        <CostPills cost={isl.unlockCost} state={saveState} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeModal === 'achievements' && (
            <div className="space-y-3">
              {ACHIEVEMENTS.map((ach) => {
                const { current, target } = ach.check(saveState);
                const complete = current >= target;
                const claimed = saveState.claimedAchievements.includes(ach.id);
                const pct = Math.min(100, Math.round((current / target) * 100));

                return (
                  <div
                    key={ach.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-slate-800/65 p-4"
                  >
                    <div className="flex-1 min-w-[200px]">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black">{ach.title}</h3>
                        <span className="text-xs font-bold text-slate-400 tabular-nums">
                          {current}/{target}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{ach.description}</p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                        <div
                          className="h-full rounded-full bg-amber-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      {claimed ? (
                        <span className="flex items-center gap-1 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" /> Claimed
                        </span>
                      ) : complete ? (
                        <button
                          type="button"
                          onClick={() => onClaimAchievement(ach.id)}
                          className="min-h-[42px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 shadow active:scale-95"
                        >
                          Claim +{ach.rewardCoins}c
                          {ach.rewardCrystals > 0 ? ` +${ach.rewardCrystals}cr` : ''}
                        </button>
                      ) : (
                        <span className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-slate-400">
                          +{ach.rewardCoins}c{ach.rewardCrystals > 0 ? ` +${ach.rewardCrystals}cr` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeModal === 'settings' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/15 bg-slate-800/65 p-4 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <Volume2 className="h-4 w-4 text-sky-300" /> Music Volume
                    </span>
                    <span className="tabular-nums text-sky-300">
                      {Math.round(settings.musicVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.musicVolume}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, musicVolume: Number(e.target.value) })
                    }
                    className="mt-2 w-full accent-sky-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <Volume2 className="h-4 w-4 text-amber-300" /> Sound Effects Volume
                    </span>
                    <span className="tabular-nums text-amber-300">
                      {Math.round(settings.sfxVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.sfxVolume}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, sfxVolume: Number(e.target.value) })
                    }
                    className="mt-2 w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span>Camera Sensitivity</span>
                    <span className="tabular-nums text-slate-300">
                      {settings.cameraSensitivity.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.0}
                    step={0.1}
                    value={settings.cameraSensitivity}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, cameraSensitivity: Number(e.target.value) })
                    }
                    className="mt-2 w-full accent-sky-400"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-slate-800/65 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold">Graphics Quality</div>
                    <div className="text-xs text-slate-400">
                      Use Low on older Android devices for higher battery life &amp; FPS
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {(['high', 'low'] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, graphicsQuality: q })}
                        className={`rounded-xl px-3.5 py-2 text-xs font-black uppercase ${
                          settings.graphicsQuality === q
                            ? 'bg-sky-400 text-slate-950'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-sm font-bold">Invert Camera Vertical</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ ...settings, invertCameraY: !settings.invertCameraY })
                    }
                    className={`rounded-xl px-4 py-2 text-xs font-black ${
                      settings.invertCameraY
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {settings.invertCameraY ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="flex justify-center">
                <PWAInstallButton />
              </div>
            </div>
          )}

          {activeModal === 'pause' && (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                data-testid="btn-resume"
                onClick={onClose}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-sky-400 py-3 text-base font-black text-slate-950 shadow active:scale-95"
              >
                <Play className="h-5 w-5 fill-slate-950" />
                Resume Game
              </button>
              <button
                type="button"
                data-testid="btn-save-now"
                onClick={onManualSave}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-950/60 py-3 text-sm font-bold text-emerald-200 hover:bg-emerald-900/60"
              >
                <Save className="h-4 w-4" />
                Save Progress Now
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('settings')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-slate-800 py-3 text-sm font-bold text-white hover:bg-slate-700"
              >
                <Settings className="h-4 w-4" />
                Settings &amp; Audio
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('controls')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-slate-800 py-3 text-sm font-bold text-white hover:bg-slate-700"
              >
                Controls Guide
              </button>
              <button
                type="button"
                data-testid="btn-main-menu"
                onClick={onMainMenu}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-slate-950 py-3 text-sm font-bold text-slate-300 hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
                Return to Main Menu
              </button>
            </div>
          )}

          {activeModal === 'controls' && (
            <div className="space-y-3 text-sm text-slate-200">
              <div className="rounded-2xl bg-slate-800/70 p-4">
                <h3 className="font-black text-sky-300">Android Touch Controls</h3>
                <ul className="mt-2 space-y-1.5 text-xs">
                  <li><strong>Left Virtual Joystick:</strong> Walk &amp; run in any direction relative to camera.</li>
                  <li><strong>Right Screen Drag:</strong> Rotate &amp; tilt the third-person camera smoothly.</li>
                  <li><strong>Jump Button:</strong> Jump across ledges and bridges.</li>
                  <li><strong>Action Button:</strong> Context-sensitive — Chop trees, mine rocks, harvest crystals, open chests, talk to NPCs, upgrade buildings, or unlock sky bridges!</li>
                </ul>
              </div>
              <div className="rounded-2xl bg-slate-800/70 p-4">
                <h3 className="font-black text-amber-300">Desktop / Keyboard Shortcuts</h3>
                <ul className="mt-2 space-y-1.5 text-xs">
                  <li><strong>WASD / Arrow Keys:</strong> Move character.</li>
                  <li><strong>Drag Right Side or Q / R:</strong> Orbit camera.</li>
                  <li><strong>Space:</strong> Jump &nbsp;|&nbsp; <strong>E / Enter:</strong> Interact / Gather.</li>
                  <li><strong>Escape:</strong> Pause Menu.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: number; color: string }> = ({
  label,
  value,
  color,
}) => (
  <div className="rounded-2xl border border-white/10 bg-slate-800/70 p-3 text-center">
    <div className="text-[11px] font-bold uppercase text-slate-400">{label}</div>
    <div className={`mt-1 text-xl font-black tabular-nums ${color}`}>{value}</div>
  </div>
);
