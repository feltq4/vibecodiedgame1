export type ResourceType = 'wood' | 'stone' | 'crystal';

export type GraphicsQuality = 'high' | 'low';

export interface ResourceCost {
  coins: number;
  wood: number;
  stone: number;
  crystal: number;
}

export interface IslandDef {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  center: [number, number, number];
  radius: number;
  color: string;
  cliffColor: string;
  accentColor: string;
  unlockCost: ResourceCost;
  parentIslandId: string | null;
  hasWaterfall?: boolean;
  waterfallAngle?: number;
  order: number;
}

export interface BridgeDef {
  id: string;
  fromIslandId: string;
  toIslandId: string;
  width: number;
  style: 'wood' | 'stone' | 'crystal' | 'celestial';
}

export interface StructureTierDef {
  level: number;
  name: string;
  description: string;
  cost: ResourceCost;
  coinBonusPerMin: number;
  woodBonusPerMin: number;
  stoneBonusPerMin: number;
  gatherPowerBonus: number;
  xpReward: number;
}

export interface StructureDef {
  id: string;
  islandId: string;
  type: 'cabin' | 'mill' | 'windmill' | 'lodge' | 'treehouse' | 'derrick' | 'forge' | 'observatory' | 'conduit' | 'beacon';
  title: string;
  offset: [number, number]; // local x, z relative to island center
  rotationY: number;
  tiers: StructureTierDef[];
}

export interface ResourceNodeDef {
  id: string;
  islandId: string;
  kind: 'pine' | 'oak' | 'blossom' | 'rock' | 'ironRock' | 'crystal' | 'goldCrystal';
  resourceType: ResourceType;
  offset: [number, number];
  scale: number;
  yieldAmount: number;
  coinReward: number;
  xpReward: number;
  respawnSeconds: number;
  maxHp: number;
}

export interface CoinSpawnDef {
  id: string;
  islandId: string;
  offset: [number, number];
  value: number;
}

export interface ChestDef {
  id: string;
  islandId: string;
  name: string;
  offset: [number, number];
  rotationY: number;
  rewards: ResourceCost & { xp: number };
}

export interface NpcDef {
  id: string;
  islandId: string;
  name: string;
  role: string;
  offset: [number, number];
  rotationY: number;
  shirtColor: string;
  hatColor: string;
  greeting: string;
  questHint: string;
  giftCoins: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardCrystals: number;
  check: (state: SaveState) => { current: number; target: number };
}

export interface GameSettings {
  musicVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  graphicsQuality: GraphicsQuality;
  cameraSensitivity: number; // 0.4 to 2.0
  invertCameraY: boolean;
}

export interface SaveState {
  version: number;
  playerPosition: [number, number, number];
  playerYaw: number;
  coins: number;
  wood: number;
  stone: number;
  crystal: number;
  xp: number;
  level: number;
  unlockedIslands: string[];
  structureLevels: Record<string, number>;
  openedChests: string[];
  talkedNpcs: string[];
  claimedAchievements: string[];
  stats: {
    woodCollected: number;
    stoneCollected: number;
    crystalsCollected: number;
    coinsEarned: number;
    upgradesPurchased: number;
    chestsOpened: number;
    jumps: number;
  };
  lastSavedAt: number;
}

export interface NearbyPrompt {
  id: string;
  kind: 'resource' | 'chest' | 'npc' | 'structure' | 'bridge';
  label: string;
  sublabel?: string;
  canAct: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'gold' | 'wood' | 'stone' | 'crystal' | 'level' | 'achievement' | 'info';
}
