import * as THREE from 'three';
import { BridgeDef, IslandDef, NpcDef, ResourceNodeDef, StructureDef } from '../types/game';
import { ProceduralTextures } from './textures';

function makeContactShadow(shadowTexture: THREE.Texture, radius: number, opacity = 0.44): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.025;
  mesh.renderOrder = 1;
  return mesh;
}

export interface PlayerRig {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  cape: THREE.Mesh;
  toolGroup: THREE.Group;
}

export function createPlayerModel(shadowTex: THREE.Texture): PlayerRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  root.add(makeContactShadow(shadowTex, 0.72, 0.48));

  const bootMat = new THREE.MeshStandardMaterial({ color: '#4a3222', roughness: 0.82, metalness: 0.08 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.75 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.62 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#fcd3a1', roughness: 0.58 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.65 });
  const packMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.25, metalness: 0.85 });

  // Legs (primary/secondary)
  const legGeo = new THREE.BoxGeometry(0.24, 0.48, 0.24);
  legGeo.translate(0, -0.24, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.16, 0.52, 0);
  leftLeg.castShadow = true;
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.32), bootMat);
  leftBoot.position.set(0, -0.44, 0.04);
  leftLeg.add(leftBoot);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.16, 0.52, 0);
  rightLeg.castShadow = true;
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.32), bootMat);
  rightBoot.position.set(0, -0.44, 0.04);
  rightLeg.add(rightBoot);

  body.add(leftLeg, rightLeg);

  // Torso tunic
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.62, 8), tunicMat);
  torso.position.y = 0.84;
  torso.castShadow = true;
  body.add(torso);

  // Belt + gold buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.1, 8), bootMat);
  belt.position.y = 0.62;
  body.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), goldMat);
  buckle.position.set(0, 0.62, 0.31);
  body.add(buckle);

  // Backpack + rolled bedroll
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.24), packMat);
  pack.position.set(0, 0.88, -0.32);
  pack.castShadow = true;
  body.add(pack);
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.46, 8), scarfMat);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 1.16, -0.32);
  body.add(bedroll);

  // Scarf collar + trailing cape
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 6, 10), scarfMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.15;
  body.add(collar);

  const capeGeo = new THREE.BoxGeometry(0.36, 0.52, 0.05);
  capeGeo.translate(0, -0.26, 0);
  const cape = new THREE.Mesh(capeGeo, scarfMat);
  cape.position.set(0, 1.12, -0.22);
  cape.rotation.x = 0.25;
  body.add(cape);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.18, 0.46, 0.18);
  armGeo.translate(0, -0.18, 0);
  const leftArm = new THREE.Mesh(armGeo, tunicMat);
  leftArm.position.set(-0.38, 1.06, 0);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, tunicMat);
  rightArm.position.set(0.38, 1.06, 0);
  rightArm.castShadow = true;
  body.add(leftArm, rightArm);

  // Multi-purpose explorer tool attached to right arm
  const toolGroup = new THREE.Group();
  toolGroup.position.set(0, -0.38, 0.12);
  toolGroup.rotation.x = Math.PI / 2.2;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.65, 6), packMat);
  const headTool = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.1), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.75, roughness: 0.28 }));
  headTool.position.y = 0.28;
  toolGroup.add(handle, headTool);
  rightArm.add(toolGroup);

  // Head + eyes + aviator cap + goggles
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), skinMat);
  head.position.y = 1.42;
  head.castShadow = true;
  body.add(head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.2 });
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.04), eyeMat);
  leftEye.position.set(-0.11, 1.42, 0.22);
  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.04), eyeMat);
  rightEye.position.set(0.11, 1.42, 0.22);
  body.add(leftEye, rightEye);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 0.2, 8), packMat);
  cap.position.y = 1.66;
  body.add(cap);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.22), bootMat);
  visor.position.set(0, 1.59, 0.22);
  body.add(visor);
  const goggleLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 8), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.15, metalness: 0.6 }));
  goggleLeft.rotation.x = Math.PI / 2;
  goggleLeft.position.set(-0.11, 1.64, 0.24);
  const goggleRight = goggleLeft.clone();
  goggleRight.position.x = 0.11;
  body.add(goggleLeft, goggleRight);

  return { root, body, leftLeg, rightLeg, leftArm, rightArm, cape, toolGroup };
}

export function createNpcModel(def: NpcDef, shadowTex: THREE.Texture): { group: THREE.Group; marker: THREE.Group } {
  const group = new THREE.Group();
  group.add(makeContactShadow(shadowTex, 0.72, 0.42));

  const robeMat = new THREE.MeshStandardMaterial({ color: def.shirtColor, roughness: 0.68 });
  const hatMat = new THREE.MeshStandardMaterial({ color: def.hatColor, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#fbd3a8', roughness: 0.58 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.45 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.85, 8), robeMat);
  base.position.y = 0.44;
  base.castShadow = true;
  group.add(base);

  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 8), trimMat);
  sash.position.y = 0.56;
  group.add(sash);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), skinMat);
  head.position.y = 1.08;
  head.castShadow = true;
  group.add(head);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 8), hatMat);
  brim.position.y = 1.28;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.48, 8), hatMat);
  cone.position.y = 1.54;
  cone.castShadow = true;
  group.add(brim, cone);

  // Staff
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.35, 6), hatMat);
  staff.position.set(0.36, 0.68, 0.1);
  const orb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.6, roughness: 0.2 }),
  );
  orb.position.set(0.36, 1.4, 0.1);
  group.add(staff, orb);

  // Floating quest indicator
  const marker = new THREE.Group();
  marker.position.y = 2.15;
  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 0.7, roughness: 0.2 }),
  );
  marker.add(diamond);
  group.add(marker);

  group.rotation.y = def.rotationY;
  return { group, marker };
}

export function createFloatingIslandMesh(
  island: IslandDef,
  textures: ProceduralTextures,
): { group: THREE.Group; waterMesh?: THREE.Mesh } {
  const group = new THREE.Group();
  const r = island.radius;

  // 1. Lush grassy top plateau (beveled cylinder with slight faceted organic silhouette)
  const topGeo = new THREE.CylinderGeometry(r, r * 0.94, 1.4, 14);
  const posAttr = topGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const ang = Math.atan2(vz, vx);
    if (Math.abs(vx) > 0.1 || Math.abs(vz) > 0.1) {
      const wobble = 1 + Math.sin(ang * 5 + island.order) * 0.04 + Math.cos(ang * 3) * 0.03;
      posAttr.setX(i, vx * wobble);
      posAttr.setZ(i, vz * wobble);
    }
    // Keep top flat at y = 0 for clean character walking!
    if (vy > 0) {
      posAttr.setY(i, 0);
    } else {
      posAttr.setY(i, -1.4);
    }
  }
  topGeo.computeVertexNormals();

  const grassMat = new THREE.MeshStandardMaterial({
    color: island.color,
    map: textures.grassTexture,
    roughness: 0.85,
    metalness: 0.02,
    flatShading: true,
  });
  const topMesh = new THREE.Mesh(topGeo, grassMat);
  topMesh.receiveShadow = true;
  topMesh.castShadow = true;
  group.add(topMesh);

  // 2. Decorative stone border rim stones
  const rimMat = new THREE.MeshStandardMaterial({
    color: island.cliffColor,
    roughness: 0.9,
    flatShading: true,
  });
  const rimCount = 14;
  for (let i = 0; i < rimCount; i++) {
    const ang = (i / rimCount) * Math.PI * 2 + island.order * 0.4;
    if (island.hasWaterfall && island.waterfallAngle !== undefined) {
      const diff = Math.abs(Math.atan2(Math.sin(ang - island.waterfallAngle), Math.cos(ang - island.waterfallAngle)));
      if (diff < 0.28) continue;
    }
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.18, 0), rimMat);
    stone.position.set(Math.cos(ang) * (r * 0.93), -0.05, Math.sin(ang) * (r * 0.93));
    stone.scale.set(1.2, 0.55, 1.0);
    stone.rotation.y = ang;
    stone.receiveShadow = true;
    group.add(stone);
  }

  // 3. Tapered floating cliff underside (multi-tiered low-poly rock spire)
  const cliffMat = new THREE.MeshStandardMaterial({
    color: island.cliffColor,
    map: textures.cliffTexture,
    roughness: 0.92,
    flatShading: true,
  });

  const midCliffGeo = new THREE.CylinderGeometry(r * 0.9, r * 0.48, 5.2, 10);
  const midPos = midCliffGeo.attributes.position;
  for (let i = 0; i < midPos.count; i++) {
    const vx = midPos.getX(i);
    const vz = midPos.getZ(i);
    const jitter = 0.88 + ((i * 37) % 10) * 0.025;
    midPos.setX(i, vx * jitter);
    midPos.setZ(i, vz * jitter);
  }
  midCliffGeo.computeVertexNormals();
  const midCliff = new THREE.Mesh(midCliffGeo, cliffMat);
  midCliff.position.y = -4.0;
  midCliff.castShadow = true;
  group.add(midCliff);

  const spireGeo = new THREE.ConeGeometry(r * 0.48, 7.2, 7);
  const spire = new THREE.Mesh(spireGeo, cliffMat);
  spire.rotation.x = Math.PI;
  spire.position.y = -10.1;
  group.add(spire);

  // Small floating sub-rocks beneath the island for rich silhouette
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + island.order;
    const sub = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (i % 2) * 0.45, 0), cliffMat);
    sub.position.set(Math.cos(ang) * (r * 0.52), -6.5 - i * 1.1, Math.sin(ang) * (r * 0.52));
    sub.scale.set(1, 1.4, 1);
    group.add(sub);
  }

  // 4. Optional Waterfall & Pond
  let waterMesh: THREE.Mesh | undefined;
  if (island.hasWaterfall && island.waterfallAngle !== undefined) {
    const ang = island.waterfallAngle;
    const wx = Math.cos(ang) * (r * 0.85);
    const wz = Math.sin(ang) * (r * 0.85);

    const pondMat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.12, 12), pondMat);
    pond.position.set(Math.cos(ang) * (r * 0.72), 0.02, Math.sin(ang) * (r * 0.72));
    group.add(pond);

    const fallMat = new THREE.MeshStandardMaterial({
      map: textures.waterTexture,
      color: '#bae6fd',
      emissive: '#0284c7',
      emissiveIntensity: 0.25,
      roughness: 0.18,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const fallGeo = new THREE.PlaneGeometry(2.1, 13.5, 1, 4);
    waterMesh = new THREE.Mesh(fallGeo, fallMat);
    waterMesh.position.set(wx * 1.12, -6.7, wz * 1.12);
    waterMesh.lookAt(wx * 2.5, -6.7, wz * 2.5);
    group.add(waterMesh);
  }

  group.position.set(...island.center);
  return { group, waterMesh };
}

export function createBridgeMesh(
  bridge: BridgeDef,
  from: IslandDef,
  to: IslandDef,
  textures: ProceduralTextures,
): THREE.Group {
  const group = new THREE.Group();

  const p1 = new THREE.Vector3(...from.center);
  const p2 = new THREE.Vector3(...to.center);
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const fullDist = dir.length();
  const dirNorm = dir.clone().normalize();

  // Bridge spans slightly inside both island rims so entry is flush & seamless
  const start = p1.clone().addScaledVector(dirNorm, from.radius - 0.8);
  const end = p2.clone().addScaledVector(dirNorm, -(to.radius - 0.8));
  const spanVec = new THREE.Vector3().subVectors(end, start);
  const spanLen = spanVec.length();

  const styleColors = {
    wood: { deck: '#b47b48', post: '#784824', accent: '#fbbf24' },
    stone: { deck: '#94a3b8', post: '#475569', accent: '#f59e0b' },
    crystal: { deck: '#818cf8', post: '#4338ca', accent: '#38bdf8' },
    celestial: { deck: '#fde68a', post: '#d97706', accent: '#38bdf8' },
  }[bridge.style];

  const deckMat = new THREE.MeshStandardMaterial({
    color: styleColors.deck,
    map: textures.woodTexture,
    roughness: 0.78,
  });
  const postMat = new THREE.MeshStandardMaterial({ color: styleColors.post, roughness: 0.84 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: styleColors.accent,
    emissive: styleColors.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });

  const plankCount = Math.max(8, Math.floor(spanLen / 0.9));
  const yaw = Math.atan2(spanVec.x, spanVec.z);

  for (let i = 0; i <= plankCount; i++) {
    const t = i / plankCount;
    const pos = new THREE.Vector3().lerpVectors(start, end, t);
    // Gentle arch along bridge
    pos.y += Math.sin(t * Math.PI) * 0.45;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(bridge.width, 0.22, spanLen / plankCount + 0.08), deckMat);
    plank.position.copy(pos);
    plank.position.y -= 0.11;
    plank.rotation.y = yaw;
    plank.receiveShadow = true;
    plank.castShadow = true;
    group.add(plank);

    if (i % 3 === 0 || i === plankCount) {
      const sideOffset = bridge.width * 0.46;
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      for (const s of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.18), postMat);
        post.position.copy(pos).addScaledVector(right, s * sideOffset);
        post.position.y += 0.45;
        post.castShadow = true;
        group.add(post);

        if (i === 0 || i === plankCount || i === Math.floor(plankCount / 2)) {
          const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), lanternMat);
          lantern.position.copy(post.position);
          lantern.position.y += 0.6;
          group.add(lantern);
        }
      }
    }
  }

  // Side rails
  const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
  const railPitch = -Math.atan2(spanVec.y, Math.hypot(spanVec.x, spanVec.z));
  const rightVec = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, fullDist > 0 ? spanLen : 1), postMat);
    rail.position.copy(mid).addScaledVector(rightVec, s * bridge.width * 0.46);
    rail.position.y += 0.92;
    rail.rotation.order = 'YXZ';
    rail.rotation.y = yaw;
    rail.rotation.x = railPitch;
    group.add(rail);
  }

  return group;
}

export function createResourceNodeModel(
  def: ResourceNodeDef,
  shadowTex: THREE.Texture,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const s = def.scale;

  if (def.kind === 'pine' || def.kind === 'oak' || def.kind === 'blossom') {
    group.add(makeContactShadow(shadowTex, 1.15 * s, 0.44));

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#7c4a2d', roughness: 0.88, flatShading: true });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.34 * s, 1.45 * s, 7), trunkMat);
    trunk.position.y = 0.72 * s;
    trunk.castShadow = true;
    group.add(trunk);

    // Root flare
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const root = new THREE.Mesh(new THREE.BoxGeometry(0.22 * s, 0.25 * s, 0.45 * s), trunkMat);
      root.position.set(Math.cos(a) * 0.25 * s, 0.12 * s, Math.sin(a) * 0.25 * s);
      root.rotation.y = -a + Math.PI / 2;
      group.add(root);
    }

    if (def.kind === 'pine') {
      const leafMat = new THREE.MeshStandardMaterial({ color: '#2e8b57', roughness: 0.75, flatShading: true });
      const leafMat2 = new THREE.MeshStandardMaterial({ color: '#3cb371', roughness: 0.72, flatShading: true });
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.15 * s, 1.55 * s, 7), leafMat);
      c1.position.y = 1.8 * s;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.9 * s, 1.35 * s, 7), leafMat2);
      c2.position.y = 2.65 * s;
      c2.castShadow = true;
      const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.58 * s, 1.0 * s, 7), leafMat);
      c3.position.y = 3.4 * s;
      c3.castShadow = true;
      group.add(c1, c2, c3);
    } else {
      const canopyColor = def.kind === 'blossom' ? '#f472b6' : '#43a047';
      const accentColor = def.kind === 'blossom' ? '#fbcfe8' : '#66bb6a';
      const matA = new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.74, flatShading: true });
      const matB = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.7, flatShading: true });

      const main = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 * s, 0), matA);
      main.position.y = 2.25 * s;
      main.castShadow = true;
      const puff1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72 * s, 0), matB);
      puff1.position.set(0.55 * s, 2.0 * s, 0.35 * s);
      puff1.castShadow = true;
      const puff2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68 * s, 0), matB);
      puff2.position.set(-0.5 * s, 2.35 * s, -0.35 * s);
      puff2.castShadow = true;
      group.add(main, puff1, puff2);
    }
  } else if (def.kind === 'rock' || def.kind === 'ironRock') {
    group.add(makeContactShadow(shadowTex, 1.05 * s, 0.45));
    const rockColor = def.kind === 'ironRock' ? '#64748b' : '#94a3b8';
    const rockMat = new THREE.MeshStandardMaterial({ color: rockColor, roughness: 0.9, flatShading: true });
    const main = new THREE.Mesh(new THREE.DodecahedronGeometry(0.82 * s, 0), rockMat);
    main.position.y = 0.52 * s;
    main.scale.set(1.15, 0.85, 1.0);
    main.castShadow = true;
    const side = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52 * s, 0), rockMat);
    side.position.set(0.55 * s, 0.35 * s, 0.25 * s);
    side.castShadow = true;
    group.add(main, side);

    if (def.kind === 'ironRock') {
      const oreMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.78, roughness: 0.25, flatShading: true });
      for (let i = 0; i < 3; i++) {
        const ore = new THREE.Mesh(new THREE.OctahedronGeometry(0.2 * s, 0), oreMat);
        ore.position.set((i - 1) * 0.38 * s, 0.65 * s + (i % 2) * 0.15 * s, 0.45 * s);
        group.add(ore);
      }
    } else {
      const moss = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42 * s, 0),
        new THREE.MeshStandardMaterial({ color: '#65a30d', roughness: 0.85, flatShading: true }),
      );
      moss.position.set(-0.2 * s, 0.92 * s, -0.1 * s);
      moss.scale.set(1.2, 0.35, 1.1);
      group.add(moss);
    }
  } else {
    // Glowing Sky Crystal or Gold Crystal
    group.add(makeContactShadow(shadowTex, 1.0 * s, 0.45));
    const isGold = def.kind === 'goldCrystal';
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: isGold ? '#fbbf24' : '#38bdf8',
      emissive: isGold ? '#d97706' : '#6366f1',
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1.0,
      transmission: isSoftwareGl ? 0 : 0.35,
      ior: 1.6,
      flatShading: true,
    });
    const baseMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.88, flatShading: true });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * s, 0.82 * s, 0.28 * s, 6), baseMat);
    base.position.y = 0.14 * s;
    group.add(base);

    const shardConfigs: [number, number, number, number, number][] = [
      [0, 1.1 * s, 0, 0.32 * s, 1.75 * s],
      [-0.35 * s, 0.75 * s, 0.25 * s, 0.2 * s, 1.15 * s],
      [0.36 * s, 0.7 * s, -0.2 * s, 0.22 * s, 1.1 * s],
    ];
    shardConfigs.forEach(([x, y, z, rad, h], idx) => {
      const shard = new THREE.Mesh(new THREE.CylinderGeometry(0.02, rad, h, 6), crystalMat);
      shard.position.set(x, y, z);
      shard.rotation.z = idx === 1 ? 0.3 : idx === 2 ? -0.28 : 0;
      shard.rotation.x = idx === 1 ? 0.2 : 0;
      shard.castShadow = true;
      group.add(shard);
    });
  }

  return group;
}

export function createCoinModel(shadowTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  group.add(makeContactShadow(shadowTex, 0.42, 0.35));

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#d97706',
    emissiveIntensity: 0.32,
    metalness: 0.88,
    roughness: 0.18,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    metalness: 0.9,
    roughness: 0.15,
  });

  const coinBody = new THREE.Group();
  coinBody.position.y = 0.65;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 10), goldMat);
  disc.rotation.x = Math.PI / 2;
  disc.castShadow = true;
  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), rimMat);
  emblem.scale.set(1, 1, 0.45);
  coinBody.add(disc, emblem);
  group.add(coinBody);
  group.userData.coinBody = coinBody;

  return group;
}

export function createChestModel(shadowTex: THREE.Texture): { group: THREE.Group; lid: THREE.Group } {
  const group = new THREE.Group();
  group.add(makeContactShadow(shadowTex, 0.85, 0.48));

  const woodMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.22 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.56, 0.76), woodMat);
  box.position.y = 0.28;
  box.castShadow = true;
  group.add(box);

  // Metal straps on base
  for (const x of [-0.42, 0.42]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.58, 0.8), goldMat);
    strap.position.set(x, 0.29, 0);
    group.add(strap);
  }

  // Hinged lid group
  const lid = new THREE.Group();
  lid.position.set(0, 0.56, -0.38);
  const lidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 8, 1, false, 0, Math.PI), woodMat);
  lidMesh.rotation.z = Math.PI / 2;
  lidMesh.rotation.x = -Math.PI / 2;
  lidMesh.position.set(0, 0, 0.38);
  lidMesh.castShadow = true;
  lid.add(lidMesh);

  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.1), goldMat);
  lock.position.set(0, -0.02, 0.78);
  lid.add(lock);

  group.add(lid);
  return { group, lid };
}

export function buildStructureVisual(
  def: StructureDef,
  tierLevel: number,
  shadowTex: THREE.Texture,
): { group: THREE.Group; spinner?: THREE.Object3D } {
  const group = new THREE.Group();
  let spinner: THREE.Object3D | undefined;

  group.add(makeContactShadow(shadowTex, 2.2, 0.42));

  const woodMat = new THREE.MeshStandardMaterial({ color: '#9a5b2d', roughness: 0.78 });
  const timberMat = new THREE.MeshStandardMaterial({ color: '#5c3419', roughness: 0.84 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.88, flatShading: true });
  const roofRedMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.62, flatShading: true });
  const roofBlueMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.58, flatShading: true });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.86, roughness: 0.2 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: '#7dd3fc',
    emissive: '#38bdf8',
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  // Tier 0: Construction plot with wooden stakes & blueprint sign
  if (tierLevel === 0) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.85, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 }),
    );
    pad.position.y = 0.06;
    pad.receiveShadow = true;
    group.add(pad);

    for (const [sx, sz] of [
      [-1.1, -1.1],
      [1.1, -1.1],
      [-1.1, 1.1],
      [1.1, 1.1],
    ]) {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.55, 6), timberMat);
      stake.position.set(sx, 0.28, sz);
      group.add(stake);
    }

    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), timberMat);
    signPost.position.set(0, 0.45, 1.35);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.08), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0369a1', emissiveIntensity: 0.35 }));
    signBoard.position.set(0, 0.88, 1.35);
    group.add(signPost, signBoard);
    return { group };
  }

  // Tier 1-3: Rich progressive multi-part silhouettes tailored by structure type
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(2.8 + tierLevel * 0.25, 0.28, 2.8 + tierLevel * 0.25), stoneMat);
  foundation.position.y = 0.14;
  foundation.receiveShadow = true;
  foundation.castShadow = true;
  group.add(foundation);

  if (def.type === 'windmill') {
    const towerH = 1.6 + tierLevel * 0.85;
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.9 + tierLevel * 0.12, towerH, 8),
      tierLevel >= 3 ? stoneMat : woodMat,
    );
    tower.position.y = 0.28 + towerH / 2;
    tower.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.85, 8), roofBlueMat);
    cap.position.y = 0.28 + towerH + 0.4;
    group.add(tower, cap);

    const hub = new THREE.Group();
    hub.position.set(0, 0.28 + towerH - 0.3, 0.72);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.35, 8), goldMat);
    axle.rotation.x = Math.PI / 2;
    hub.add(axle);

    const bladeCount = tierLevel === 1 ? 2 : 4;
    const bladeLen = 1.1 + tierLevel * 0.35;
    for (let i = 0; i < bladeCount; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / bladeCount) * Math.PI * 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.08, bladeLen, 0.06), timberMat);
      spar.position.y = bladeLen / 2;
      const sail = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, bladeLen * 0.72, 0.03),
        new THREE.MeshStandardMaterial({ color: tierLevel >= 3 ? '#fef08a' : '#f8fafc', roughness: 0.65 }),
      );
      sail.position.set(0.18, bladeLen * 0.56, 0.02);
      arm.add(spar, sail);
      hub.add(arm);
    }
    group.add(hub);
    spinner = hub;
  } else if (def.type === 'observatory' || def.type === 'beacon') {
    const isBeacon = def.type === 'beacon';
    const baseCol = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 0.9 + tierLevel * 0.45, 8), stoneMat);
    baseCol.position.y = 0.28 + (0.9 + tierLevel * 0.45) / 2;
    baseCol.castShadow = true;
    group.add(baseCol);

    if (tierLevel >= 2) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.5 + tierLevel * 0.4, 6), isBeacon ? goldMat : stoneMat);
        pillar.position.set(Math.cos(a) * 1.15, 1.1 + tierLevel * 0.2, Math.sin(a) * 1.15);
        pillar.castShadow = true;
        group.add(pillar);
      }
    }

    const domeMat = isBeacon ? goldMat : roofBlueMat;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.position.y = 1.1 + tierLevel * 0.45;
    group.add(dome);

    const orbGroup = new THREE.Group();
    orbGroup.position.y = 2.4 + tierLevel * 0.65;
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42 + tierLevel * 0.1, 0),
      isBeacon
        ? new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 1.0, roughness: 0.15 })
        : glowMat,
    );
    orbGroup.add(core);

    if (tierLevel >= 2) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 18), goldMat);
      ring.rotation.x = Math.PI / 3;
      orbGroup.add(ring);
    }
    if (tierLevel >= 3) {
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.05, 6, 18), glowMat);
      ring2.rotation.y = Math.PI / 4;
      orbGroup.add(ring2);
    }
    group.add(orbGroup);
    spinner = orbGroup;
  } else {
    // Cabin, Lodge, Treehouse, Forge, Derrick
    if (tierLevel === 1) {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.1, 1.75), woodMat);
      body.position.y = 0.83;
      body.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.95, 4), roofRedMat);
      roof.position.y = 1.85;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.1), timberMat);
      door.position.set(0, 0.64, 0.9);
      group.add(body, roof, door);
    } else if (tierLevel === 2) {
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.45, 2.0), woodMat);
      body.position.y = 1.0;
      body.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.15, 4), def.type === 'forge' ? stoneMat : roofRedMat);
      roof.position.y = 2.25;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.35, 0.4), stoneMat);
      chimney.position.set(0.68, 2.1, -0.45);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.1), glowMat);
      win.position.set(-0.55, 1.15, 1.02);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.84, 0.1), timberMat);
      door.position.set(0.32, 0.7, 1.02);
      group.add(body, roof, chimney, win, door);
    } else {
      // Tier 3 Grand Villa / Masterwork Building
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.45, 2.3), stoneMat);
      lower.position.y = 1.0;
      lower.castShadow = true;
      const upper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.9), woodMat);
      upper.position.y = 2.3;
      upper.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.2, 4), roofBlueMat);
      roof.position.y = 3.45;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.15, 0.75), timberMat);
      balcony.position.set(0, 1.72, 1.25);
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
      spire.position.y = 4.25;
      const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.1), glowMat);
      win1.position.set(-0.55, 2.3, 0.96);
      const win2 = win1.clone();
      win2.position.x = 0.55;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.12), goldMat);
      door.position.set(0, 0.75, 1.16);
      group.add(lower, upper, roof, balcony, spire, win1, win2, door);
      spinner = spire;
    }
  }

  group.rotation.y = def.rotationY;
  return { group, spinner };
}
