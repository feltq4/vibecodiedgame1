import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { ActiveModalType, GameHUD } from './components/GameHUD';
import { GameModals } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { OfflineIndicator } from './components/usePWAInstall';
import {
  ACHIEVEMENTS,
  canAfford,
  CHESTS,
  createInitialSaveState,
  ISLANDS,
  NPCS,
  STRUCTURES,
  xpRequiredForLevel,
} from './data/worldData';
import {
  clearSaveState,
  hasSavedGame,
  loadSaveState,
  loadSettings,
  saveGameState,
  saveSettings,
} from './engine/saveSystem';
import { SkyboundEngine } from './engine/SkyboundEngine';
import {
  GameSettings,
  NearbyPrompt,
  NpcDef,
  ResourceType,
  SaveState,
  ToastMessage,
} from './types/game';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SkyboundEngine | null>(null);

  const [screen, setScreen] = useState<'title' | 'playing'>('title');
  const [hasSave, setHasSave] = useState<boolean>(() => hasSavedGame());
  const [saveState, setSaveState] = useState<SaveState>(() => loadSaveState() ?? createInitialSaveState());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [focusStructureId, setFocusStructureId] = useState<string | null>(null);
  const [focusIslandId, setFocusIslandId] = useState<string | null>(null);
  const [activeNpc, setActiveNpc] = useState<NpcDef | null>(null);
  const [nearbyPrompt, setNearbyPrompt] = useState<NearbyPrompt | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const saveRef = useRef<SaveState>(saveState);
  saveRef.current = saveState;

  const pushToast = useCallback(
    (
      title: string,
      subtitle?: string,
      tone: ToastMessage['tone'] = 'info',
    ) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    },
    [],
  );

  const applyXpAndUpdate = useCallback(
    (updater: (prev: SaveState) => SaveState, xpGain = 0, persistNow = true) => {
      setSaveState((prev) => {
        let next = updater(prev);
        if (xpGain > 0) {
          let totalXp = next.xp + xpGain;
          let lvl = next.level;
          let leveledUp = false;
          while (totalXp >= xpRequiredForLevel(lvl)) {
            totalXp -= xpRequiredForLevel(lvl);
            lvl += 1;
            leveledUp = true;
          }
          next = { ...next, xp: totalXp, level: lvl };
          if (leveledUp) {
            soundEngine.playLevelUp();
            pushToast(`Level Up! Level ${lvl}`, 'Your sky explorer grows stronger!', 'level');
          }
        }
        if (engineRef.current) {
          const snap = engineRef.current.getPlayerSnapshot();
          next = { ...next, playerPosition: snap.position, playerYaw: snap.yaw };
          engineRef.current.syncFromSave(next);
        }
        if (persistNow) {
          saveGameState(next);
          setHasSave(true);
        }
        return next;
      });
    },
    [pushToast],
  );

  // Mount Three.js engine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const initial = loadSaveState() ?? createInitialSaveState();
    const initialSettings = loadSettings();
    soundEngine.setVolumes(initialSettings.musicVolume, initialSettings.sfxVolume);

    const engine = new SkyboundEngine(mount, initial, initialSettings, {
      onSaveStateChange: (next) => {
        setSaveState(next);
        saveGameState(next);
      },
      onPromptChange: (prompt) => setNearbyPrompt(prompt),
      onToast: (title, subtitle, tone) => pushToast(title, subtitle, tone),
      onOpenNpc: (npc) => setActiveNpc(npc),
      onOpenStructure: (structureId) => {
        setFocusStructureId(structureId);
        setActiveModal('upgrades');
      },
      onOpenIslandUnlock: (islandId) => {
        setFocusIslandId(islandId);
        setActiveModal('islands');
      },
      onResourceCollected: (type: ResourceType, amount: number, coins: number, xp: number) => {
        applyXpAndUpdate(
          (prev) => ({
            ...prev,
            coins: prev.coins + coins,
            wood: prev.wood + (type === 'wood' ? amount : 0),
            stone: prev.stone + (type === 'stone' ? amount : 0),
            crystal: prev.crystal + (type === 'crystal' ? amount : 0),
            stats: {
              ...prev.stats,
              coinsEarned: prev.stats.coinsEarned + coins,
              woodCollected: prev.stats.woodCollected + (type === 'wood' ? amount : 0),
              stoneCollected: prev.stats.stoneCollected + (type === 'stone' ? amount : 0),
              crystalsCollected: prev.stats.crystalsCollected + (type === 'crystal' ? amount : 0),
            },
          }),
          xp,
        );
        pushToast(`+${amount} ${type.toUpperCase()}`, `+${coins} Coins · +${xp} XP`, type);
      },
      onCoinCollected: (amount: number) => {
        applyXpAndUpdate(
          (prev) => ({
            ...prev,
            coins: prev.coins + amount,
            stats: {
              ...prev.stats,
              coinsEarned: prev.stats.coinsEarned + amount,
            },
          }),
          4,
        );
        pushToast(`+${amount} Sky Coins`, undefined, 'gold');
      },
      onChestOpened: (chestId: string) => {
        const ch = CHESTS.find((c) => c.id === chestId);
        if (!ch) return;
        applyXpAndUpdate(
          (prev) => {
            if (prev.openedChests.includes(chestId)) return prev;
            return {
              ...prev,
              coins: prev.coins + ch.rewards.coins,
              wood: prev.wood + ch.rewards.wood,
              stone: prev.stone + ch.rewards.stone,
              crystal: prev.crystal + ch.rewards.crystal,
              openedChests: [...prev.openedChests, chestId],
              stats: {
                ...prev.stats,
                coinsEarned: prev.stats.coinsEarned + ch.rewards.coins,
                woodCollected: prev.stats.woodCollected + ch.rewards.wood,
                stoneCollected: prev.stats.stoneCollected + ch.rewards.stone,
                crystalsCollected: prev.stats.crystalsCollected + ch.rewards.crystal,
                chestsOpened: prev.stats.chestsOpened + 1,
              },
            };
          },
          ch.rewards.xp,
        );
        pushToast(
          `Opened ${ch.name}!`,
          `+${ch.rewards.coins} Coins · +${ch.rewards.wood}W +${ch.rewards.stone}S +${ch.rewards.crystal}Cr`,
          'gold',
        );
      },
    });

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [applyXpAndUpdate, pushToast]);

  // Sync engine pause/play mode with React UI modals
  useEffect(() => {
    if (!engineRef.current) return;
    if (screen === 'title') {
      engineRef.current.setMode('title');
    } else if (activeModal !== null || activeNpc !== null) {
      engineRef.current.setMode('paused');
    } else {
      engineRef.current.setMode('playing');
    }
  }, [screen, activeModal, activeNpc]);

  // Periodic Autosave (every 5 seconds + on page hide/unload)
  useEffect(() => {
    const performSave = () => {
      if (screen !== 'playing' || !engineRef.current) return;
      const snap = engineRef.current.getPlayerSnapshot();
      const updated: SaveState = {
        ...saveRef.current,
        playerPosition: snap.position,
        playerYaw: snap.yaw,
      };
      saveGameState(updated);
      setHasSave(true);
    };

    const interval = window.setInterval(performSave, 5000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') performSave();
    };
    window.addEventListener('beforeunload', performSave);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('beforeunload', performSave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [screen]);

  // Escape shortcut for pause
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && screen === 'playing') {
        if (activeNpc) setActiveNpc(null);
        else if (activeModal) setActiveModal(null);
        else setActiveModal('pause');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, activeModal, activeNpc]);

  const handleContinue = () => {
    soundEngine.unlock();
    soundEngine.playClick();
    const loaded = loadSaveState() ?? createInitialSaveState();
    setSaveState(loaded);
    engineRef.current?.syncFromSave(loaded);
    setActiveModal(null);
    setScreen('playing');
  };

  const handleNewGame = () => {
    soundEngine.unlock();
    soundEngine.playClick();
    clearSaveState();
    const fresh = createInitialSaveState();
    saveGameState(fresh);
    setHasSave(true);
    setSaveState(fresh);
    engineRef.current?.syncFromSave(fresh);
    setActiveModal(null);
    setScreen('playing');
    pushToast('Welcome to SKYBOUND!', 'Chop trees & collect coins to build your island.', 'info');
  };

  const handleUpgradeStructure = (structureId: string) => {
    const st = STRUCTURES.find((s) => s.id === structureId);
    if (!st) return;
    const currentLvl = saveRef.current.structureLevels[structureId] ?? 0;
    const nextTier = st.tiers[currentLvl];
    if (!nextTier || !canAfford(saveRef.current, nextTier.cost)) return;

    soundEngine.playUpgrade();
    applyXpAndUpdate(
      (prev) => ({
        ...prev,
        coins: prev.coins - nextTier.cost.coins,
        wood: prev.wood - nextTier.cost.wood,
        stone: prev.stone - nextTier.cost.stone,
        crystal: prev.crystal - nextTier.cost.crystal,
        structureLevels: {
          ...prev.structureLevels,
          [structureId]: nextTier.level,
        },
        stats: {
          ...prev.stats,
          upgradesPurchased: prev.stats.upgradesPurchased + 1,
        },
      }),
      nextTier.xpReward,
    );
    pushToast(`${st.title} Upgraded!`, `${nextTier.name} (Tier ${nextTier.level})`, 'achievement');
  };

  const handleUnlockIsland = (islandId: string) => {
    const isl = ISLANDS.find((i) => i.id === islandId);
    if (!isl) return;
    if (saveRef.current.unlockedIslands.includes(islandId)) return;
    if (!canAfford(saveRef.current, isl.unlockCost)) return;

    soundEngine.playUnlockIsland();
    applyXpAndUpdate(
      (prev) => ({
        ...prev,
        coins: prev.coins - isl.unlockCost.coins,
        wood: prev.wood - isl.unlockCost.wood,
        stone: prev.stone - isl.unlockCost.stone,
        crystal: prev.crystal - isl.unlockCost.crystal,
        unlockedIslands: [...prev.unlockedIslands, islandId],
      }),
      75,
    );
    pushToast(`Unlocked ${isl.name}!`, 'A new Sky Bridge has appeared!', 'achievement');
  };

  const handleTravelIsland = (islandId: string) => {
    setActiveModal(null);
    engineRef.current?.travelToIsland(islandId);
  };

  const handleClaimAchievement = (achievementId: string) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (!ach || saveRef.current.claimedAchievements.includes(achievementId)) return;
    const { current, target } = ach.check(saveRef.current);
    if (current < target) return;

    soundEngine.playLevelUp();
    applyXpAndUpdate(
      (prev) => ({
        ...prev,
        coins: prev.coins + ach.rewardCoins,
        crystal: prev.crystal + ach.rewardCrystals,
        claimedAchievements: [...prev.claimedAchievements, achievementId],
        stats: {
          ...prev.stats,
          coinsEarned: prev.stats.coinsEarned + ach.rewardCoins,
        },
      }),
      40,
    );
    pushToast(`Achievement Claimed!`, `${ach.title} (+${ach.rewardCoins} Coins)`, 'achievement');
  };

  const handleClaimNpcGift = (npcId: string) => {
    const npc = NPCS.find((n) => n.id === npcId);
    if (!npc || saveRef.current.talkedNpcs.includes(npcId)) return;
    soundEngine.playCoin();
    applyXpAndUpdate(
      (prev) => ({
        ...prev,
        coins: prev.coins + npc.giftCoins,
        talkedNpcs: [...prev.talkedNpcs, npcId],
        stats: {
          ...prev.stats,
          coinsEarned: prev.stats.coinsEarned + npc.giftCoins,
        },
      }),
      20,
    );
    setActiveNpc(null);
    pushToast(`Gift from ${npc.name}`, `+${npc.giftCoins} Sky Coins`, 'gold');
  };

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
    soundEngine.setVolumes(next.musicVolume, next.sfxVolume);
    engineRef.current?.applyQualitySettings(next);
  };

  const handleManualSave = () => {
    soundEngine.playClick();
    if (engineRef.current) {
      const snap = engineRef.current.getPlayerSnapshot();
      const updated: SaveState = {
        ...saveRef.current,
        playerPosition: snap.position,
        playerYaw: snap.yaw,
      };
      setSaveState(updated);
      saveGameState(updated);
      setHasSave(true);
    }
    pushToast('Progress Saved', 'Your floating world is safely stored.', 'info');
    setActiveModal(null);
  };

  const unclaimedAchievementsCount = useMemo(
    () =>
      ACHIEVEMENTS.filter((ach) => {
        if (saveState.claimedAchievements.includes(ach.id)) return false;
        const { current, target } = ach.check(saveState);
        return current >= target;
      }).length,
    [saveState],
  );

  const currentIsland = useMemo(() => {
    if (engineRef.current) return engineRef.current.getIslandNameAtPlayer();
    return ISLANDS[0];
  }, [saveState.playerPosition]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-sky-950">
      {/* Isolated WebGL Container */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full" />

      <OfflineIndicator />

      {screen === 'title' && (
        <TitleScreen
          hasSave={hasSave}
          savedPreview={hasSave ? saveState : null}
          onContinue={handleContinue}
          onNewGame={handleNewGame}
          onOpenSettings={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            setActiveModal('settings');
          }}
        />
      )}

      {screen === 'playing' && (
        <GameHUD
          saveState={saveState}
          currentIsland={currentIsland}
          nearbyPrompt={nearbyPrompt}
          toasts={toasts}
          unclaimedAchievementsCount={unclaimedAchievementsCount}
          onJoystick={(x, y) => engineRef.current?.setJoystick(x, y)}
          onCameraRotate={(dx, dy) => engineRef.current?.rotateCamera(dx, dy)}
          onJump={() => {
            soundEngine.unlock();
            engineRef.current?.triggerJump();
          }}
          onAction={() => {
            soundEngine.unlock();
            engineRef.current?.triggerAction();
          }}
          onOpenModal={(m) => {
            soundEngine.unlock();
            soundEngine.playClick();
            setFocusStructureId(null);
            setFocusIslandId(null);
            setActiveModal(m);
          }}
        />
      )}

      <GameModals
        activeModal={activeModal}
        focusStructureId={focusStructureId}
        focusIslandId={focusIslandId}
        activeNpc={activeNpc}
        saveState={saveState}
        settings={settings}
        onClose={() => {
          soundEngine.playClick();
          setActiveModal(null);
          setActiveNpc(null);
          setFocusStructureId(null);
          setFocusIslandId(null);
        }}
        onOpenModal={(m) => {
          soundEngine.playClick();
          setActiveModal(m);
        }}
        onUpgradeStructure={handleUpgradeStructure}
        onUnlockIsland={handleUnlockIsland}
        onTravelIsland={handleTravelIsland}
        onClaimAchievement={handleClaimAchievement}
        onClaimNpcGift={handleClaimNpcGift}
        onUpdateSettings={handleUpdateSettings}
        onManualSave={handleManualSave}
        onMainMenu={() => {
          soundEngine.playClick();
          handleManualSave();
          setActiveModal(null);
          setActiveNpc(null);
          setScreen('title');
        }}
      />
    </div>
  );
}
