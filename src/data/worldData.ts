import {
  AchievementDef,
  BridgeDef,
  ChestDef,
  CoinSpawnDef,
  GameSettings,
  IslandDef,
  NpcDef,
  ResourceCost,
  ResourceNodeDef,
  SaveState,
  StructureDef,
} from '../types/game';

export const XP_PER_LEVEL_BASE = 60;

export function xpRequiredForLevel(level: number): number {
  return Math.round(XP_PER_LEVEL_BASE * Math.pow(1.28, level - 1));
}

export const ISLANDS: IslandDef[] = [
  {
    id: 'haven',
    name: 'Haven Isle',
    subtitle: 'Peaceful Starter Sanctuary',
    description:
      'Your cozy home island among the clouds. Gather starter timber, build your cabin, and repair the sky bridges.',
    center: [0, 0, 0],
    radius: 13,
    color: '#6ec95b',
    cliffColor: '#9b7b5b',
    accentColor: '#4da844',
    unlockCost: { coins: 0, wood: 0, stone: 0, crystal: 0 },
    parentIslandId: null,
    hasWaterfall: true,
    waterfallAngle: 2.35,
    order: 1,
  },
  {
    id: 'grove',
    name: 'Whispering Grove',
    subtitle: 'Lush Canopy & Waterfall',
    description:
      'An elevated emerald grove bursting with towering pines, blossom trees, and a cascading cloud-waterfall.',
    center: [32, 2.5, -8],
    radius: 12,
    color: '#52bd68',
    cliffColor: '#8d7258',
    accentColor: '#f48fb1',
    unlockCost: { coins: 60, wood: 8, stone: 0, crystal: 0 },
    parentIslandId: 'haven',
    hasWaterfall: true,
    waterfallAngle: 0.75,
    order: 2,
  },
  {
    id: 'quarry',
    name: 'Quarry Crag',
    subtitle: 'Terraced Stone Highlands',
    description:
      'Rich mineral ledges filled with mossy boulders, iron-veined stone, and an ancient blacksmith terrace.',
    center: [-29, 4.5, -14],
    radius: 12.5,
    color: '#88b861',
    cliffColor: '#7a757e',
    accentColor: '#d99b43',
    unlockCost: { coins: 140, wood: 14, stone: 6, crystal: 0 },
    parentIslandId: 'haven',
    hasWaterfall: false,
    order: 3,
  },
  {
    id: 'crystal',
    name: 'Crystal Spire',
    subtitle: 'Luminous Aether Terrace',
    description:
      'A high-altitude sanctuary humming with amethyst and cyan sky-crystals beneath floating lanterns.',
    center: [14, 7.5, -40],
    radius: 12,
    color: '#56b49d',
    cliffColor: '#696484',
    accentColor: '#38bdf8',
    unlockCost: { coins: 260, wood: 18, stone: 22, crystal: 0 },
    parentIslandId: 'grove',
    hasWaterfall: true,
    waterfallAngle: -1.1,
    order: 4,
  },
  {
    id: 'crown',
    name: 'Celestial Crown',
    subtitle: 'Summit of the Sky Archipelago',
    description:
      'The highest floating citadel above the clouds. Restore the Radiant Sky Beacon to unite the archipelago.',
    center: [-18, 11.5, -48],
    radius: 13,
    color: '#7ed388',
    cliffColor: '#8d839b',
    accentColor: '#fbbf24',
    unlockCost: { coins: 480, wood: 26, stone: 30, crystal: 16 },
    parentIslandId: 'crystal',
    hasWaterfall: true,
    waterfallAngle: 2.6,
    order: 5,
  },
];

export const BRIDGES: BridgeDef[] = [
  {
    id: 'bridge_haven_grove',
    fromIslandId: 'haven',
    toIslandId: 'grove',
    width: 2.8,
    style: 'wood',
  },
  {
    id: 'bridge_haven_quarry',
    fromIslandId: 'haven',
    toIslandId: 'quarry',
    width: 2.8,
    style: 'stone',
  },
  {
    id: 'bridge_grove_crystal',
    fromIslandId: 'grove',
    toIslandId: 'crystal',
    width: 2.8,
    style: 'crystal',
  },
  {
    id: 'bridge_crystal_crown',
    fromIslandId: 'crystal',
    toIslandId: 'crown',
    width: 3.1,
    style: 'celestial',
  },
];

export const STRUCTURES: StructureDef[] = [
  {
    id: 'haven_cabin',
    islandId: 'haven',
    type: 'cabin',
    title: 'Homestead Cabin',
    offset: [-3.8, -3.5],
    rotationY: 0.45,
    tiers: [
      {
        level: 1,
        name: 'Explorer Tent',
        description: 'A cozy canvas camp with a warm lantern.',
        cost: { coins: 25, wood: 4, stone: 0, crystal: 0 },
        coinBonusPerMin: 12,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 0,
        xpReward: 25,
      },
      {
        level: 2,
        name: 'Timber Cottage',
        description: 'A sturdy wooden cabin with stone chimney.',
        cost: { coins: 75, wood: 10, stone: 6, crystal: 0 },
        coinBonusPerMin: 30,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 1,
        xpReward: 50,
      },
      {
        level: 3,
        name: 'Grand Sky Villa',
        description: 'Two-story manor with sky balcony & pennant.',
        cost: { coins: 180, wood: 18, stone: 14, crystal: 4 },
        coinBonusPerMin: 65,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 1,
        xpReward: 95,
      },
    ],
  },
  {
    id: 'haven_windmill',
    islandId: 'haven',
    type: 'windmill',
    title: 'Breeze Windmill',
    offset: [4.2, -5.2],
    rotationY: -0.4,
    tiers: [
      {
        level: 1,
        name: 'Wind Vane Post',
        description: 'Harnesses gentle updrafts for steady coins.',
        cost: { coins: 35, wood: 5, stone: 2, crystal: 0 },
        coinBonusPerMin: 18,
        woodBonusPerMin: 1,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 0,
        xpReward: 30,
      },
      {
        level: 2,
        name: 'Cloud Sail Mill',
        description: 'Spinning canvas sails generate coins & timber.',
        cost: { coins: 105, wood: 12, stone: 8, crystal: 0 },
        coinBonusPerMin: 42,
        woodBonusPerMin: 2,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 0,
        xpReward: 60,
      },
      {
        level: 3,
        name: 'Zephyr Tower',
        description: 'Tall stone tower powering the whole sanctuary.',
        cost: { coins: 220, wood: 20, stone: 16, crystal: 6 },
        coinBonusPerMin: 85,
        woodBonusPerMin: 4,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 1,
        xpReward: 110,
      },
    ],
  },
  {
    id: 'grove_lodge',
    islandId: 'grove',
    type: 'lodge',
    title: 'Timber Lodge',
    offset: [-3.2, -2.8],
    rotationY: 0.6,
    tiers: [
      {
        level: 1,
        name: 'Sawhorse Shed',
        description: 'Processes grove timber automatically.',
        cost: { coins: 55, wood: 8, stone: 2, crystal: 0 },
        coinBonusPerMin: 20,
        woodBonusPerMin: 3,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 0,
        xpReward: 40,
      },
      {
        level: 2,
        name: 'Forester Workshop',
        description: 'Boosts axe power and passive wood yield.',
        cost: { coins: 130, wood: 16, stone: 10, crystal: 0 },
        coinBonusPerMin: 48,
        woodBonusPerMin: 6,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 1,
        xpReward: 75,
      },
      {
        level: 3,
        name: 'Sylvan Guildhall',
        description: 'Ornate blossom-roofed timber hall.',
        cost: { coins: 260, wood: 26, stone: 18, crystal: 6 },
        coinBonusPerMin: 95,
        woodBonusPerMin: 10,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 1,
        xpReward: 130,
      },
    ],
  },
  {
    id: 'grove_treehouse',
    islandId: 'grove',
    type: 'treehouse',
    title: 'Canopy Treehouse',
    offset: [4.2, 3.6],
    rotationY: -0.9,
    tiers: [
      {
        level: 1,
        name: 'Lookout Perch',
        description: 'Wooden deck built around an ancient trunk.',
        cost: { coins: 65, wood: 10, stone: 0, crystal: 0 },
        coinBonusPerMin: 26,
        woodBonusPerMin: 2,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 0,
        xpReward: 45,
      },
      {
        level: 2,
        name: 'Lantern Loft',
        description: 'Hanging walkway and glowing lanterns.',
        cost: { coins: 145, wood: 18, stone: 8, crystal: 2 },
        coinBonusPerMin: 56,
        woodBonusPerMin: 4,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 0,
        xpReward: 85,
      },
      {
        level: 3,
        name: 'Elder Sanctuary',
        description: 'Twin-tiered canopy spire bathed in golden light.',
        cost: { coins: 290, wood: 28, stone: 16, crystal: 8 },
        coinBonusPerMin: 110,
        woodBonusPerMin: 7,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 1,
        xpReward: 140,
      },
    ],
  },
  {
    id: 'quarry_forge',
    islandId: 'quarry',
    type: 'forge',
    title: 'Skyward Forge',
    offset: [-3.5, 2.2],
    rotationY: 0.7,
    tiers: [
      {
        level: 1,
        name: 'Stone Hearth',
        description: 'Refines ore and sharpens gathering tools.',
        cost: { coins: 90, wood: 8, stone: 8, crystal: 0 },
        coinBonusPerMin: 30,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 3,
        gatherPowerBonus: 1,
        xpReward: 55,
      },
      {
        level: 2,
        name: 'Artisan Smelter',
        description: 'Glowing furnace with anvil & stone output.',
        cost: { coins: 190, wood: 14, stone: 18, crystal: 4 },
        coinBonusPerMin: 68,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 6,
        gatherPowerBonus: 1,
        xpReward: 95,
      },
      {
        level: 3,
        name: 'Masterwork Foundry',
        description: 'Grand twin-chimney forge for sky relics.',
        cost: { coins: 340, wood: 22, stone: 28, crystal: 10 },
        coinBonusPerMin: 130,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 10,
        gatherPowerBonus: 2,
        xpReward: 160,
      },
    ],
  },
  {
    id: 'quarry_derrick',
    islandId: 'quarry',
    type: 'derrick',
    title: 'Quarry Crane',
    offset: [4.2, -3.5],
    rotationY: -0.6,
    tiers: [
      {
        level: 1,
        name: 'Timber Hoist',
        description: 'Automates stone extraction from the crag.',
        cost: { coins: 85, wood: 10, stone: 6, crystal: 0 },
        coinBonusPerMin: 24,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 4,
        gatherPowerBonus: 0,
        xpReward: 50,
      },
      {
        level: 2,
        name: 'Counterweight Rig',
        description: 'Heavy stone winch doubling quarry income.',
        cost: { coins: 175, wood: 16, stone: 16, crystal: 2 },
        coinBonusPerMin: 55,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 8,
        gatherPowerBonus: 0,
        xpReward: 90,
      },
      {
        level: 3,
        name: 'Gilded Extractor',
        description: 'Crystal-powered crane with high yields.',
        cost: { coins: 310, wood: 22, stone: 26, crystal: 8 },
        coinBonusPerMin: 115,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 14,
        gatherPowerBonus: 1,
        xpReward: 145,
      },
    ],
  },
  {
    id: 'crystal_observatory',
    islandId: 'crystal',
    type: 'observatory',
    title: 'Aether Observatory',
    offset: [-3.4, -3.2],
    rotationY: 0.4,
    tiers: [
      {
        level: 1,
        name: 'Starlight Pedestal',
        description: 'Maps the sky currents and boosts coin flow.',
        cost: { coins: 160, wood: 12, stone: 14, crystal: 4 },
        coinBonusPerMin: 55,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 0,
        xpReward: 80,
      },
      {
        level: 2,
        name: 'Brass Telescope Dome',
        description: 'Rotating copper dome tuned to crystal resonance.',
        cost: { coins: 290, wood: 18, stone: 22, crystal: 10 },
        coinBonusPerMin: 110,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 1,
        xpReward: 135,
      },
      {
        level: 3,
        name: 'Astral Orrery Tower',
        description: 'Spinning golden rings orbit a prism spire.',
        cost: { coins: 460, wood: 24, stone: 30, crystal: 18 },
        coinBonusPerMin: 200,
        woodBonusPerMin: 0,
        stoneBonusPerMin: 0,
        gatherPowerBonus: 2,
        xpReward: 210,
      },
    ],
  },
  {
    id: 'crown_beacon',
    islandId: 'crown',
    type: 'beacon',
    title: 'Celestial Sky Beacon',
    offset: [0, -2.5],
    rotationY: 0,
    tiers: [
      {
        level: 1,
        name: 'Restored Plinth',
        description: 'Awakens the ancient heart of Celestial Crown.',
        cost: { coins: 320, wood: 20, stone: 24, crystal: 12 },
        coinBonusPerMin: 120,
        woodBonusPerMin: 4,
        stoneBonusPerMin: 4,
        gatherPowerBonus: 1,
        xpReward: 160,
      },
      {
        level: 2,
        name: 'Sunlit Sanctuary',
        description: 'Golden pillars channel skylight across the clouds.',
        cost: { coins: 520, wood: 28, stone: 34, crystal: 20 },
        coinBonusPerMin: 240,
        woodBonusPerMin: 6,
        stoneBonusPerMin: 6,
        gatherPowerBonus: 2,
        xpReward: 240,
      },
      {
        level: 3,
        name: 'Radiant Sky Spire',
        description: 'Monumental floating beacon crowning the world!',
        cost: { coins: 800, wood: 36, stone: 44, crystal: 30 },
        coinBonusPerMin: 450,
        woodBonusPerMin: 10,
        stoneBonusPerMin: 10,
        gatherPowerBonus: 3,
        xpReward: 400,
      },
    ],
  },
];

export const RESOURCE_NODES: ResourceNodeDef[] = [
  // Haven Isle (starter trees, mossy rocks)
  { id: 'hav_pine_1', islandId: 'haven', kind: 'pine', resourceType: 'wood', offset: [-7.5, 2.5], scale: 1.05, yieldAmount: 3, coinReward: 6, xpReward: 12, respawnSeconds: 16, maxHp: 2 },
  { id: 'hav_pine_2', islandId: 'haven', kind: 'pine', resourceType: 'wood', offset: [-6.8, 6.2], scale: 0.9, yieldAmount: 3, coinReward: 6, xpReward: 12, respawnSeconds: 16, maxHp: 2 },
  { id: 'hav_oak_1', islandId: 'haven', kind: 'oak', resourceType: 'wood', offset: [6.4, 4.8], scale: 1.0, yieldAmount: 3, coinReward: 7, xpReward: 12, respawnSeconds: 16, maxHp: 2 },
  { id: 'hav_pine_3', islandId: 'haven', kind: 'pine', resourceType: 'wood', offset: [1.5, -8.2], scale: 1.1, yieldAmount: 3, coinReward: 6, xpReward: 12, respawnSeconds: 16, maxHp: 2 },
  { id: 'hav_rock_1', islandId: 'haven', kind: 'rock', resourceType: 'stone', offset: [-2.2, 7.6], scale: 1.0, yieldAmount: 2, coinReward: 8, xpReward: 14, respawnSeconds: 20, maxHp: 2 },
  { id: 'hav_rock_2', islandId: 'haven', kind: 'rock', resourceType: 'stone', offset: [7.8, 0.8], scale: 0.92, yieldAmount: 2, coinReward: 8, xpReward: 14, respawnSeconds: 20, maxHp: 2 },

  // Whispering Grove (lush timber & blossoms + stones)
  { id: 'grv_blossom_1', islandId: 'grove', kind: 'blossom', resourceType: 'wood', offset: [-6.4, 3.6], scale: 1.12, yieldAmount: 4, coinReward: 11, xpReward: 18, respawnSeconds: 18, maxHp: 3 },
  { id: 'grv_oak_1', islandId: 'grove', kind: 'oak', resourceType: 'wood', offset: [0.4, -7.2], scale: 1.15, yieldAmount: 4, coinReward: 10, xpReward: 18, respawnSeconds: 18, maxHp: 3 },
  { id: 'grv_pine_1', islandId: 'grove', kind: 'pine', resourceType: 'wood', offset: [6.5, -4.8], scale: 1.05, yieldAmount: 4, coinReward: 10, xpReward: 18, respawnSeconds: 18, maxHp: 3 },
  { id: 'grv_blossom_2', islandId: 'grove', kind: 'blossom', resourceType: 'wood', offset: [-1.2, 6.8], scale: 1.0, yieldAmount: 5, coinReward: 12, xpReward: 20, respawnSeconds: 20, maxHp: 3 },
  { id: 'grv_rock_1', islandId: 'grove', kind: 'rock', resourceType: 'stone', offset: [7.2, 0.2], scale: 1.0, yieldAmount: 3, coinReward: 11, xpReward: 18, respawnSeconds: 20, maxHp: 3 },

  // Quarry Crag (high-value stone, iron rocks & sturdy pines)
  { id: 'qry_iron_1', islandId: 'quarry', kind: 'ironRock', resourceType: 'stone', offset: [-6.8, -3.6], scale: 1.15, yieldAmount: 5, coinReward: 16, xpReward: 24, respawnSeconds: 20, maxHp: 4 },
  { id: 'qry_iron_2', islandId: 'quarry', kind: 'ironRock', resourceType: 'stone', offset: [0.5, -7.4], scale: 1.1, yieldAmount: 5, coinReward: 16, xpReward: 24, respawnSeconds: 20, maxHp: 4 },
  { id: 'qry_rock_1', islandId: 'quarry', kind: 'rock', resourceType: 'stone', offset: [2.4, 6.6], scale: 1.05, yieldAmount: 4, coinReward: 14, xpReward: 20, respawnSeconds: 18, maxHp: 3 },
  { id: 'qry_rock_2', islandId: 'quarry', kind: 'rock', resourceType: 'stone', offset: [-5.5, 6.8], scale: 1.0, yieldAmount: 4, coinReward: 14, xpReward: 20, respawnSeconds: 18, maxHp: 3 },
  { id: 'qry_pine_1', islandId: 'quarry', kind: 'pine', resourceType: 'wood', offset: [7.4, 1.5], scale: 1.0, yieldAmount: 4, coinReward: 12, xpReward: 18, respawnSeconds: 18, maxHp: 3 },

  // Crystal Spire (crystals + iron stone)
  { id: 'cry_1', islandId: 'crystal', kind: 'crystal', resourceType: 'crystal', offset: [-6.5, 2.8], scale: 1.05, yieldAmount: 3, coinReward: 22, xpReward: 30, respawnSeconds: 22, maxHp: 4 },
  { id: 'cry_2', islandId: 'crystal', kind: 'crystal', resourceType: 'crystal', offset: [3.6, -6.8], scale: 1.15, yieldAmount: 3, coinReward: 22, xpReward: 30, respawnSeconds: 22, maxHp: 4 },
  { id: 'cry_3', islandId: 'crystal', kind: 'crystal', resourceType: 'crystal', offset: [6.8, 3.2], scale: 1.0, yieldAmount: 3, coinReward: 22, xpReward: 30, respawnSeconds: 22, maxHp: 4 },
  { id: 'cry_rock_1', islandId: 'crystal', kind: 'ironRock', resourceType: 'stone', offset: [-1.5, 6.8], scale: 1.0, yieldAmount: 5, coinReward: 18, xpReward: 24, respawnSeconds: 20, maxHp: 4 },
  { id: 'cry_blossom_1', islandId: 'crystal', kind: 'blossom', resourceType: 'wood', offset: [2.2, 7.2], scale: 0.95, yieldAmount: 5, coinReward: 15, xpReward: 22, respawnSeconds: 20, maxHp: 3 },

  // Celestial Crown (golden crystals & high-yield nodes)
  { id: 'crn_gold_1', islandId: 'crown', kind: 'goldCrystal', resourceType: 'crystal', offset: [-7.2, -3.5], scale: 1.2, yieldAmount: 5, coinReward: 36, xpReward: 45, respawnSeconds: 22, maxHp: 5 },
  { id: 'crn_gold_2', islandId: 'crown', kind: 'goldCrystal', resourceType: 'crystal', offset: [7.2, -3.5], scale: 1.2, yieldAmount: 5, coinReward: 36, xpReward: 45, respawnSeconds: 22, maxHp: 5 },
  { id: 'crn_cry_1', islandId: 'crown', kind: 'crystal', resourceType: 'crystal', offset: [-5.6, 5.8], scale: 1.1, yieldAmount: 4, coinReward: 28, xpReward: 35, respawnSeconds: 20, maxHp: 4 },
  { id: 'crn_iron_1', islandId: 'crown', kind: 'ironRock', resourceType: 'stone', offset: [5.6, 5.8], scale: 1.1, yieldAmount: 6, coinReward: 24, xpReward: 30, respawnSeconds: 20, maxHp: 4 },
  { id: 'crn_blossom_1', islandId: 'crown', kind: 'blossom', resourceType: 'wood', offset: [0, 7.8], scale: 1.15, yieldAmount: 6, coinReward: 20, xpReward: 26, respawnSeconds: 18, maxHp: 3 },
];

export const COIN_SPAWNS: CoinSpawnDef[] = [
  // Haven starter trail
  { id: 'coin_h1', islandId: 'haven', offset: [2.2, 2.2], value: 5 },
  { id: 'coin_h2', islandId: 'haven', offset: [-3.2, 1.5], value: 5 },
  { id: 'coin_h3', islandId: 'haven', offset: [0.5, -3.2], value: 5 },
  { id: 'coin_h4', islandId: 'haven', offset: [4.8, 1.2], value: 8 },
  { id: 'coin_h5', islandId: 'haven', offset: [-4.5, -7.2], value: 10 },
  // Grove
  { id: 'coin_g1', islandId: 'grove', offset: [-2.5, 1.5], value: 12 },
  { id: 'coin_g2', islandId: 'grove', offset: [2.8, -2.2], value: 12 },
  { id: 'coin_g3', islandId: 'grove', offset: [0, 4.2], value: 15 },
  // Quarry
  { id: 'coin_q1', islandId: 'quarry', offset: [-1.8, -2.2], value: 16 },
  { id: 'coin_q2', islandId: 'quarry', offset: [2.4, 2.2], value: 16 },
  { id: 'coin_q3', islandId: 'quarry', offset: [-6.8, 2.5], value: 20 },
  // Crystal
  { id: 'coin_c1', islandId: 'crystal', offset: [-2.5, 0.5], value: 22 },
  { id: 'coin_c2', islandId: 'crystal', offset: [2.8, 1.5], value: 22 },
  { id: 'coin_c3', islandId: 'crystal', offset: [0, -5.5], value: 28 },
  // Crown
  { id: 'coin_r1', islandId: 'crown', offset: [-3.8, 2.2], value: 35 },
  { id: 'coin_r2', islandId: 'crown', offset: [3.8, 2.2], value: 35 },
  { id: 'coin_r3', islandId: 'crown', offset: [0, -7.5], value: 50 },
];

export const CHESTS: ChestDef[] = [
  {
    id: 'chest_haven',
    islandId: 'haven',
    name: 'Cliffside Supply Chest',
    offset: [-7.8, -5.8],
    rotationY: 0.7,
    rewards: { coins: 35, wood: 5, stone: 3, crystal: 0, xp: 35 },
  },
  {
    id: 'chest_grove',
    islandId: 'grove',
    name: 'Waterfall Hollow Chest',
    offset: [5.4, 6.2],
    rotationY: -2.2,
    rewards: { coins: 75, wood: 10, stone: 5, crystal: 2, xp: 60 },
  },
  {
    id: 'chest_quarry',
    islandId: 'quarry',
    name: 'Miner Cache Chest',
    offset: [-7.6, 1.6],
    rotationY: 1.2,
    rewards: { coins: 120, wood: 8, stone: 14, crystal: 4, xp: 85 },
  },
  {
    id: 'chest_crystal',
    islandId: 'crystal',
    name: 'Prism Archway Chest',
    offset: [-6.2, -5.8],
    rotationY: 0.5,
    rewards: { coins: 200, wood: 10, stone: 12, crystal: 10, xp: 120 },
  },
  {
    id: 'chest_crown',
    islandId: 'crown',
    name: 'Royal Sky Vault',
    offset: [0, 5.2],
    rotationY: 3.14,
    rewards: { coins: 400, wood: 20, stone: 20, crystal: 18, xp: 220 },
  },
];

export const NPCS: NpcDef[] = [
  {
    id: 'npc_pip',
    islandId: 'haven',
    name: 'Elder Pip',
    role: 'Sky Cartographer',
    offset: [-1.8, 1.8],
    rotationY: 0.5,
    shirtColor: '#f59e0b',
    hatColor: '#78350f',
    greeting:
      'Welcome to Haven Isle, explorer! Chop trees, gather stones, and build your Homestead Cabin to earn passive sky coins.',
    questHint:
      'Once you gather 60 Coins and 8 Wood, step to the eastern bridge post or open the Islands menu to unlock Whispering Grove!',
    giftCoins: 20,
  },
  {
    id: 'npc_bram',
    islandId: 'grove',
    name: 'Forester Bram',
    role: 'Canopy Keeper',
    offset: [-4.8, -0.4],
    rotationY: 1.1,
    shirtColor: '#10b981',
    hatColor: '#065f46',
    greeting:
      'The Whispering Grove sings when the breeze hits the blossom trees! Build the Timber Lodge here for steady wood.',
    questHint:
      'Check behind the waterfall ridge for a hidden treasure chest, then prepare stone from Quarry Crag to reach Crystal Spire!',
    giftCoins: 35,
  },
  {
    id: 'npc_tala',
    islandId: 'quarry',
    name: 'Mason Tala',
    role: 'Master Smith',
    offset: [-1.2, -1.6],
    rotationY: 0.2,
    shirtColor: '#ef4444',
    hatColor: '#475569',
    greeting:
      'Nothing beats solid Quarry Crag stone! Upgrade the Skyward Forge and every swing of your tool will harvest more resources.',
    questHint:
      'Use your extra stone to build the bridge from Whispering Grove up to Crystal Spire!',
    giftCoins: 50,
  },
  {
    id: 'npc_lyra',
    islandId: 'crystal',
    name: 'Astronomer Lyra',
    role: 'Aether Scholar',
    offset: [2.2, 0.2],
    rotationY: -0.9,
    shirtColor: '#6366f1',
    hatColor: '#312e81',
    greeting:
      'The sky crystals on this spire hum with starlight. Upgrade the Aether Observatory to boost your coin harmony!',
    questHint:
      'Gather 16 Crystals and climb the final celestial bridge to restore the Celestial Crown!',
    giftCoins: 80,
  },
  {
    id: 'npc_sol',
    islandId: 'crown',
    name: 'Guardian Sol',
    role: 'Keeper of the Crown',
    offset: [-3.2, -0.5],
    rotationY: 0.8,
    shirtColor: '#fbbf24',
    hatColor: '#92400e',
    greeting:
      'You made it to Celestial Crown! Restore the Sky Beacon at the center of the plaza to bathe the entire archipelago in golden light.',
    questHint:
      'Even after restoring the Radiant Sky Spire, keep exploring, maxing every structure, and claiming all achievements!',
    giftCoins: 150,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_wood',
    title: 'Timber Pioneer',
    description: 'Collect 10 Wood from floating island trees.',
    rewardCoins: 30,
    rewardCrystals: 0,
    check: (s) => ({ current: Math.min(s.stats.woodCollected, 10), target: 10 }),
  },
  {
    id: 'ach_builder',
    title: 'Sky Architect',
    description: 'Purchase 3 structure upgrades.',
    rewardCoins: 60,
    rewardCrystals: 2,
    check: (s) => ({ current: Math.min(s.stats.upgradesPurchased, 3), target: 3 }),
  },
  {
    id: 'ach_explorer_3',
    title: 'Cloud Hopper',
    description: 'Unlock 3 floating islands.',
    rewardCoins: 100,
    rewardCrystals: 3,
    check: (s) => ({ current: Math.min(s.unlockedIslands.length, 3), target: 3 }),
  },
  {
    id: 'ach_treasure_hunter',
    title: 'Treasure Seeker',
    description: 'Open 3 hidden treasure chests.',
    rewardCoins: 120,
    rewardCrystals: 5,
    check: (s) => ({ current: Math.min(s.stats.chestsOpened, 3), target: 3 }),
  },
  {
    id: 'ach_quarry_master',
    title: 'Stone Carver',
    description: 'Collect 40 Stone across the highlands.',
    rewardCoins: 140,
    rewardCrystals: 4,
    check: (s) => ({ current: Math.min(s.stats.stoneCollected, 40), target: 40 }),
  },
  {
    id: 'ach_crystal_weaver',
    title: 'Aether Collector',
    description: 'Harvest 20 Sky Crystals.',
    rewardCoins: 200,
    rewardCrystals: 8,
    check: (s) => ({ current: Math.min(s.stats.crystalsCollected, 20), target: 20 }),
  },
  {
    id: 'ach_all_islands',
    title: 'Master of the Skies',
    description: 'Unlock all 5 floating islands.',
    rewardCoins: 300,
    rewardCrystals: 12,
    check: (s) => ({ current: Math.min(s.unlockedIslands.length, 5), target: 5 }),
  },
  {
    id: 'ach_sky_beacon',
    title: 'Radiant World',
    description: 'Upgrade the Celestial Sky Beacon to Tier 3.',
    rewardCoins: 500,
    rewardCrystals: 25,
    check: (s) => ({ current: Math.min(s.structureLevels['crown_beacon'] ?? 0, 3), target: 3 }),
  },
];

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.45,
  sfxVolume: 0.75,
  graphicsQuality: 'high',
  cameraSensitivity: 1.0,
  invertCameraY: false,
};

export function createInitialSaveState(): SaveState {
  return {
    version: 1,
    playerPosition: [0, 0, 4.5],
    playerYaw: Math.PI,
    coins: 20,
    wood: 0,
    stone: 0,
    crystal: 0,
    xp: 0,
    level: 1,
    unlockedIslands: ['haven'],
    structureLevels: {},
    openedChests: [],
    talkedNpcs: [],
    claimedAchievements: [],
    stats: {
      woodCollected: 0,
      stoneCollected: 0,
      crystalsCollected: 0,
      coinsEarned: 20,
      upgradesPurchased: 0,
      chestsOpened: 0,
      jumps: 0,
    },
    lastSavedAt: Date.now(),
  };
}

export function canAfford(state: SaveState, cost: ResourceCost): boolean {
  return (
    state.coins >= cost.coins &&
    state.wood >= cost.wood &&
    state.stone >= cost.stone &&
    state.crystal >= cost.crystal
  );
}

export function computeEconomyBonuses(state: SaveState) {
  let coinsPerMin = 0;
  let woodPerMin = 0;
  let stonePerMin = 0;
  let gatherPower = 1;

  for (const s of STRUCTURES) {
    const lvl = state.structureLevels[s.id] ?? 0;
    for (let i = 0; i < lvl && i < s.tiers.length; i++) {
      const tier = s.tiers[i];
      coinsPerMin += tier.coinBonusPerMin;
      woodPerMin += tier.woodBonusPerMin;
      stonePerMin += tier.stoneBonusPerMin;
      gatherPower += tier.gatherPowerBonus;
    }
  }

  return { coinsPerMin, woodPerMin, stonePerMin, gatherPower };
}
