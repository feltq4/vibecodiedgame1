import { createInitialSaveState, DEFAULT_SETTINGS, ISLANDS } from '../data/worldData';
import { GameSettings, SaveState } from '../types/game';

const SAVE_KEY = 'skybound_save_v1';
const SAVE_BACKUP_KEY = 'skybound_save_v1_backup';
const SETTINGS_KEY = 'skybound_settings_v1';

function isValidSave(data: unknown): data is SaveState {
  if (!data || typeof data !== 'object') return false;
  const s = data as Partial<SaveState>;
  return (
    typeof s.coins === 'number' &&
    typeof s.wood === 'number' &&
    typeof s.stone === 'number' &&
    typeof s.crystal === 'number' &&
    typeof s.level === 'number' &&
    Array.isArray(s.unlockedIslands) &&
    s.unlockedIslands.length > 0 &&
    Array.isArray(s.playerPosition) &&
    s.playerPosition.length === 3
  );
}

function sanitizeSave(raw: SaveState): SaveState {
  const base = createInitialSaveState();
  const merged: SaveState = {
    ...base,
    ...raw,
    unlockedIslands: raw.unlockedIslands.includes('haven')
      ? raw.unlockedIslands
      : ['haven', ...raw.unlockedIslands],
    structureLevels: { ...raw.structureLevels },
    openedChests: Array.isArray(raw.openedChests) ? raw.openedChests : [],
    talkedNpcs: Array.isArray(raw.talkedNpcs) ? raw.talkedNpcs : [],
    claimedAchievements: Array.isArray(raw.claimedAchievements) ? raw.claimedAchievements : [],
    stats: { ...base.stats, ...(raw.stats || {}) },
  };

  // Validate player position so player never spawns in an impossible void
  const [px, py, pz] = merged.playerPosition;
  if (!Number.isFinite(px) || !Number.isFinite(py) || !Number.isFinite(pz) || py < -10 || py > 60) {
    merged.playerPosition = [0, 0, 4.5];
  } else {
    // Check if near any unlocked island; if far outside all unlocked islands, snap to last unlocked island
    const nearAny = merged.unlockedIslands.some((id) => {
      const isl = ISLANDS.find((i) => i.id === id);
      if (!isl) return false;
      const dx = px - isl.center[0];
      const dz = pz - isl.center[2];
      return Math.hypot(dx, dz) <= isl.radius + 8;
    });
    if (!nearAny) {
      merged.playerPosition = [0, 0, 4.5];
    }
  }

  return merged;
}

export function hasSavedGame(): boolean {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(SAVE_BACKUP_KEY);
    if (!raw) return false;
    return isValidSave(JSON.parse(raw));
  } catch {
    return false;
  }
}

export function loadSaveState(): SaveState | null {
  try {
    const primary = localStorage.getItem(SAVE_KEY);
    if (primary) {
      const parsed = JSON.parse(primary);
      if (isValidSave(parsed)) {
        return sanitizeSave(parsed);
      }
    }
  } catch {
    // Fall through to backup
  }

  try {
    const backup = localStorage.getItem(SAVE_BACKUP_KEY);
    if (backup) {
      const parsed = JSON.parse(backup);
      if (isValidSave(parsed)) {
        return sanitizeSave(parsed);
      }
    }
  } catch {
    // Ignore corrupted backup
  }

  return null;
}

export function saveGameState(state: SaveState): boolean {
  try {
    const payload: SaveState = {
      ...state,
      lastSavedAt: Date.now(),
    };
    const serialized = JSON.stringify(payload);
    // Keep previous primary in backup before overwriting
    const previous = localStorage.getItem(SAVE_KEY);
    if (previous) {
      localStorage.setItem(SAVE_BACKUP_KEY, previous);
    }
    localStorage.setItem(SAVE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

export function clearSaveState(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(SAVE_BACKUP_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
