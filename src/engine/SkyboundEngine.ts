import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import {
  BRIDGES,
  CHESTS,
  COIN_SPAWNS,
  computeEconomyBonuses,
  ISLANDS,
  NPCS,
  RESOURCE_NODES,
  STRUCTURES,
} from '../data/worldData';
import {
  GameSettings,
  IslandDef,
  NearbyPrompt,
  NpcDef,
  ResourceType,
  SaveState,
} from '../types/game';
import {
  buildStructureVisual,
  createBridgeMesh,
  createChestModel,
  createCoinModel,
  createFloatingIslandMesh,
  createNpcModel,
  createPlayerModel,
  createResourceNodeModel,
  PlayerRig,
} from './models';
import { createProceduralTextures, ProceduralTextures } from './textures';

export interface EngineCallbacks {
  onSaveStateChange: (nextState: SaveState) => void;
  onPromptChange: (prompt: NearbyPrompt | null) => void;
  onToast: (title: string, subtitle?: string, tone?: 'gold' | 'wood' | 'stone' | 'crystal' | 'level' | 'achievement' | 'info') => void;
  onOpenNpc: (npc: NpcDef) => void;
  onOpenStructure: (structureId: string) => void;
  onOpenIslandUnlock: (islandId: string) => void;
  onResourceCollected: (type: ResourceType, amount: number, coins: number, xp: number) => void;
  onCoinCollected: (amount: number) => void;
  onChestOpened: (chestId: string) => void;
}

interface ResourceRuntime {
  id: string;
  islandId: string;
  kind: string;
  resourceType: ResourceType;
  worldPos: THREE.Vector3;
  group: THREE.Group;
  hp: number;
  maxHp: number;
  yieldAmount: number;
  coinReward: number;
  xpReward: number;
  respawnSeconds: number;
  respawnTimer: number;
  wobbleTimer: number;
  baseScale: number;
}

interface CoinRuntime {
  id: string;
  islandId: string;
  worldPos: THREE.Vector3;
  group: THREE.Group;
  value: number;
  active: boolean;
  respawnTimer: number;
  phase: number;
}

interface ChestRuntime {
  id: string;
  islandId: string;
  name: string;
  worldPos: THREE.Vector3;
  group: THREE.Group;
  lid: THREE.Group;
  opened: boolean;
  openAnim: number;
}

interface NpcRuntime {
  def: NpcDef;
  worldPos: THREE.Vector3;
  group: THREE.Group;
  marker: THREE.Group;
}

interface StructureRuntime {
  id: string;
  islandId: string;
  title: string;
  worldPos: THREE.Vector3;
  rotationY: number;
  group: THREE.Group;
  spinner?: THREE.Object3D;
  currentTier: number;
}

interface BridgeGateRuntime {
  bridgeId: string;
  fromIslandId: string;
  toIslandId: string;
  toIslandName: string;
  gatePos: THREE.Vector3;
  ringMesh: THREE.Group;
}

interface ParticleItem {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  active: boolean;
}

interface CloudCluster {
  group: THREE.Group;
  speed: number;
  baseY: number;
  phase: number;
}

// Module-level reusable math helpers (zero GC inside animation loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export class SkyboundEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextures;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private skyMat: THREE.ShaderMaterial | null = null;

  private playerRig: PlayerRig;
  private playerPos = new THREE.Vector3(0, 0, 4.5);
  private playerVel = new THREE.Vector3(0, 0, 0);
  private playerYaw = Math.PI;
  private lastSafePos = new THREE.Vector3(0, 0, 4.5);
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private squashY = 1;
  private swingTimer = 0;
  private walkCycle = 0;

  private camYaw = 0;
  private camPitch = 0.42;
  private camDist = 11.5;

  private joyX = 0;
  private joyY = 0;
  private heldKeys = new Set<string>();
  private mode: 'title' | 'playing' | 'paused' = 'title';
  private settings: GameSettings;
  private saveState: SaveState;

  private islandGroups = new Map<string, THREE.Group>();
  private bridgeGroups = new Map<string, THREE.Group>();
  private waterfalls: THREE.Mesh[] = [];
  private resources: ResourceRuntime[] = [];
  private coins: CoinRuntime[] = [];
  private chests: ChestRuntime[] = [];
  private npcs: NpcRuntime[] = [];
  private structures: StructureRuntime[] = [];
  private bridgeGates: BridgeGateRuntime[] = [];
  private clouds: CloudCluster[] = [];
  private particles: ParticleItem[] = [];

  private currentPrompt: NearbyPrompt | null = null;
  private passiveIncomeAcc = 0;
  private elapsed = 0;
  private lastTime = performance.now();
  private frameId = 0;
  private disposed = false;

  constructor(
    container: HTMLElement,
    initialSave: SaveState,
    settings: GameSettings,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.saveState = initialSave;
    this.settings = settings;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && settings.graphicsQuality === 'high',
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.applyQualitySettings(settings);

    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    this.renderer.setSize(w, h);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#7dd3fc');
    this.scene.fog = new THREE.FogExp2('#bae6fd', 0.0062);

    this.camera = new THREE.PerspectiveCamera(56, w / h, 0.2, 320);

    // Mandatory Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    // Sky Dome Gradient
    this.createSkyDome();

    // Warm Sun Key Light + Cool Hemisphere Fill (<= 3 shadow casters: 1 key light)
    this.hemiLight = new THREE.HemisphereLight('#e0f2fe', '#7c6a53', 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff5db', 1.65);
    this.sunLight.position.set(22, 36, 18);
    this.sunLight.castShadow = !this.isSoftwareGl && settings.graphicsQuality === 'high';
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 95;
    const d = 24;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Build World
    this.buildWorld();
    this.buildClouds();
    this.initParticlePool();

    // Build Player
    this.playerRig = createPlayerModel(this.textures.shadowTexture);
    this.scene.add(this.playerRig.root);
    this.syncFromSave(initialSave);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastTime = performance.now();
    this.startLoop();
  }

  private createSkyDome(): void {
    const geo = new THREE.SphereGeometry(220, 20, 14);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#0284c7') },
        midColor: { value: new THREE.Color('#7dd3fc') },
        bottomColor: { value: new THREE.Color('#fef3c7') },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(midColor, topColor, smoothstep(0.0, 0.72, max(h, 0.0)));
          col = mix(col, bottomColor, smoothstep(0.05, -0.35, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const dome = new THREE.Mesh(geo, this.skyMat);
    this.scene.add(dome);
  }

  private buildWorld(): void {
    // 1. Islands
    for (const isl of ISLANDS) {
      const { group, waterMesh } = createFloatingIslandMesh(isl, this.textures);
      this.scene.add(group);
      this.islandGroups.set(isl.id, group);
      if (waterMesh) this.waterfalls.push(waterMesh);
    }

    // 2. Bridges & Locked Bridge Gates
    for (const br of BRIDGES) {
      const from = ISLANDS.find((i) => i.id === br.fromIslandId)!;
      const to = ISLANDS.find((i) => i.id === br.toIslandId)!;
      const bGroup = createBridgeMesh(br, from, to, this.textures);
      this.scene.add(bGroup);
      this.bridgeGroups.set(br.id, bGroup);

      // Gate beacon on fromIsland edge
      const p1 = new THREE.Vector3(...from.center);
      const p2 = new THREE.Vector3(...to.center);
      const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
      const gatePos = p1.clone().addScaledVector(dir, from.radius - 1.5);

      const gateGroup = new THREE.Group();
      gateGroup.position.copy(gatePos);
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.25, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.4, roughness: 0.35 }),
      );
      pad.position.y = 0.07;
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.4, 0),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.85, roughness: 0.2 }),
      );
      gem.position.y = 1.25;
      gateGroup.add(pad, gem);
      this.scene.add(gateGroup);

      this.bridgeGates.push({
        bridgeId: br.id,
        fromIslandId: br.fromIslandId,
        toIslandId: br.toIslandId,
        toIslandName: to.name,
        gatePos,
        ringMesh: gateGroup,
      });
    }

    // 3. Structures
    for (const st of STRUCTURES) {
      const isl = ISLANDS.find((i) => i.id === st.islandId)!;
      const worldPos = new THREE.Vector3(
        isl.center[0] + st.offset[0],
        isl.center[1],
        isl.center[2] + st.offset[1],
      );
      const { group, spinner } = buildStructureVisual(st, 0, this.textures.shadowTexture);
      group.position.copy(worldPos);
      this.scene.add(group);
      this.structures.push({
        id: st.id,
        islandId: st.islandId,
        title: st.title,
        worldPos,
        rotationY: st.rotationY,
        group,
        spinner,
        currentTier: 0,
      });
    }

    // 4. Resource Nodes
    for (const rn of RESOURCE_NODES) {
      const isl = ISLANDS.find((i) => i.id === rn.islandId)!;
      const worldPos = new THREE.Vector3(
        isl.center[0] + rn.offset[0],
        isl.center[1],
        isl.center[2] + rn.offset[1],
      );
      const group = createResourceNodeModel(rn, this.textures.shadowTexture, this.isSoftwareGl);
      group.position.copy(worldPos);
      group.rotation.y = (rn.offset[0] * 1.7 + rn.offset[1]) % (Math.PI * 2);
      this.scene.add(group);

      this.resources.push({
        id: rn.id,
        islandId: rn.islandId,
        kind: rn.kind,
        resourceType: rn.resourceType,
        worldPos,
        group,
        hp: rn.maxHp,
        maxHp: rn.maxHp,
        yieldAmount: rn.yieldAmount,
        coinReward: rn.coinReward,
        xpReward: rn.xpReward,
        respawnSeconds: rn.respawnSeconds,
        respawnTimer: 0,
        wobbleTimer: 0,
        baseScale: 1,
      });
    }

    // 5. Collectible Coins
    for (const cn of COIN_SPAWNS) {
      const isl = ISLANDS.find((i) => i.id === cn.islandId)!;
      const worldPos = new THREE.Vector3(
        isl.center[0] + cn.offset[0],
        isl.center[1],
        isl.center[2] + cn.offset[1],
      );
      const group = createCoinModel(this.textures.shadowTexture);
      group.position.copy(worldPos);
      this.scene.add(group);
      this.coins.push({
        id: cn.id,
        islandId: cn.islandId,
        worldPos,
        group,
        value: cn.value,
        active: true,
        respawnTimer: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 6. Treasure Chests
    for (const ch of CHESTS) {
      const isl = ISLANDS.find((i) => i.id === ch.islandId)!;
      const worldPos = new THREE.Vector3(
        isl.center[0] + ch.offset[0],
        isl.center[1],
        isl.center[2] + ch.offset[1],
      );
      const { group, lid } = createChestModel(this.textures.shadowTexture);
      group.position.copy(worldPos);
      group.rotation.y = ch.rotationY;
      this.scene.add(group);
      this.chests.push({
        id: ch.id,
        islandId: ch.islandId,
        name: ch.name,
        worldPos,
        group,
        lid,
        opened: false,
        openAnim: 0,
      });
    }

    // 7. NPCs
    for (const npc of NPCS) {
      const isl = ISLANDS.find((i) => i.id === npc.islandId)!;
      const worldPos = new THREE.Vector3(
        isl.center[0] + npc.offset[0],
        isl.center[1],
        isl.center[2] + npc.offset[1],
      );
      const { group, marker } = createNpcModel(npc, this.textures.shadowTexture);
      group.position.copy(worldPos);
      this.scene.add(group);
      this.npcs.push({ def: npc, worldPos, group, marker });
    }
  }

  private buildClouds(): void {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.92,
      flatShading: true,
    });
    const puffGeo = new THREE.DodecahedronGeometry(1, 0);

    const count = 28;
    for (let i = 0; i < count; i++) {
      const cluster = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const mesh = new THREE.Mesh(puffGeo, cloudMat);
        const s = 2.2 + ((p + i) % 3) * 1.1;
        mesh.scale.set(s * 1.35, s * 0.65, s);
        mesh.position.set((p - 1) * 2.1, (p % 2) * 0.5, ((p * 2) % 3 - 1) * 1.1);
        cluster.add(mesh);
      }
      const angle = (i / count) * Math.PI * 2;
      const dist = 26 + (i % 5) * 18;
      const y = -16 + (i % 7) * 5.5;
      cluster.position.set(Math.cos(angle) * dist, y, -20 + Math.sin(angle) * dist);
      this.scene.add(cluster);
      this.clouds.push({
        group: cluster,
        speed: 0.45 + (i % 4) * 0.22,
        baseY: y,
        phase: i * 0.7,
      });
    }
  }

  private initParticlePool(): void {
    const geo = new THREE.OctahedronGeometry(0.16, 0);
    for (let i = 0; i < 72; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.6,
        active: false,
      });
    }
  }

  private spawnParticles(origin: THREE.Vector3, colorHex: string, count: number, speed = 4.5): void {
    const limit = this.settings.graphicsQuality === 'low' ? Math.ceil(count * 0.5) : count;
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.42 + Math.random() * 0.35;
      p.mesh.visible = true;
      p.mesh.position.copy(origin);
      p.mesh.scale.setScalar(0.8 + Math.random() * 0.6);
      (p.mesh.material as THREE.MeshBasicMaterial).color.set(colorHex);
      const a = Math.random() * Math.PI * 2;
      const sp = (0.4 + Math.random() * 0.8) * speed;
      p.vel.set(Math.cos(a) * sp, 2.2 + Math.random() * speed * 0.8, Math.sin(a) * sp);
      spawned++;
      if (spawned >= limit) break;
    }
  }

  public applyQualitySettings(settings: GameSettings): void {
    this.settings = settings;
    const isHigh = settings.graphicsQuality === 'high';
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isHigh ? 2 : 1.15),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && isHigh;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (this.sunLight) {
      this.sunLight.castShadow = !this.isSoftwareGl && isHigh;
    }
  }

  public setMode(mode: 'title' | 'playing' | 'paused'): void {
    this.mode = mode;
    if (mode !== 'playing') {
      this.joyX = 0;
      this.joyY = 0;
      this.heldKeys.clear();
    }
  }

  public setJoystick(x: number, y: number): void {
    this.joyX = x;
    this.joyY = y;
  }

  public rotateCamera(deltaX: number, deltaY: number): void {
    const sens = this.settings.cameraSensitivity;
    this.camYaw -= deltaX * 0.0065 * sens;
    const ySign = this.settings.invertCameraY ? -1 : 1;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + deltaY * 0.0048 * sens * ySign, 0.14, 1.05);
  }

  public triggerJump(): void {
    if (this.mode !== 'playing') return;
    this.jumpBufferTimer = 0.14;
  }

  public triggerAction(): void {
    if (this.mode !== 'playing') return;
    const prompt = this.currentPrompt;
    if (!prompt) {
      // Friendly tool swing even when swinging in air
      this.swingTimer = 0.28;
      return;
    }

    if (prompt.kind === 'chest') {
      const ch = this.chests.find((c) => c.id === prompt.id);
      if (ch && !ch.opened) {
        ch.opened = true;
        this.swingTimer = 0.28;
        soundEngine.playChest();
        this.spawnParticles(ch.worldPos.clone().add(new THREE.Vector3(0, 0.7, 0)), '#fbbf24', 18, 5.5);
        this.callbacks.onChestOpened(ch.id);
      }
    } else if (prompt.kind === 'resource') {
      const rn = this.resources.find((r) => r.id === prompt.id);
      if (rn && rn.respawnTimer <= 0) {
        this.swingTimer = 0.28;
        rn.wobbleTimer = 0.28;
        // Face resource
        const dx = rn.worldPos.x - this.playerPos.x;
        const dz = rn.worldPos.z - this.playerPos.z;
        this.playerYaw = Math.atan2(dx, dz);

        const bonuses = computeEconomyBonuses(this.saveState);
        rn.hp -= bonuses.gatherPower;
        soundEngine.playGather(rn.resourceType);

        const pColor =
          rn.resourceType === 'wood' ? '#a16207' : rn.resourceType === 'stone' ? '#cbd5e1' : '#38bdf8';
        this.spawnParticles(rn.worldPos.clone().add(new THREE.Vector3(0, 1.0, 0)), pColor, 10, 4.2);

        if (rn.hp <= 0) {
          rn.respawnTimer = rn.respawnSeconds;
          rn.group.visible = false;
          this.spawnParticles(rn.worldPos.clone().add(new THREE.Vector3(0, 1.2, 0)), '#fbbf24', 14, 5.0);
          this.callbacks.onResourceCollected(rn.resourceType, rn.yieldAmount, rn.coinReward, rn.xpReward);
        }
      }
    } else if (prompt.kind === 'npc') {
      const npc = this.npcs.find((n) => n.def.id === prompt.id);
      if (npc) {
        soundEngine.playTalk();
        this.callbacks.onOpenNpc(npc.def);
      }
    } else if (prompt.kind === 'structure') {
      soundEngine.playClick();
      this.callbacks.onOpenStructure(prompt.id);
    } else if (prompt.kind === 'bridge') {
      const gate = this.bridgeGates.find((g) => g.bridgeId === prompt.id);
      if (gate) {
        soundEngine.playClick();
        this.callbacks.onOpenIslandUnlock(gate.toIslandId);
      }
    }
  }

  public travelToIsland(islandId: string): void {
    const isl = ISLANDS.find((i) => i.id === islandId);
    if (!isl || !this.saveState.unlockedIslands.includes(islandId)) return;
    this.playerPos.set(isl.center[0], isl.center[1] + 0.3, isl.center[2] + 3.2);
    this.playerVel.set(0, 0, 0);
    this.lastSafePos.copy(this.playerPos);
    this.spawnParticles(this.playerPos.clone().add(new THREE.Vector3(0, 0.8, 0)), '#38bdf8', 14, 4.0);
    soundEngine.playUnlockIsland();
  }

  public syncFromSave(state: SaveState): void {
    this.saveState = state;
    this.playerPos.set(...state.playerPosition);
    this.playerYaw = state.playerYaw;
    this.lastSafePos.copy(this.playerPos);

    // Visibility of islands
    for (const isl of ISLANDS) {
      const unlocked = state.unlockedIslands.includes(isl.id);
      const grp = this.islandGroups.get(isl.id);
      if (grp) {
        grp.visible = true; // Visible in the distance as floating silhouettes!
        grp.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mat && !mat.transparent) {
              mat.color.multiplyScalar(1);
            }
          }
        });
      }
      // Show/hide resources, chests, coins on locked islands only softly or full? Keep them visible so players see what's waiting!
      void unlocked;
    }

    // Bridges: only visible & walkable when BOTH endpoints are unlocked!
    for (const br of BRIDGES) {
      const active =
        state.unlockedIslands.includes(br.fromIslandId) &&
        state.unlockedIslands.includes(br.toIslandId);
      const bGrp = this.bridgeGroups.get(br.id);
      if (bGrp) bGrp.visible = active;
    }

    // Bridge gates: visible when fromIsland is unlocked AND toIsland is locked
    for (const g of this.bridgeGates) {
      const showGate =
        state.unlockedIslands.includes(g.fromIslandId) &&
        !state.unlockedIslands.includes(g.toIslandId);
      g.ringMesh.visible = showGate;
    }

    // Structures: rebuild visual if tier changed
    for (const st of this.structures) {
      const targetTier = state.structureLevels[st.id] ?? 0;
      if (st.currentTier !== targetTier) {
        this.scene.remove(st.group);
        const def = STRUCTURES.find((d) => d.id === st.id)!;
        const rebuilt = buildStructureVisual(def, targetTier, this.textures.shadowTexture);
        rebuilt.group.position.copy(st.worldPos);
        this.scene.add(rebuilt.group);
        st.group = rebuilt.group;
        st.spinner = rebuilt.spinner;
        st.currentTier = targetTier;
        this.spawnParticles(st.worldPos.clone().add(new THREE.Vector3(0, 1.5, 0)), '#fbbf24', 20, 5.5);
      }
      st.group.visible = state.unlockedIslands.includes(st.islandId);
    }

    // Chests
    for (const ch of this.chests) {
      ch.opened = state.openedChests.includes(ch.id);
      if (ch.opened) {
        ch.openAnim = 1;
        ch.lid.rotation.x = -Math.PI * 0.65;
      } else {
        ch.openAnim = 0;
        ch.lid.rotation.x = 0;
      }
    }

    // Radiant sky mood when Beacon reaches Tier 3!
    const beaconTier = state.structureLevels['crown_beacon'] ?? 0;
    if (this.skyMat && beaconTier >= 3) {
      this.skyMat.uniforms.topColor.value.set('#0369a1');
      this.skyMat.uniforms.bottomColor.value.set('#fde68a');
    }
  }

  public getPlayerSnapshot(): { position: [number, number, number]; yaw: number } {
    return {
      position: [
        Number(this.playerPos.x.toFixed(2)),
        Number(this.playerPos.y.toFixed(2)),
        Number(this.playerPos.z.toFixed(2)),
      ],
      yaw: Number(this.playerYaw.toFixed(3)),
    };
  }

  private getSurfaceHeightAt(x: number, z: number): number | null {
    let bestY: number | null = null;

    // 1. Check unlocked islands
    for (const isl of ISLANDS) {
      if (!this.saveState.unlockedIslands.includes(isl.id)) continue;
      const dist = Math.hypot(x - isl.center[0], z - isl.center[2]);
      if (dist <= isl.radius - 0.1) {
        const y = isl.center[1];
        if (bestY === null || y > bestY) bestY = y;
      }
    }

    // 2. Check unlocked bridges
    for (const br of BRIDGES) {
      if (
        !this.saveState.unlockedIslands.includes(br.fromIslandId) ||
        !this.saveState.unlockedIslands.includes(br.toIslandId)
      ) {
        continue;
      }
      const from = ISLANDS.find((i) => i.id === br.fromIslandId)!;
      const to = ISLANDS.find((i) => i.id === br.toIslandId)!;
      const p1x = from.center[0];
      const p1z = from.center[2];
      const p2x = to.center[0];
      const p2z = to.center[2];
      const dx = p2x - p1x;
      const dz = p2z - p1z;
      const fullLen = Math.hypot(dx, dz);
      const nx = dx / fullLen;
      const nz = dz / fullLen;

      const sx = p1x + nx * (from.radius - 0.9);
      const sz = p1z + nz * (from.radius - 0.9);
      const ex = p2x - nx * (to.radius - 0.9);
      const ez = p2z - nz * (to.radius - 0.9);
      const spanX = ex - sx;
      const spanZ = ez - sz;
      const spanLenSq = spanX * spanX + spanZ * spanZ;
      if (spanLenSq <= 0.01) continue;

      const t = ((x - sx) * spanX + (z - sz) * spanZ) / spanLenSq;
      if (t >= -0.05 && t <= 1.05) {
        const clampedT = Math.max(0, Math.min(1, t));
        const projX = sx + spanX * clampedT;
        const projZ = sz + spanZ * clampedT;
        const perp = Math.hypot(x - projX, z - projZ);
        if (perp <= br.width * 0.54) {
          const y = THREE.MathUtils.lerp(from.center[1], to.center[1], clampedT) + Math.sin(clampedT * Math.PI) * 0.45;
          if (bestY === null || y > bestY) bestY = y;
        }
      }
    }

    return bestY;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private onResize = (): void => {
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    this.heldKeys.add(e.code);
    if (this.mode !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      this.triggerJump();
    } else if (e.code === 'KeyE' || e.code === 'KeyF' || e.code === 'Enter') {
      e.preventDefault();
      this.triggerAction();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private onBlur = (): void => {
    this.heldKeys.clear();
    this.joyX = 0;
    this.joyY = 0;
  };

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.update(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private update(dt: number): void {
    this.elapsed += dt;

    // 1. Animate ambient world (clouds, waterfalls, coins, spinners, chests, NPCs, resources)
    for (const c of this.clouds) {
      c.group.position.x += c.speed * dt;
      c.group.position.y = c.baseY + Math.sin(this.elapsed * 0.4 + c.phase) * 0.4;
      if (c.group.position.x > 85) c.group.position.x = -85;
    }

    this.textures.waterTexture.offset.y -= dt * 1.15;

    for (const st of this.structures) {
      if (st.spinner) {
        st.spinner.rotation.y += dt * 1.4;
        if (st.id.includes('windmill')) {
          st.spinner.rotation.z += dt * 2.1;
          st.spinner.rotation.y = 0;
        }
      }
    }

    for (const g of this.bridgeGates) {
      if (g.ringMesh.visible) {
        const gem = g.ringMesh.children[1];
        if (gem) {
          gem.rotation.y += dt * 1.8;
          gem.position.y = 1.25 + Math.sin(this.elapsed * 2.5) * 0.16;
        }
      }
    }

    for (const npc of this.npcs) {
      npc.marker.rotation.y += dt * 2.0;
      npc.marker.position.y = 2.15 + Math.sin(this.elapsed * 3.0) * 0.12;
    }

    for (const ch of this.chests) {
      if (ch.opened && ch.openAnim < 1) {
        ch.openAnim = Math.min(1, ch.openAnim + dt * 3.5);
        ch.lid.rotation.x = -Math.PI * 0.65 * ch.openAnim;
      }
    }

    // Resource respawn & hit wobble
    for (const rn of this.resources) {
      if (rn.respawnTimer > 0) {
        rn.respawnTimer -= dt;
        if (rn.respawnTimer <= 0) {
          rn.respawnTimer = 0;
          rn.hp = rn.maxHp;
          rn.group.visible = true;
          rn.group.scale.setScalar(0.1);
          rn.baseScale = 0.1;
        }
      } else {
        if (rn.baseScale < 1) {
          rn.baseScale = Math.min(1, rn.baseScale + dt * 3.5);
          rn.group.scale.setScalar(rn.baseScale);
        }
        if (rn.wobbleTimer > 0) {
          rn.wobbleTimer -= dt;
          const s = Math.sin(rn.wobbleTimer * 45) * 0.12 * (rn.wobbleTimer / 0.28);
          rn.group.rotation.z = s;
        } else {
          rn.group.rotation.z = 0;
        }
      }
    }

    // Coins spin & respawn
    for (const cn of this.coins) {
      if (!cn.active) {
        cn.respawnTimer -= dt;
        if (cn.respawnTimer <= 0) {
          cn.active = true;
          cn.group.visible = true;
        }
      } else {
        const body = cn.group.userData.coinBody as THREE.Group | undefined;
        if (body) {
          body.rotation.y += dt * 2.6;
          body.position.y = 0.65 + Math.sin(this.elapsed * 3 + cn.phase) * 0.12;
        }
      }
    }

    // Particles
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
      } else {
        p.vel.y -= 11.5 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += dt * 6;
        p.mesh.rotation.y += dt * 5;
        const t = 1 - p.life / p.maxLife;
        p.mesh.scale.setScalar(t);
      }
    }

    // Title screen cinematic orbit
    if (this.mode === 'title') {
      const orbitAng = this.elapsed * 0.16;
      const focusX = 4;
      const focusY = 2.5;
      const focusZ = -10;
      this.camera.position.set(
        focusX + Math.sin(orbitAng) * 26,
        focusY + 12 + Math.sin(this.elapsed * 0.3) * 1.5,
        focusZ + Math.cos(orbitAng) * 26,
      );
      this.camera.lookAt(focusX, focusY, focusZ);
      return;
    }

    if (this.mode === 'paused') {
      return;
    }

    // 2. Playing mode: Player movement, jump, passive income & proximity prompts
    this.updatePlayer(dt);
    this.updateCoinsAndPrompts();
    this.updatePassiveIncome(dt);
  }

  private updatePlayer(dt: number): void {
    // Combine joystick + keyboard
    let inX = this.joyX;
    let inY = this.joyY;
    if (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft')) inX -= 1;
    if (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight')) inX += 1;
    if (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp')) inY -= 1;
    if (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) inY += 1;

    if (this.heldKeys.has('KeyQ')) this.camYaw += dt * 1.8;
    if (this.heldKeys.has('KeyR')) this.camYaw -= dt * 1.8;

    const mag = Math.hypot(inX, inY);
    if (mag > 1) {
      inX /= mag;
      inY /= mag;
    }

    // Camera-relative movement direction
    const forwardX = -Math.sin(this.camYaw);
    const forwardZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    const moveDirX = rightX * inX + forwardX * -inY;
    const moveDirZ = rightZ * inX + forwardZ * -inY;
    const moveSpeed = 7.8;

    const targetVx = moveDirX * moveSpeed;
    const targetVz = moveDirZ * moveSpeed;

    const accel = this.isGrounded ? 15 : 8;
    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, targetVx, accel, dt);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, targetVz, accel, dt);

    // Coyote time & jump buffer
    if (this.isGrounded) {
      this.coyoteTimer = 0.13;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.playerVel.y = 9.4;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashY = 1.24;
      soundEngine.playJump();
      this.spawnParticles(this.playerPos, '#e0f2fe', 6, 2.5);
    }

    // Gravity
    this.playerVel.y -= 24 * dt;

    // Integrate
    this.playerPos.x += this.playerVel.x * dt;
    this.playerPos.z += this.playerVel.z * dt;
    this.playerPos.y += this.playerVel.y * dt;

    // Ground resolution
    const groundY = this.getSurfaceHeightAt(this.playerPos.x, this.playerPos.z);
    if (groundY !== null && this.playerPos.y <= groundY + 0.05 && this.playerVel.y <= 0 && this.playerPos.y >= groundY - 1.6) {
      if (!this.isGrounded && this.playerVel.y < -4) {
        this.squashY = 0.78;
        soundEngine.playLand();
      }
      this.playerPos.y = groundY;
      this.playerVel.y = 0;
      this.isGrounded = true;

      // Record safe respawn spot when comfortably inside an island
      const nearSafe = ISLANDS.some(
        (isl) =>
          this.saveState.unlockedIslands.includes(isl.id) &&
          Math.hypot(this.playerPos.x - isl.center[0], this.playerPos.z - isl.center[2]) < isl.radius - 2.2,
      );
      if (nearSafe) {
        this.lastSafePos.copy(this.playerPos);
      }
    } else {
      this.isGrounded = false;
    }

    // Void safety net rescue
    if (this.playerPos.y < this.lastSafePos.y - 12) {
      this.playerPos.copy(this.lastSafePos).add(new THREE.Vector3(0, 1.0, 0));
      this.playerVel.set(0, 0, 0);
      this.spawnParticles(this.playerPos, '#7dd3fc', 14, 4.2);
      this.callbacks.onToast('Cloud Updraft Rescue', 'Returned safely to solid ground', 'info');
    }

    // Rotate character smoothly toward velocity
    const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (horizSpeed > 0.35) {
      const desiredYaw = Math.atan2(this.playerVel.x, this.playerVel.z);
      let diff = desiredYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 12);
    }

    // Squash & stretch recovery
    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 14, dt);
    const invSq = 1 / Math.sqrt(this.squashY);

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.body.scale.set(invSq, this.squashY, invSq);

    // Limb & Cape animation
    if (horizSpeed > 0.4 && this.isGrounded) {
      this.walkCycle += dt * horizSpeed * 1.9;
      const swing = Math.sin(this.walkCycle) * 0.65;
      this.playerRig.leftLeg.rotation.x = swing;
      this.playerRig.rightLeg.rotation.x = -swing;
      this.playerRig.leftArm.rotation.x = -swing * 0.7;
      if (this.swingTimer <= 0) {
        this.playerRig.rightArm.rotation.x = swing * 0.7;
      }
      this.playerRig.cape.rotation.x = 0.35 + Math.abs(Math.sin(this.walkCycle)) * 0.25;
    } else {
      this.playerRig.leftLeg.rotation.x = THREE.MathUtils.damp(this.playerRig.leftLeg.rotation.x, 0, 12, dt);
      this.playerRig.rightLeg.rotation.x = THREE.MathUtils.damp(this.playerRig.rightLeg.rotation.x, 0, 12, dt);
      this.playerRig.leftArm.rotation.x = THREE.MathUtils.damp(this.playerRig.leftArm.rotation.x, 0, 12, dt);
      if (this.swingTimer <= 0) {
        this.playerRig.rightArm.rotation.x = THREE.MathUtils.damp(this.playerRig.rightArm.rotation.x, 0, 12, dt);
      }
      this.playerRig.cape.rotation.x = 0.22 + Math.sin(this.elapsed * 2.5) * 0.06;
    }

    if (this.swingTimer > 0) {
      this.swingTimer = Math.max(0, this.swingTimer - dt);
      const t = 1 - this.swingTimer / 0.28;
      this.playerRig.rightArm.rotation.x = -Math.sin(t * Math.PI) * 1.85;
    }

    // Update Shadow Light to follow player smoothly
    this.sunLight.position.set(this.playerPos.x + 22, this.playerPos.y + 34, this.playerPos.z + 18);
    this.sunLight.target.position.copy(this.playerPos);

    // Smooth Damped Third-Person Camera
    _camTarget.set(this.playerPos.x, this.playerPos.y + 1.45, this.playerPos.z);
    const horizDist = Math.cos(this.camPitch) * this.camDist;
    const vertDist = Math.sin(this.camPitch) * this.camDist;
    _camDesired.set(
      _camTarget.x + Math.sin(this.camYaw) * horizDist,
      _camTarget.y + vertDist,
      _camTarget.z + Math.cos(this.camYaw) * horizDist,
    );
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camDesired.x, 12, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camDesired.y, 12, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camDesired.z, 12, dt);
    this.camera.lookAt(_camTarget);
  }

  private updateCoinsAndPrompts(): void {
    // 1. Auto-collect coins (magnetic pull + pickup)
    for (const cn of this.coins) {
      if (!cn.active || !this.saveState.unlockedIslands.includes(cn.islandId)) continue;
      const d = _vecA.subVectors(this.playerPos, cn.worldPos).length();
      if (d < 1.5) {
        cn.active = false;
        cn.respawnTimer = 42;
        cn.group.visible = false;
        soundEngine.playCoin();
        this.spawnParticles(cn.worldPos.clone().add(new THREE.Vector3(0, 0.7, 0)), '#fbbf24', 8, 3.8);
        this.callbacks.onCoinCollected(cn.value);
      }
    }

    // 2. Find closest interactable target
    let bestPrompt: NearbyPrompt | null = null;
    let bestDist = 3.25;

    for (const ch of this.chests) {
      if (ch.opened || !this.saveState.unlockedIslands.includes(ch.islandId)) continue;
      const d = _vecB.subVectors(this.playerPos, ch.worldPos).length();
      if (d < bestDist) {
        bestDist = d;
        bestPrompt = {
          id: ch.id,
          kind: 'chest',
          label: 'Open Chest',
          sublabel: ch.name,
          canAct: true,
        };
      }
    }

    for (const rn of this.resources) {
      if (rn.respawnTimer > 0 || !this.saveState.unlockedIslands.includes(rn.islandId)) continue;
      const d = _vecB.subVectors(this.playerPos, rn.worldPos).length();
      if (d < bestDist) {
        bestDist = d;
        const verb = rn.resourceType === 'wood' ? 'Chop Tree' : rn.resourceType === 'stone' ? 'Mine Rock' : 'Harvest Crystal';
        bestPrompt = {
          id: rn.id,
          kind: 'resource',
          label: verb,
          sublabel: `+${rn.yieldAmount} ${rn.resourceType} · HP ${rn.hp}/${rn.maxHp}`,
          canAct: true,
        };
      }
    }

    for (const npc of this.npcs) {
      if (!this.saveState.unlockedIslands.includes(npc.def.islandId)) continue;
      const d = _vecB.subVectors(this.playerPos, npc.worldPos).length();
      if (d < bestDist) {
        bestDist = d;
        bestPrompt = {
          id: npc.def.id,
          kind: 'npc',
          label: `Talk to ${npc.def.name}`,
          sublabel: npc.def.role,
          canAct: true,
        };
      }
    }

    for (const st of this.structures) {
      if (!this.saveState.unlockedIslands.includes(st.islandId)) continue;
      const d = _vecB.subVectors(this.playerPos, st.worldPos).length();
      if (d < 3.4 && d < bestDist + 0.35) {
        bestDist = d;
        bestPrompt = {
          id: st.id,
          kind: 'structure',
          label: st.currentTier === 0 ? `Build ${st.title}` : `Upgrade ${st.title}`,
          sublabel: `Tier ${st.currentTier}/3`,
          canAct: true,
        };
      }
    }

    for (const g of this.bridgeGates) {
      if (!g.ringMesh.visible) continue;
      const d = _vecB.subVectors(this.playerPos, g.gatePos).length();
      if (d < 3.1 && d < bestDist + 0.25) {
        bestDist = d;
        bestPrompt = {
          id: g.bridgeId,
          kind: 'bridge',
          label: `Unlock ${g.toIslandName}`,
          sublabel: 'Build Sky Bridge',
          canAct: true,
        };
      }
    }

    const changed =
      bestPrompt?.id !== this.currentPrompt?.id ||
      bestPrompt?.sublabel !== this.currentPrompt?.sublabel;
    if (changed) {
      this.currentPrompt = bestPrompt;
      this.callbacks.onPromptChange(bestPrompt);
    }
  }

  private updatePassiveIncome(dt: number): void {
    this.passiveIncomeAcc += dt;
    if (this.passiveIncomeAcc >= 5) {
      this.passiveIncomeAcc -= 5;
      const bonuses = computeEconomyBonuses(this.saveState);
      const coinsGain = Math.floor(bonuses.coinsPerMin / 12);
      const woodGain = bonuses.woodPerMin >= 6 ? Math.floor(bonuses.woodPerMin / 12) || (Math.random() < 0.35 ? 1 : 0) : 0;
      const stoneGain = bonuses.stonePerMin >= 6 ? Math.floor(bonuses.stonePerMin / 12) || (Math.random() < 0.35 ? 1 : 0) : 0;
      if (coinsGain > 0 || woodGain > 0 || stoneGain > 0) {
        const next: SaveState = {
          ...this.saveState,
          coins: this.saveState.coins + coinsGain,
          wood: this.saveState.wood + woodGain,
          stone: this.saveState.stone + stoneGain,
          stats: {
            ...this.saveState.stats,
            coinsEarned: this.saveState.stats.coinsEarned + coinsGain,
            woodCollected: this.saveState.stats.woodCollected + woodGain,
            stoneCollected: this.saveState.stats.stoneCollected + stoneGain,
          },
        };
        this.saveState = next;
        this.callbacks.onSaveStateChange(next);
      }
    }
  }

  public getIslandNameAtPlayer(): IslandDef {
    let closest = ISLANDS[0];
    let bestDist = Infinity;
    for (const isl of ISLANDS) {
      const d = Math.hypot(this.playerPos.x - isl.center[0], this.playerPos.z - isl.center[2]);
      if (d < bestDist) {
        bestDist = d;
        closest = isl;
      }
    }
    return closest;
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
    this.textures.grassTexture.dispose();
    this.textures.cliffTexture.dispose();
    this.textures.waterTexture.dispose();
    this.textures.shadowTexture.dispose();
    this.textures.woodTexture.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
