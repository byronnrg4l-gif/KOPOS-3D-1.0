import * as THREE from 'three';

export interface PlatformBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
}

export type TrashZone = 'inner' | 'outer';
export type TrashSize = 'small' | 'medium' | 'large';

export interface TrashCanEntity {
  id: number;
  zone: TrashZone;
  size: TrashSize;
  scale: number;
  restoreDuration: number;
  x: number;
  z: number;
  group: THREE.Group;
  canBody: THREE.Group;
  lid: THREE.Mesh;
  litterGroup: THREE.Group;
  litterPieces: Array<{
    mesh: THREE.Mesh;
    targetX: number;
    targetZ: number;
    rotY: number;
    rotX: number;
  }>;
  progressRing: THREE.Mesh;
  tipAngle: number;
  knocked: boolean;
  restoreProgress: number;
  cooldown: number;
}

export interface CaretakerRig {
  id: number;
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  x: number;
  z: number;
  yaw: number;
  patrolPoints: Array<[number, number]>;
  patrolIndex: number;
  targetCanId: number | null;
  sweeping: boolean;
  chasingKopos: boolean;
  shooCooldown: number;
}

export type ParentState = 'guarding' | 'chasing' | 'fetching' | 'returning';
export type ItemState = 'bench' | 'kopos' | 'ground' | 'parent';

export interface StealItem {
  id: number;
  familyId: number;
  label: string;
  mesh: THREE.Group;
  homeX: number;
  homeY: number;
  homeZ: number;
  x: number;
  z: number;
  state: ItemState;
  cooldown: number;
}

export interface FamilyEntity {
  id: number;
  colorName: string;
  bagColor: number;
  // Kid
  kidGroup: THREE.Group;
  kidX: number;
  kidZ: number;
  kidTumbleTimer: number;
  kidTumbleAngle: number;
  kidKnockedOnce: boolean;
  lollipop: THREE.Group;
  carriedLollipop: THREE.Group;
  candyTaken: boolean;
  // Parent
  parentGroup: THREE.Group;
  parentLeftLeg: THREE.Group;
  parentRightLeg: THREE.Group;
  parentLeftArm: THREE.Group;
  parentRightArm: THREE.Group;
  parentHead: THREE.Group;
  parentX: number;
  parentZ: number;
  parentHomeX: number;
  parentHomeZ: number;
  parentYaw: number;
  parentState: ParentState;
  targetItemId: number | null;
  kickTimer: number;
  // Bench & 2 stealable items!
  benchX: number;
  benchZ: number;
  items: [StealItem, StealItem];
  alertSprite: THREE.Sprite;
}

export interface GuardDogEntity {
  id: number;
  familyId: number;
  group: THREE.Group;
  legs: THREE.Group[];
  tail: THREE.Group;
  centerX: number;
  centerZ: number;
  orbitRadius: number;
  orbitSpeed: number;
  angle: number;
  x: number;
  z: number;
  yaw: number;
  pushCooldown: number;
  lungeTimer: number;
}

export interface ExtraKidAnim {
  group: THREE.Group;
  centerX: number;
  centerZ: number;
  baseY: number;
  radius: number;
  speed: number;
  phase: number;
  x: number;
  z: number;
  tumbleTimer: number;
  tumbleAngle: number;
  knockedOnce: boolean;
  angle: number;
}

export interface DoveEntity {
  id: 'parkour_west' | 'parkour_east' | 'parkour_south';
  label: string;
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  ring: THREE.Mesh;
  waypoints: Array<[number, number, number]>; // [x, topY, z]
  stepIndex: number;
  x: number;
  y: number;
  z: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  flying: boolean;
  flyT: number;
  startX: number;
  startY: number;
  startZ: number;
  caught: boolean;
}

export interface MidnaRig {
  group: THREE.Group;
  tail: THREE.Group;
  markerSprite: THREE.Sprite;
  x: number;
  y: number;
  z: number;
}

export interface StarEntity {
  id: 'trash_inner' | 'trash_outer' | 'candy' | 'kids' | 'parkour_west' | 'parkour_east' | 'parkour_south';
  label: string;
  group: THREE.Group;
  baseY: number;
  x: number;
  z: number;
  collected: boolean;
  unlocked: boolean;
}

export interface FountainAnim {
  waterSurface: THREE.Mesh;
  ripples: THREE.Mesh[];
  droplets: Array<{
    mesh: THREE.Mesh;
    angle: number;
    tier: number;
    phaseOffset: number;
    speed: number;
    radiusScale: number;
    heightScale: number;
  }>;
}

export interface PlaygroundAnim {
  swings: THREE.Group[];
  seesaw: THREE.Group;
  extraKids: ExtraKidAnim[];
}

export interface NevaRig {
  group: THREE.Group;
  chest: THREE.Group;
  zs: THREE.Sprite[];
  infoSprite: THREE.Sprite;
  x: number;
  z: number;
}

export interface WorldRefs {
  platforms: PlatformBox[];
  trashCans: TrashCanEntity[];
  caretakers: CaretakerRig[];
  families: FamilyEntity[];
  guardDogs: GuardDogEntity[];
  doves: DoveEntity[];
  midna: MidnaRig;
  stars: StarEntity[];
  fountain: FountainAnim;
  playground: PlaygroundAnim;
  neva: NevaRig;
  cleanup: () => void;
}

export const NEVA_POS = { x: 4.4, z: -16.8 };
export const MIDNA_TREE_POS = { x: -3.4, z: 11.2 };
export const STAIR_START_Z = -17.5;
export const STAIR_END_Z = -21.5;
export const TERRACE_END_Z = -34.5;
export const OUTER_WALL_RADIUS = 18.7;

export function buildPiscoElquiWorld(scene: THREE.Scene): WorldRefs {
  const matCache = new Map<string, THREE.MeshLambertMaterial>();
  const getMat = (color: number, emissive = 0) => {
    const key = `${color}_${emissive}`;
    let m = matCache.get(key);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color, flatShading: true, emissive });
      matCache.set(key, m);
    }
    return m;
  };

  const mesh = (
    geo: THREE.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
    emissive = 0,
  ) => {
    const m = new THREE.Mesh(geo, getMat(color, emissive));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const ball = (r: number, ws = 10, hs = 8) => new THREE.SphereGeometry(r, ws, hs);
  const cone = (r: number, h: number, s = 6) => new THREE.ConeGeometry(r, h, s);

  const platforms: PlatformBox[] = [];
  const texturesToDispose: THREE.Texture[] = [];

  // =========================================================================
  // EXPANDED VALLEY GROUND & WIDE OUTER PROMENADE
  // =========================================================================
  mesh(box(128, 1, 128), 0xc8af82, 0, -0.5, 0);
  const grassApron = mesh(new THREE.CylinderGeometry(20.4, 21.0, 0.04, 24), 0x8da85d, 0, -0.01, 0);
  grassApron.receiveShadow = true;

  const outerPromenade = mesh(new THREE.CylinderGeometry(18.4, 18.6, 0.06, 20), 0xd4c3a4, 0, 0.01, 0);
  outerPromenade.receiveShadow = true;
  const outerTrim = mesh(new THREE.RingGeometry(17.7, 18.15, 24), 0xb9785a, 0, 0.048, 0);
  outerTrim.rotation.x = -Math.PI / 2;
  outerTrim.castShadow = false;
  const innerTrim = mesh(new THREE.RingGeometry(13.0, 13.35, 24), 0xb9785a, 0, 0.049, 0);
  innerTrim.rotation.x = -Math.PI / 2;
  innerTrim.castShadow = false;

  const innerPlaza = mesh(new THREE.CylinderGeometry(8.5, 8.7, 0.1, 8), 0xe1d4bd, 0, 0.04, 0);
  innerPlaza.rotation.y = Math.PI / 8;

  const centerRing = mesh(new THREE.CylinderGeometry(4.0, 4.1, 0.12, 16), 0xcfc1a8, 0, 0.05, 0);
  centerRing.receiveShadow = true;

  mesh(box(2.6, 0.13, 39.0), 0xb9785a, 0, 0.065, 0);
  mesh(box(39.0, 0.13, 2.6), 0xb9785a, 0, 0.068, 0);
  for (const s of [-1.38, 1.38]) {
    mesh(box(0.16, 0.145, 38.8), 0xeae0ce, s, 0.072, 0);
    mesh(box(38.8, 0.145, 0.16), 0xeae0ce, 0, 0.074, s);
  }

  // =========================================================================
  // LOW STONE & ADOBE WALL ENCIRCLING THE PLAZA (4 ENTRANCES)
  // =========================================================================
  const wallGroup = new THREE.Group();
  scene.add(wallGroup);
  const wallHeight = 0.68;
  const segCount = 32;
  for (let i = 0; i < segCount; i++) {
    const a = ((i + 0.5) / segCount) * Math.PI * 2;
    const wx = Math.sin(a) * OUTER_WALL_RADIUS;
    const wz = Math.cos(a) * OUTER_WALL_RADIUS;
    const distN = Math.abs(wx) < 2.9 && wz < -14;
    const distS = Math.abs(wx) < 2.9 && wz > 14;
    const distE = Math.abs(wz) < 2.9 && wx > 14;
    const distW = Math.abs(wz) < 2.9 && wx < -14;
    if (distN || distS || distE || distW) continue;
    const seg = new THREE.Group();
    seg.position.set(wx, 0, wz);
    seg.rotation.y = a;
    wallGroup.add(seg);
    mesh(box(3.55, wallHeight, 0.52), 0xe8d9be, 0, wallHeight / 2, 0, seg);
    mesh(box(3.7, 0.12, 0.66), 0xb86d4c, 0, wallHeight + 0.04, 0, seg);
    mesh(box(3.62, 0.18, 0.62), 0x9c9284, 0, 0.09, 0, seg);
  }

  const gatePillars: Array<[number, number]> = [
    [-2.55, 18.6],
    [2.55, 18.6],
    [-2.55, -18.6],
    [2.55, -18.6],
    [18.6, -2.55],
    [18.6, 2.55],
    [-18.6, -2.55],
    [-18.6, 2.55],
  ];
  const flowerPotsCols = [0xe04868, 0xf27d3b, 0x9b54c2, 0xee4c4c];
  gatePillars.forEach(([px, pz], idx) => {
    mesh(box(0.82, 1.15, 0.82), 0xdfd0b4, px, 0.57, pz, wallGroup);
    mesh(box(0.98, 0.16, 0.98), 0xa8583c, px, 1.2, pz, wallGroup);
    mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.28, 7), 0xb85e3c, px, 1.42, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.26, 0), 0x3b7a37, px, 1.66, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.13, 0), flowerPotsCols[idx % 4], px + 0.12, 1.82, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.12, 0), flowerPotsCols[(idx + 1) % 4], px - 0.11, 1.8, pz + 0.08, wallGroup);
  });

  // =========================================================================
  // ANIMATED FOUNTAIN (PILETA)
  // =========================================================================
  const fountainGroup = new THREE.Group();
  scene.add(fountainGroup);
  mesh(new THREE.CylinderGeometry(2.15, 2.32, 0.62, 8), 0x9aa5ad, 0, 0.31, 0, fountainGroup).rotation.y =
    Math.PI / 8;
  const basinRim = mesh(new THREE.TorusGeometry(1.96, 0.2, 6, 8), 0xb2bcc2, 0, 0.62, 0, fountainGroup);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.rotation.z = Math.PI / 8;

  const waterMat = new THREE.MeshLambertMaterial({
    color: 0x3ba8dc,
    emissive: 0x0c3e5e,
    flatShading: true,
    transparent: true,
    opacity: 0.9,
  });
  const waterSurface = new THREE.Mesh(new THREE.CylinderGeometry(1.86, 1.86, 0.08, 12), waterMat);
  waterSurface.position.set(0, 0.57, 0);
  waterSurface.receiveShadow = true;
  fountainGroup.add(waterSurface);

  mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.5, 8), 0x929ea6, 0, 1.22, 0, fountainGroup);
  mesh(new THREE.CylinderGeometry(0.95, 0.45, 0.28, 8), 0xb0bac0, 0, 1.98, 0, fountainGroup);
  mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.06, 8), 0x4bc0ee, 0, 2.13, 0, fountainGroup);
  mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.62, 8), 0x8e99a1, 0, 2.4, 0, fountainGroup);
  mesh(ball(0.22, 8, 6), 0x6f7b83, 0, 2.75, 0, fountainGroup);
  for (const x of [-0.32, 0.32]) {
    mesh(cone(0.2, 0.62, 6), 0x66727a, x, 2.38, 0, fountainGroup);
    mesh(ball(0.14, 7, 6), 0x77838b, x, 2.72, 0, fountainGroup);
  }

  const ripples: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xdff6ff,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 16), rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.635, 0);
    fountainGroup.add(ring);
    ripples.push(ring);
  }

  const dropGeo = new THREE.SphereGeometry(0.065, 5, 4);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xe3f8ff, transparent: true, opacity: 0.88 });
  const droplets: FountainAnim['droplets'] = [];
  for (let i = 0; i < 24; i++) {
    const tier = i < 8 ? 0 : 1;
    const angle = tier === 0 ? (i / 8) * Math.PI * 2 : ((i - 8) / 16) * Math.PI * 2;
    const dm = new THREE.Mesh(dropGeo, dropMat);
    fountainGroup.add(dm);
    droplets.push({
      mesh: dm,
      angle,
      tier,
      phaseOffset: tier === 0 ? (i % 4) * 0.25 : ((i - 8) % 4) * 0.25,
      speed: tier === 0 ? 1.55 : 1.15,
      radiusScale: tier === 0 ? 0.68 : 1.48,
      heightScale: tier === 0 ? 1.15 : 0.72,
    });
  }

  const makeBench = (x: number, z: number, rotY: number, accentColor = 0x8d5b34) => {
    const g = new THREE.Group();
    g.position.set(x, 0.08, z);
    g.rotation.y = rotY;
    scene.add(g);
    mesh(box(2.35, 0.14, 0.68), accentColor, 0, 0.5, 0, g);
    mesh(box(2.35, 0.46, 0.11), 0x7c4e2a, 0, 0.84, -0.3, g);
    for (const k of [-0.95, 0.95]) {
      mesh(box(0.14, 0.5, 0.56), 0x2f3438, k, 0.25, 0, g);
      mesh(box(0.12, 0.1, 0.56), 0x2f3438, k, 0.68, -0.02, g);
    }
    return g;
  };

  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    const bx = Math.sin(a) * 6.6;
    const bz = Math.cos(a) * 6.6;
    makeBench(bx, bz, Math.atan2(-bx, -bz));
  }

  for (let i = 0; i < 4; i++) {
    const a = ((i * 90 + 45) * Math.PI) / 180;
    for (const lr of [8.2, 17.3]) {
      const lx = Math.sin(a) * lr;
      const lz = Math.cos(a) * lr;
      mesh(new THREE.CylinderGeometry(0.075, 0.11, 2.85, 6), 0x2b2f33, lx, 1.42, lz);
      mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.1, 6), 0x2b2f33, lx, 2.75, lz);
      mesh(ball(0.24, 8, 6), 0xfff0b2, lx, 2.98, lz, scene, 0x4b3f1c);
    }
  }

  // =========================================================================
  // LUSH VEGETATION (ROSES, JACARANDAS, CYPRESS, LAVENDER, BOUGAINVILLEA)
  // =========================================================================
  const roseColors = [0xd6364f, 0xee6c82, 0xf7b2bd, 0xf5c84c, 0xfbf4ec, 0xc75bd6];
  const bushGeo = new THREE.IcosahedronGeometry(0.55, 0);
  const roseGeo = new THREE.IcosahedronGeometry(0.14, 0);

  for (let q = 0; q < 4; q++) {
    const baseAngle = q * (Math.PI / 2) + Math.PI / 4;
    for (let s = -1; s <= 1; s++) {
      const a = baseAngle + s * 0.29;
      const bedR = 10.6;
      const gx = Math.sin(a) * bedR;
      const gz = Math.cos(a) * bedR;
      if (
        Math.hypot(gx - MIDNA_TREE_POS.x, gz - MIDNA_TREE_POS.z) < 3.4 ||
        Math.hypot(gx - NEVA_POS.x, gz - NEVA_POS.z) < 3.4
      ) {
        continue;
      }
      const bed = new THREE.Group();
      bed.position.set(gx, 0.08, gz);
      bed.rotation.y = a;
      scene.add(bed);
      mesh(box(3.3, 0.22, 2.55), 0x6b4f35, 0, 0.11, 0, bed);
      mesh(box(3.55, 0.26, 0.22), 0xa89f91, 0, 0.13, -1.28, bed);
      mesh(box(3.55, 0.26, 0.22), 0xa89f91, 0, 0.13, 1.28, bed);
      for (let r = 0; r < 3; r++) {
        const rx = -1.05 + r * 1.05;
        const rz = r % 2 === 0 ? 0.35 : -0.32;
        const bush = mesh(bushGeo, r % 2 === 0 ? 0x3b7a37 : 0x4b8f42, rx, 0.44, rz, bed);
        bush.scale.set(1.08, 0.88, 0.98);
        for (let f = 0; f < 5; f++) {
          const fa = (f / 5) * Math.PI * 2 + r + q;
          const col = roseColors[(q + r + f) % roseColors.length];
          mesh(
            roseGeo,
            col,
            rx + Math.cos(fa) * 0.32,
            0.72 + (f % 2) * 0.14,
            rz + Math.sin(fa) * 0.3,
            bed,
          );
        }
      }
      for (const lx of [-1.2, 0, 1.2]) {
        mesh(cone(0.22, 0.42, 5), 0x8e6cc4, lx, 0.38, 0.98, bed);
      }
    }

    for (const dt of [-0.36, 0.36]) {
      const ta = baseAngle + dt;
      const tr = 12.1;
      const tx = Math.sin(ta) * tr;
      const tz = Math.cos(ta) * tr;
      if (
        Math.hypot(tx - MIDNA_TREE_POS.x, tz - MIDNA_TREE_POS.z) < 5.6 ||
        Math.hypot(tx - NEVA_POS.x, tz - NEVA_POS.z) < 4.5
      ) {
        continue;
      }
      mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.35, 6), 0x764f30, tx, 1.17, tz);
      const isJacaranda = (q === 0 && dt < 0) || (q === 2 && dt > 0);
      const canopyMain = isJacaranda ? 0x8e6fd4 : dt < 0 ? 0x4d8a3c : 0x5c9b45;
      const canopySub = isJacaranda ? 0x7859bd : 0x3d7330;
      mesh(new THREE.IcosahedronGeometry(1.65, 0), canopyMain, tx, 3.15, tz);
      mesh(new THREE.IcosahedronGeometry(1.12, 0), canopySub, tx + 0.55, 2.75, tz - 0.32);
      mesh(new THREE.IcosahedronGeometry(0.92, 0), canopyMain, tx - 0.48, 2.8, tz + 0.35);
    }

    for (const ds of [-0.42, 0, 0.42]) {
      const sa = baseAngle + ds;
      const sr = 17.65;
      const sx = Math.sin(sa) * sr;
      const sz = Math.cos(sa) * sr;
      mesh(new THREE.IcosahedronGeometry(0.45, 0), ds === 0 ? 0x3f823a : 0x4d9444, sx, 0.35, sz);
      if (ds === 0) {
        mesh(roseGeo, 0xe04885, sx + 0.16, 0.65, sz + 0.1);
        mesh(roseGeo, 0xf7b2bd, sx - 0.15, 0.62, sz - 0.1);
      }
    }
  }

  const treeSpots: Array<[number, number, 'shade' | 'cypress' | 'jacaranda']> = [
    [-22, 16, 'shade'],
    [22, 17, 'jacaranda'],
    [-25, -20, 'shade'],
    [25, -18, 'shade'],
    [-14, 24, 'cypress'],
    [-11, 25, 'cypress'],
    [13, 24, 'shade'],
    [17, 23, 'cypress'],
    [-24, 3, 'jacaranda'],
    [24, 3, 'shade'],
    [-21, -13, 'cypress'],
    [22, -13, 'cypress'],
    [-27, 20, 'shade'],
    [27, 19, 'shade'],
    [-19, -31, 'jacaranda'],
    [24, -31, 'shade'],
  ];
  for (const [tx, tz, kind] of treeSpots) {
    if (kind === 'cypress') {
      mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 5), 0x6b472b, tx, 0.7, tz);
      mesh(cone(0.9, 4.6, 7), 0x2f6336, tx, 3.2, tz);
      mesh(cone(0.68, 2.8, 7), 0x3b7641, tx, 4.6, tz);
    } else {
      const mainC = kind === 'jacaranda' ? 0x8e6fd4 : 0x4b8739;
      const altC = kind === 'jacaranda' ? 0x7455b8 : 0x3d7030;
      mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.6, 6), 0x754e2f, tx, 1.3, tz);
      mesh(new THREE.IcosahedronGeometry(1.85, 0), mainC, tx, 3.45, tz);
      mesh(new THREE.IcosahedronGeometry(1.25, 0), altC, tx + 0.7, 3.0, tz - 0.35);
    }
  }

  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + 0.16;
    const rx = Math.sin(a) * 19.7;
    const rz = Math.cos(a) * 19.7;
    if (Math.abs(rx) < 3.4 || Math.abs(rz) < 3.4) continue;
    const b = mesh(new THREE.IcosahedronGeometry(0.68, 0), i % 2 === 0 ? 0x3f7b38 : 0x528f43, rx, 0.42, rz);
    b.scale.set(1.15, 0.8, 1.05);
    if (i % 3 === 0) {
      mesh(roseGeo, 0xd9387a, rx + 0.25, 0.78, rz + 0.18);
      mesh(roseGeo, 0xee5d96, rx - 0.22, 0.74, rz - 0.14);
    }
  }

  // =========================================================================
  // BADGE SPRITE TEXTURE HELPER
  // =========================================================================
  const makeBadgeTexture = (bg: string, symbol: string) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(64, 64, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 70px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, 64, 68);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    texturesToDispose.push(tex);
    return tex;
  };

  // =========================================================================
  // MIDNA — BLACK TORTOISESHELL (CAREY) CAT RESTING IN A CLEAR JACARANDA TREE!
  // =========================================================================
  const midnaTree = new THREE.Group();
  midnaTree.position.set(MIDNA_TREE_POS.x, 0, MIDNA_TREE_POS.z);
  scene.add(midnaTree);
  // Subtle purple lavender circle on the ground so Midna's tree is unmistakable
  const midnaRing = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.38, 18),
    new THREE.MeshBasicMaterial({
      color: 0xb784f0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  midnaRing.rotation.x = -Math.PI / 2;
  midnaRing.position.set(0.35, 0.12, 0.1);
  midnaTree.add(midnaRing);
  mesh(new THREE.CylinderGeometry(0.3, 0.42, 2.95, 7), 0x6f4a2d, -0.35, 1.47, -0.1, midnaTree);
  // Open sunny horizontal branch pointing clearly toward the South walkway (+X)
  const branch = mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.35, 6), 0x6f4a2d, 0.65, 1.85, 0, midnaTree);
  branch.rotation.z = Math.PI / 2 - 0.08;
  // High jacaranda canopy offset behind the trunk so it never hides Midna!
  mesh(new THREE.IcosahedronGeometry(1.65, 0), 0x8e6fd4, -0.65, 4.15, -0.35, midnaTree);
  mesh(new THREE.IcosahedronGeometry(1.1, 0), 0x7455b8, 0.15, 3.85, -0.55, midnaTree);
  // Little stepping crate so Kopos can hop up right beside Midna too!
  mesh(box(1.15, 0.75, 1.15), 0xa87c4a, 1.35, 0.375, 0.65, midnaTree);
  platforms.push({
    minX: MIDNA_TREE_POS.x + 1.35 - 0.58,
    maxX: MIDNA_TREE_POS.x + 1.35 + 0.58,
    minZ: MIDNA_TREE_POS.z + 0.65 - 0.58,
    maxZ: MIDNA_TREE_POS.z + 0.65 + 0.58,
    topY: 0.75,
  });

  // Midna tortoiseshell cat model (black base + amber/ginger/cream carey patches!)
  const midnaGroup = new THREE.Group();
  const midnaWorldPos = { x: MIDNA_TREE_POS.x + 1.15, y: 2.02, z: MIDNA_TREE_POS.z };
  midnaGroup.position.set(midnaWorldPos.x, midnaWorldPos.y, midnaWorldPos.z);
  midnaGroup.rotation.y = Math.PI * 0.52;
  scene.add(midnaGroup);

  const CAT_BLK = 0x1b1817;
  const CAT_ORANGE = 0xd4742c;
  const CAT_GOLD = 0xe8ab3f;
  const CAT_CREAM = 0xebd9b8;
  // Torso (curled loaf)
  mesh(ball(0.28, 9, 7), CAT_BLK, 0, 0.16, 0, midnaGroup).scale.set(0.95, 0.78, 1.32);
  // Tortoiseshell / carey mottled patches
  mesh(ball(0.14, 7, 6), CAT_ORANGE, 0.14, 0.24, -0.05, midnaGroup).scale.set(1, 0.75, 1.2);
  mesh(ball(0.12, 7, 6), CAT_GOLD, -0.13, 0.22, 0.12, midnaGroup).scale.set(1, 0.72, 1.1);
  mesh(ball(0.1, 7, 6), CAT_CREAM, 0.08, 0.14, -0.22, midnaGroup);
  // Head
  const mHead = new THREE.Group();
  mHead.position.set(0, 0.34, 0.34);
  midnaGroup.add(mHead);
  mesh(ball(0.2, 9, 7), CAT_BLK, 0, 0, 0, mHead).scale.set(1.08, 0.92, 0.95);
  // Carey facial blotch
  mesh(ball(0.1, 6, 5), CAT_ORANGE, 0.09, 0.04, 0.09, mHead);
  mesh(ball(0.06, 6, 5), CAT_GOLD, -0.11, -0.04, 0.13, mHead);
  // Pointy cat ears
  for (const s of [-1, 1]) {
    const ear = mesh(cone(0.075, 0.17, 4), s > 0 ? CAT_BLK : CAT_ORANGE, s * 0.13, 0.2, -0.02, mHead);
    ear.rotation.z = s * -0.22;
    // Luminous amber-green cat eyes
    mesh(ball(0.036, 6, 5), 0xc7e649, s * 0.075, 0.03, 0.165, mHead);
    mesh(box(0.015, 0.04, 0.02), 0x111111, s * 0.075, 0.03, 0.195, mHead);
  }
  mesh(ball(0.025, 5, 4), 0xd47b8c, 0, -0.025, 0.195, mHead);
  // Tucked paws
  for (const s of [-1, 1]) {
    mesh(ball(0.075, 6, 5), s > 0 ? CAT_CREAM : CAT_BLK, s * 0.11, 0.04, 0.28, midnaGroup).scale.set(0.9, 0.65, 1.2);
  }
  // Relaxed dangling tortoiseshell tail
  const midnaTail = new THREE.Group();
  midnaTail.position.set(0, 0.16, -0.32);
  midnaGroup.add(midnaTail);
  mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.45, 6), CAT_BLK, 0, -0.14, -0.12, midnaTail).rotation.x = 0.6;
  mesh(ball(0.055, 6, 5), CAT_ORANGE, 0, -0.32, -0.22, midnaTail);

  const midnaSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeBadgeTexture('#6f3991', 'M'), transparent: true }),
  );
  midnaSprite.position.set(midnaWorldPos.x, midnaWorldPos.y + 1.05, midnaWorldPos.z);
  midnaSprite.scale.set(0.68, 0.68, 1);
  scene.add(midnaSprite);

  // =========================================================================
  // ENLARGED, CLIMBABLE IGLESIA DE PISCO ELQUI!
  // =========================================================================
  // Wider terrace (16 x 13)
  mesh(box(16, 3, 13), 0xa89a86, 0, 1.5, -28.0);
  for (let i = 0; i < 10; i++) {
    mesh(box(6, 0.3 * (i + 1), 0.4), i % 2 ? 0xcfc4b2 : 0xb9ad99, 0, 0.15 * (i + 1), -17.7 - 0.4 * i);
  }
  for (const sx of [-3.25, 3.25]) {
    for (let i = 0; i < 5; i++) {
      mesh(box(0.3, 1.1, 0.3), 0xf4efe2, sx, 0.6 * i + 0.75, -17.9 - 0.8 * i);
    }
  }
  for (const sx of [-5.5, 5.5]) mesh(box(5, 0.6, 0.2), 0xf4efe2, sx, 3.3, -21.6);

  // Planters on terrace
  for (const px of [-6.4, 6.4]) {
    mesh(new THREE.CylinderGeometry(0.45, 0.34, 0.46, 8), 0xb85e3c, px, 3.23, -22.6);
    mesh(new THREE.IcosahedronGeometry(0.46, 0), 0x3b7a37, px, 3.65, -22.6);
    mesh(roseGeo, 0xd9387a, px + 0.16, 4.02, -22.5);
    mesh(roseGeo, 0xf5c84c, px - 0.18, 3.98, -22.7);
  }

  // Enlarged Church Main Nave (8.4w x 4.6h x 8.0d -> base y=3.0, eave y=7.6)
  mesh(box(8.4, 4.6, 8.0), 0xf2c14e, 0, 5.3, -29.2);
  // Tiered CLIMBABLE red terracotta main roof
  mesh(box(9.2, 0.55, 8.8), 0xa8382b, 0, 7.6, -29.2);
  platforms.push({ minX: -4.6, maxX: 4.6, minZ: -33.6, maxZ: -24.8, topY: 7.88 });
  mesh(box(6.6, 0.9, 6.4), 0xb53f32, 0, 8.32, -29.2);
  platforms.push({ minX: -3.3, maxX: 3.3, minZ: -32.4, maxZ: -26.0, topY: 8.77 });
  const roofPeak = mesh(cone(4.6, 2.2, 4), 0x9c3226, 0, 9.85, -29.2);
  roofPeak.rotation.y = Math.PI / 4;
  platforms.push({ minX: -1.8, maxX: 1.8, minZ: -31.0, maxZ: -27.4, topY: 9.8 });

  // Grand Front Bell Tower (3.4w x 5.4h x 2.8d)
  mesh(box(3.4, 5.4, 2.8), 0xf2c14e, 0, 5.7, -24.6);
  mesh(box(1.4, 2.4, 0.15), 0x6b3b25, 0, 4.2, -23.15); // Arched main wooden door
  // Tower roof deck (climbable at y = 8.55!)
  mesh(box(4.0, 0.4, 3.4), 0xa8382b, 0, 8.4, -24.6);
  platforms.push({ minX: -2.0, maxX: 2.0, minZ: -26.3, maxZ: -22.9, topY: 8.6 });
  // Upper octagonal belfry drum
  mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.6, 8), 0xf2c14e, 0, 9.9, -24.6);
  mesh(ball(0.52), 0xf4efe2, 0, 10.0, -23.4).scale.z = 0.2; // Clock face!
  // Upper belfry balcony ledge (climbable at y = 11.35!)
  mesh(new THREE.CylinderGeometry(1.6, 1.45, 0.38, 8), 0xa8382b, 0, 11.2, -24.6);
  platforms.push({ minX: -1.5, maxX: 1.5, minZ: -26.1, maxZ: -23.1, topY: 11.39 });
  // Cupola, spire & cross
  mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.35, 8), 0xf2c14e, 0, 12.05, -24.6);
  mesh(cone(1.05, 2.1, 8), 0xa8382b, 0, 13.75, -24.6);
  mesh(box(0.14, 1.05, 0.14), 0xf4efe2, 0, 15.1, -24.6);
  mesh(box(0.62, 0.14, 0.14), 0xf4efe2, 0, 15.25, -24.6);

  // Climbable wooden balcony/ledge steps on BOTH sides of the church so Kopos can easily scale to the roof & tower!
  const churchSteps: Array<[number, number, number, number, number]> = [
    // x, z, w, d, topY
    [-5.4, -26.0, 2.2, 2.0, 4.45],
    [-5.3, -28.8, 2.1, 2.2, 5.95],
    [-4.9, -31.2, 2.2, 2.0, 7.2],
    [5.4, -26.0, 2.2, 2.0, 4.45],
    [5.3, -28.8, 2.1, 2.2, 5.95],
    [4.9, -31.2, 2.2, 2.0, 7.2],
    // Extra small step from tower roof up to belfry balcony!
    [0, -26.6, 2.0, 1.4, 9.95],
  ];
  for (const [sx, sz, sw, sd, topY] of churchSteps) {
    mesh(box(sw, 0.28, sd), 0xb8764a, sx, topY - 0.14, sz);
    mesh(box(sw + 0.1, 0.08, sd + 0.1), 0xf0cfa0, sx, topY - 0.04, sz);
    platforms.push({ minX: sx - sw / 2, maxX: sx + sw / 2, minZ: sz - sd / 2, maxZ: sz + sd / 2, topY });
  }

  // =========================================================================
  // CHILDREN'S PLAYGROUND + PLAYING KIDS
  // =========================================================================
  const pg = new THREE.Group();
  scene.add(pg);
  mesh(box(11.5, 0.1, 10.5), 0xe6cfa4, 15.8, 0.04, -23.8, pg);
  const borderCols = [0xe05d4e, 0x3f8ed6, 0xf2bc38, 0x4ead5b];
  for (let i = 0; i < 7; i++) {
    mesh(box(1.5, 0.35, 0.24), borderCols[i % 4], 10.8 + i * 1.65, 0.18, -29.0, pg);
    mesh(box(0.24, 0.35, 1.5), borderCols[(i + 1) % 4], 21.55, 0.18, -28.2 + i * 1.55, pg);
  }
  for (let i = 0; i < 3; i++) {
    mesh(box(1.5, 0.35, 0.24), borderCols[(i + 2) % 4], 17.5 + i * 1.65, 0.18, -18.5, pg);
  }

  const swingFrame = new THREE.Group();
  swingFrame.position.set(13.2, 0, -24.8);
  pg.add(swingFrame);
  mesh(box(3.4, 0.16, 0.16), 0x3c89c9, 0, 2.75, 0, swingFrame);
  for (const sx of [-1.6, 1.6]) {
    for (const sz of [-0.7, 0.7]) {
      const leg = mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.95, 6), 0xe05d4e, sx, 1.4, sz * 0.55, swingFrame);
      leg.rotation.x = sz > 0 ? -0.26 : 0.26;
    }
  }
  const swings: THREE.Group[] = [];
  for (const sx of [-0.65, 0.65]) {
    const sw = new THREE.Group();
    sw.position.set(sx, 2.72, 0);
    swingFrame.add(sw);
    for (const rx of [-0.28, 0.28]) {
      mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 4), 0x555b61, rx, -0.95, 0, sw);
    }
    mesh(box(0.66, 0.08, 0.3), 0xf2bc38, 0, -1.9, 0, sw);
    swings.push(sw);
  }

  const slideGroup = new THREE.Group();
  slideGroup.position.set(18.0, 0, -22.8);
  pg.add(slideGroup);
  mesh(box(1.5, 0.2, 1.5), 0xf2bc38, 0, 1.65, 0, slideGroup);
  for (const [lx, lz] of [
    [-0.65, -0.65],
    [0.65, -0.65],
    [-0.65, 0.65],
    [0.65, 0.65],
  ]) {
    mesh(box(0.14, 1.7, 0.14), 0x3c89c9, lx, 0.85, lz, slideGroup);
  }
  mesh(box(0.12, 0.65, 1.5), 0xe05d4e, -0.68, 2.05, 0, slideGroup);
  mesh(box(0.12, 0.65, 1.5), 0xe05d4e, 0.68, 2.05, 0, slideGroup);
  for (let i = 0; i < 4; i++) {
    mesh(box(1.1, 0.1, 0.14), 0x4ead5b, 0, 0.35 + i * 0.38, -0.95 + i * 0.1, slideGroup);
  }
  const chute = mesh(box(1.15, 0.12, 2.6), 0xe05d4e, 0, 0.9, 1.75, slideGroup);
  chute.rotation.x = 0.62;
  for (const rx of [-0.6, 0.6]) {
    const rail = mesh(box(0.12, 0.24, 2.6), 0xf2bc38, rx, 1.0, 1.75, slideGroup);
    rail.rotation.x = 0.62;
  }
  platforms.push({ minX: 17.25, maxX: 18.75, minZ: -23.55, maxZ: -22.05, topY: 1.75 });

  const seesawBase = new THREE.Group();
  seesawBase.position.set(17.2, 0, -26.8);
  pg.add(seesawBase);
  mesh(cone(0.38, 0.65, 4), 0x3c89c9, 0, 0.32, 0, seesawBase).rotation.y = Math.PI / 4;
  const seesaw = new THREE.Group();
  seesaw.position.set(0, 0.62, 0);
  seesawBase.add(seesaw);
  mesh(box(3.4, 0.14, 0.42), 0xf2bc38, 0, 0, 0, seesaw);
  for (const sx of [-1.45, 1.45]) {
    mesh(box(0.38, 0.14, 0.5), 0xe05d4e, sx, 0.1, 0, seesaw);
    mesh(box(0.1, 0.28, 0.38), 0x3c89c9, sx * 0.78, 0.2, 0, seesaw);
  }

  const stumps: Array<[number, number, number]> = [
    [13.4, -27.2, 0.45],
    [14.5, -27.9, 0.7],
    [15.6, -26.9, 0.95],
  ];
  for (const [sx, sz, sh] of stumps) {
    mesh(new THREE.CylinderGeometry(0.45, 0.5, sh, 7), 0x8f6239, sx, sh / 2, sz, pg);
    mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 7), 0xdcb989, sx, sh + 0.01, sz, pg);
    platforms.push({ minX: sx - 0.5, maxX: sx + 0.5, minZ: sz - 0.5, maxZ: sz + 0.5, topY: sh + 0.04 });
  }

  mesh(box(0.16, 1.9, 0.16), 0x7a502c, 11.4, 0.95, -18.6, pg);
  mesh(box(0.16, 1.9, 0.16), 0x7a502c, 14.2, 0.95, -18.6, pg);
  mesh(box(3.2, 0.45, 0.14), 0xf2bc38, 12.8, 1.95, -18.6, pg);

  const makeMiniKid = (shirtCol: number, shortsCol: number, hairCol: number) => {
    const k = new THREE.Group();
    mesh(box(0.36, 0.42, 0.24), shirtCol, 0, 0.58, 0, k);
    mesh(box(0.34, 0.26, 0.22), shortsCol, 0, 0.28, 0, k);
    mesh(ball(0.2, 8, 6), 0xe6b68d, 0, 0.96, 0, k);
    mesh(ball(0.2, 8, 5), hairCol, 0, 1.03, -0.04, k).scale.set(1.04, 0.72, 1.0);
    for (const s of [-1, 1]) {
      mesh(box(0.11, 0.22, 0.12), 0x3b352f, s * 0.1, 0.11, 0, k);
      mesh(box(0.1, 0.3, 0.1), shirtCol, s * 0.23, 0.62, 0.05, k).rotation.x = -0.35;
    }
    scene.add(k);
    return k;
  };

  const extraKids: ExtraKidAnim[] = [
    {
      group: makeMiniKid(0xf06584, 0x3c6da3, 0x3a2618),
      centerX: 15.2,
      centerZ: -21.8,
      baseY: 0.08,
      radius: 1.5,
      speed: 2.2,
      phase: 0,
      x: 16.7,
      z: -21.8,
      tumbleTimer: 0,
      tumbleAngle: 0,
      knockedOnce: false,
      angle: 0,
    },
    {
      group: makeMiniKid(0x4cb573, 0x4b5563, 0x5c3e26),
      centerX: -12.6,
      centerZ: 10.6,
      baseY: 0.08,
      radius: 1.8,
      speed: -1.8,
      phase: 1.7,
      x: -10.8,
      z: 10.6,
      tumbleTimer: 0,
      tumbleAngle: 0,
      knockedOnce: false,
      angle: 1.7,
    },
    {
      group: makeMiniKid(0xf5b82e, 0x3b5998, 0x261a12),
      centerX: 12.6,
      centerZ: -10.8,
      baseY: 0.08,
      radius: 1.6,
      speed: 1.9,
      phase: 3.1,
      x: 11.0,
      z: -10.8,
      tumbleTimer: 0,
      tumbleAngle: 0,
      knockedOnce: false,
      angle: 3.1,
    },
    // Hidden behind the church nave on the raised terrace!
    {
      group: makeMiniKid(0x9b59b6, 0x2c3e50, 0x4a2f1d),
      centerX: -5.9,
      centerZ: -32.2,
      baseY: 3.0,
      radius: 0.95,
      speed: 2.0,
      phase: 0.8,
      x: -4.95,
      z: -32.2,
      tumbleTimer: 0,
      tumbleAngle: 0,
      knockedOnce: false,
      angle: 0.8,
    },
    // Tricky kid playing high up on the open climbable church roof terrace!
    {
      group: makeMiniKid(0x3ec4d6, 0x3b352f, 0x6e4124),
      centerX: 3.95,
      centerZ: -29.2,
      baseY: 7.88,
      radius: 0.45,
      speed: -1.6,
      phase: 2.2,
      x: 4.4,
      z: -29.2,
      tumbleTimer: 0,
      tumbleAngle: 0,
      knockedOnce: false,
      angle: 2.2,
    },
    // Hidden behind the West adobe houses!
    {
      group: makeMiniKid(0xe05d4e, 0x4b5563, 0x2e1f14),
      centerX: -26.2,
      centerZ: 4.5,
      baseY: 0.08,
      radius: 1.5,
      speed: 1.8,
      phase: 4.1,
      x: -24.7,
      z: 4.5,
      tumbleTimer: 0,
      tumbleAngle: 0,
      knockedOnce: false,
      angle: 4.1,
    },
    // Hidden behind the East terracotta distillery house!
    {
      group: makeMiniKid(0xff8a2b, 0x34495e, 0x3a2618),
      centerX: 25.8,
      centerZ: 17.5,
      baseY: 0.08,
      radius: 1.45,
      speed: -1.9,
      phase: 5.0,
      x: 27.25,
      z: 17.5,
      tumbleTimer: 0,
      tumbleAngle: 0,
      knockedOnce: false,
      angle: 5.0,
    },
  ];

  // =========================================================================
  // 3 PARKOUR COURSES + 3 CHASEABLE TÓRTOLAS (ACTIVATED BY MIDNA!)
  // =========================================================================
  const parkourGroup = new THREE.Group();
  scene.add(parkourGroup);

  type StepDef = { x: number; z: number; w: number; d: number; topY: number; color: number; trim: number };
  const addParkourCourse = (steps: StepDef[], signX: number, signZ: number, signColor: number) => {
    mesh(box(0.16, 1.4, 0.16), 0x744b2a, signX, 0.7, signZ, parkourGroup);
    const arrowBoard = mesh(box(1.3, 0.36, 0.1), signColor, signX - 0.15, 1.32, signZ, parkourGroup);
    arrowBoard.rotation.y = 0.25;

    steps.forEach((step, idx) => {
      const thick = 0.42;
      mesh(box(step.w, thick, step.d), step.color, step.x, step.topY - thick / 2, step.z, parkourGroup);
      mesh(box(step.w + 0.14, 0.1, step.d + 0.14), step.trim, step.x, step.topY - 0.05, step.z, parkourGroup);
      const stiltH = step.topY - thick;
      if (stiltH > 0.1) {
        const offs =
          idx === steps.length - 1
            ? [
                [-step.w * 0.4, -step.d * 0.4],
                [step.w * 0.4, -step.d * 0.4],
                [-step.w * 0.4, step.d * 0.4],
                [step.w * 0.4, step.d * 0.4],
              ]
            : [[0, 0]];
        for (const [ox, oz] of offs) {
          mesh(
            new THREE.CylinderGeometry(0.16, 0.2, stiltH, 6),
            0x785334,
            step.x + ox,
            stiltH / 2,
            step.z + oz,
            parkourGroup,
          );
        }
      }
      platforms.push({
        minX: step.x - step.w / 2,
        maxX: step.x + step.w / 2,
        minZ: step.z - step.d / 2,
        maxZ: step.z + step.d / 2,
        topY: step.topY,
      });
    });
    const fin = steps[steps.length - 1];
    for (const sx of [-1.25, 1.25]) {
      mesh(box(0.16, 0.95, 0.16), 0xf4efe2, fin.x + sx, fin.topY + 0.47, fin.z - fin.d * 0.44, parkourGroup);
    }
    mesh(box(2.7, 0.14, 0.14), 0xf4efe2, fin.x, fin.topY + 0.85, fin.z - fin.d * 0.44, parkourGroup);
    return steps;
  };

  const westSteps = addParkourCourse(
    [
      { x: -9.4, z: -18.8, w: 2.5, d: 2.3, topY: 0.95, color: 0xc29258, trim: 0xe3b978 },
      { x: -12.3, z: -20.1, w: 2.4, d: 2.2, topY: 1.95, color: 0xb87654, trim: 0xde9e7a },
      { x: -15.0, z: -22.0, w: 2.3, d: 2.2, topY: 3.0, color: 0x5c9678, trim: 0x86c4a3 },
      { x: -16.2, z: -25.2, w: 2.2, d: 2.5, topY: 4.15, color: 0xd99b42, trim: 0xf4c56e },
      { x: -14.8, z: -28.6, w: 2.4, d: 2.3, topY: 5.3, color: 0xc76852, trim: 0xeb927d },
      { x: -11.8, z: -30.8, w: 2.2, d: 2.2, topY: 6.3, color: 0x5a8ab5, trim: 0x88b8e0 },
      { x: -9.8, z: -33.2, w: 3.0, d: 2.8, topY: 7.2, color: 0xf2c14e, trim: 0xfff0b2 },
    ],
    -7.8,
    -18.0,
    0xffb13b,
  );

  const eastSteps = addParkourCourse(
    [
      { x: 22.8, z: -20.0, w: 2.3, d: 2.2, topY: 0.95, color: 0x3f8ed6, trim: 0x83bbed },
      { x: 24.4, z: -23.0, w: 2.2, d: 2.3, topY: 2.05, color: 0x2f7553, trim: 0x6fb392 },
      { x: 24.2, z: -26.5, w: 2.2, d: 2.2, topY: 3.2, color: 0x4b99b5, trim: 0x91d1e8 },
      { x: 22.6, z: -29.8, w: 2.2, d: 2.2, topY: 4.4, color: 0xd99b42, trim: 0xf5cb76 },
      { x: 19.3, z: -31.8, w: 3.0, d: 2.8, topY: 5.5, color: 0x3ec4d6, trim: 0x9beefa },
    ],
    22.0,
    -18.4,
    0x3f8ed6,
  );

  const southSteps = addParkourCourse(
    [
      { x: 5.6, z: 21.0, w: 2.4, d: 2.2, topY: 0.9, color: 0xc26e55, trim: 0xeba18b },
      { x: 8.6, z: 23.0, w: 2.2, d: 2.2, topY: 2.0, color: 0xd99b42, trim: 0xf7cf86 },
      { x: 6.2, z: 25.8, w: 2.2, d: 2.2, topY: 3.1, color: 0x8e6fd4, trim: 0xc5b2f0 },
      { x: 2.4, z: 26.8, w: 2.4, d: 2.0, topY: 4.2, color: 0x5c9678, trim: 0x95cfb1 },
      { x: -1.8, z: 26.4, w: 2.3, d: 2.2, topY: 5.2, color: 0xe05d6e, trim: 0xf79eab },
      { x: -5.6, z: 24.4, w: 3.0, d: 2.8, topY: 6.1, color: 0xf2c14e, trim: 0xfff0b2 },
    ],
    4.6,
    20.2,
    0x8e6fd4,
  );

  // Cute Chilean Eared Dove (Tórtola) builder
  const makeDove = (id: DoveEntity['id'], label: string, steps: StepDef[]): DoveEntity => {
    const waypoints: Array<[number, number, number]> = steps.map((s) => [s.x, s.topY + 0.35, s.z]);
    const [sx, sy, sz] = waypoints[0];
    const g = new THREE.Group();
    g.position.set(sx, sy, sz);
    scene.add(g);

    // Body (warm taupe-grey)
    mesh(ball(0.24, 8, 6), 0x8c857d, 0, 0.14, 0, g).scale.set(0.88, 0.82, 1.38);
    // Soft rosy-cream chest
    mesh(ball(0.18, 7, 5), 0xd4c2b4, 0, 0.1, 0.18, g);
    // Small bobbing head + dark beak + tiny dark eye dots
    mesh(ball(0.13, 7, 5), 0x9a938b, 0, 0.36, 0.24, g);
    const beak = mesh(cone(0.036, 0.13, 5), 0x3b3532, 0, 0.35, 0.38, g);
    beak.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) mesh(ball(0.022, 5, 4), 0x171412, s * 0.08, 0.39, 0.31, g);
    // Tail fan
    const dTail = mesh(box(0.24, 0.04, 0.34), 0x5c554e, 0, 0.16, -0.34, g);
    dTail.rotation.x = 0.25;
    // Flapping wings
    const leftWing = mesh(box(0.36, 0.05, 0.24), 0x6b645c, -0.26, 0.22, -0.02, g);
    const rightWing = mesh(box(0.36, 0.05, 0.24), 0x6b645c, 0.26, 0.22, -0.02, g);

    // Glowing golden mission halo underneath (appears once Midna activates the missions!)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 14),
      new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.28;
    ring.visible = false;
    g.add(ring);

    return {
      id,
      label,
      group: g,
      leftWing,
      rightWing,
      ring,
      waypoints,
      stepIndex: 0,
      x: sx,
      y: sy,
      z: sz,
      targetX: sx,
      targetY: sy,
      targetZ: sz,
      flying: false,
      flyT: 0,
      startX: sx,
      startY: sy,
      startZ: sz,
      caught: false,
    };
  };

  const doves: DoveEntity[] = [
    makeDove('parkour_west', 'Tórtola del Parkour Oeste', westSteps),
    makeDove('parkour_east', 'Tórtola del Parkour Este', eastSteps),
    makeDove('parkour_south', 'Tórtola del Parkour Sur', southSteps),
  ];

  // =========================================================================
  // ADOBE HOUSES, DISTILLERY & ELQUI VALLEY MOUNTAINS
  // =========================================================================
  function casa(x: number, z: number, w: number, d: number, c: number) {
    mesh(box(w, 2.6, d), c, x, 1.3, z);
    mesh(box(w + 0.6, 0.35, d + 0.6), 0x8a4a32, x, 2.75, z);
    mesh(box(0.1, 1.6, 0.9), 0x5a3520, x - Math.sign(x) * (w / 2 + 0.05), 0.8, z);
  }
  casa(-30, -5, 4.5, 5.5, 0xd9a37a);
  casa(-28, 12, 4.5, 5.5, 0x9fb8c4);
  casa(30, -6, 4.5, 5.5, 0xe8d3a8);
  casa(29, 10, 6.5, 9.5, 0xb5563c);

  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const h = 15 + ((i * 7) % 13);
    mesh(cone(13, h, 5), i % 2 ? 0xa07a56 : 0x8c6a4c, Math.cos(a) * 62, h / 2 - 1, Math.sin(a) * 62);
  }

  // =========================================================================
  // NEVA (0.62x) — resting peacefully at the foot of the church!
  // =========================================================================
  const nevaGroup = new THREE.Group();
  nevaGroup.position.set(NEVA_POS.x, 0.04, NEVA_POS.z);
  nevaGroup.rotation.y = -0.32;
  nevaGroup.scale.setScalar(0.62);
  scene.add(nevaGroup);

  const rug = mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.1, 12), 0xc75c43, 0, 0.05, 0, nevaGroup);
  rug.scale.set(1.1, 1, 1.25);
  mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.12, 12), 0xebd3a2, 0, 0.055, 0, nevaGroup).scale.set(1.1, 1, 1.25);
  mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.13, 12), 0x4b7f96, 0, 0.06, 0, nevaGroup).scale.set(1.1, 1, 1.25);

  const C = 0xeee3cd;
  const SILVER = 0xf4f2ee;
  const K = 0x1c1c1c;
  const chest = new THREE.Group();
  chest.position.y = 0.42;
  nevaGroup.add(chest);
  mesh(ball(0.62), C, 0, 0, 0, chest).scale.set(1, 0.68, 1.35);
  for (const [x, y, z, r] of [
    [0.3, -0.05, 0.35, 0.3],
    [-0.32, -0.02, -0.3, 0.34],
    [0.25, 0, -0.45, 0.3],
    [-0.2, 0.02, 0.4, 0.3],
  ]) {
    mesh(ball(r), C, x, y, z, chest).scale.y = 0.75;
  }
  const h2 = new THREE.Group();
  h2.position.set(0, 0.32, 0.92);
  nevaGroup.add(h2);
  mesh(ball(0.36), SILVER, 0, 0, 0, h2).scale.y = 0.85;
  mesh(ball(0.19), SILVER, 0, -0.08, 0.29, h2).scale.set(1, 0.75, 1.1);
  mesh(ball(0.065), K, 0, -0.04, 0.51, h2);
  for (const s of [-1, 1]) {
    mesh(box(0.11, 0.025, 0.02), 0x6b5844, s * 0.14, 0.07, 0.34, h2);
    const e = mesh(ball(0.17), 0xdcc092, s * 0.34, -0.02, -0.02, h2);
    e.scale.set(0.55, 1.4, 0.85);
    e.rotation.z = s * 0.4;
    mesh(ball(0.14), C, s * 0.25, 0.12, 1.05, nevaGroup).scale.set(1, 0.7, 1.7);
  }
  mesh(ball(0.16), C, 0.45, 0.15, -0.85, nevaGroup).scale.set(2, 0.8, 1);

  const infoSign = new THREE.Group();
  infoSign.position.set(1.45, 0, -0.85);
  infoSign.scale.setScalar(1.3);
  nevaGroup.add(infoSign);
  mesh(box(0.12, 1.25, 0.12), 0x764c29, 0, 0.62, 0, infoSign);
  mesh(box(0.9, 0.5, 0.1), 0x2f6a99, 0, 1.25, 0, infoSign);

  const zc = document.createElement('canvas');
  zc.width = 64;
  zc.height = 64;
  const zg = zc.getContext('2d');
  if (zg) {
    zg.font = 'bold 52px sans-serif';
    zg.fillStyle = '#fff';
    zg.strokeStyle = '#345';
    zg.lineWidth = 5;
    zg.strokeText('z', 16, 48);
    zg.fillText('z', 16, 48);
  }
  const zt = new THREE.CanvasTexture(zc);
  zt.colorSpace = THREE.SRGBColorSpace;
  texturesToDispose.push(zt);
  const zs = [0, 1, 2].map(() => {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true }));
    scene.add(p);
    return p;
  });

  const infoSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeBadgeTexture('#2b6b9e', 'i'), transparent: true }),
  );
  infoSprite.position.set(NEVA_POS.x, 1.45, NEVA_POS.z);
  infoSprite.scale.set(0.62, 0.62, 1);
  scene.add(infoSprite);

  const alertTex = makeBadgeTexture('#dc3545', '!');

  // =========================================================================
  // 12 VARIABLE-SIZED TRASH CANS
  // =========================================================================
  const canDefs: Array<{ x: number; z: number; zone: TrashZone; size: TrashSize }> = [
    { x: -5.0, z: 4.3, zone: 'inner', size: 'small' },
    { x: 5.0, z: 4.3, zone: 'inner', size: 'medium' },
    { x: -5.0, z: -4.3, zone: 'inner', size: 'large' },
    { x: 5.0, z: -4.3, zone: 'inner', size: 'medium' },
  ];
  const outerSizes: TrashSize[] = ['large', 'small', 'medium', 'large', 'small', 'large', 'medium', 'small'];
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    canDefs.push({
      x: Math.sin(a) * 14.5,
      z: Math.cos(a) * 14.5,
      zone: 'outer',
      size: outerSizes[i],
    });
  }

  const sizeConfig: Record<TrashSize, { scale: number; restoreDuration: number; litterCount: number }> = {
    small: { scale: 0.85, restoreDuration: 2.2, litterCount: 5 },
    medium: { scale: 1.12, restoreDuration: 3.8, litterCount: 7 },
    large: { scale: 1.42, restoreDuration: 6.2, litterCount: 10 },
  };
  const litterColors = [0xffffff, 0xe8d580, 0x7cb8d9, 0xdc6855, 0x99cc70];

  const trashCans: TrashCanEntity[] = canDefs.map((def, idx) => {
    const { x: cx, z: cz, zone, size } = def;
    const cfg = sizeConfig[size];
    const group = new THREE.Group();
    group.position.set(cx, 0.08, cz);
    group.rotation.y = Math.atan2(cx, cz);
    scene.add(group);

    const ringGeo = new THREE.RingGeometry(0.68 * cfg.scale, 0.9 * cfg.scale, 16);
    const ringMat = new THREE.MeshBasicMaterial({
      color: size === 'large' ? 0xf25b38 : 0xffb13b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const progressRing = new THREE.Mesh(ringGeo, ringMat);
    progressRing.rotation.x = -Math.PI / 2;
    progressRing.position.y = 0.04;
    progressRing.visible = false;
    group.add(progressRing);

    const canBody = new THREE.Group();
    canBody.scale.setScalar(cfg.scale);
    group.add(canBody);

    const bodyCol =
      zone === 'inner'
        ? size === 'large'
          ? 0x1d5438
          : 0x2f7553
        : size === 'large'
          ? 0x1a4d5c
          : 0x2b6e7f;
    const rimCol = size === 'large' ? 0x2a2d30 : zone === 'inner' ? 0x3b444b : 0x5c3d2e;
    mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.92, 8), bodyCol, 0, 0.46, 0, canBody);
    mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.1, 8), rimCol, 0, 0.92, 0, canBody);
    if (size === 'large') {
      mesh(new THREE.CylinderGeometry(0.41, 0.39, 0.12, 8), 0xd99b42, 0, 0.55, 0, canBody);
    }
    mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 8), 0x1b2024, 0, 0.95, 0, canBody);
    const lid = mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.12, 8), rimCol, 0, 1.02, 0, canBody);
    mesh(box(0.24, 0.08, 0.08), 0x262c30, 0, 0.09, 0, lid);

    const litterGroup = new THREE.Group();
    litterGroup.visible = false;
    group.add(litterGroup);

    const litterPieces: TrashCanEntity['litterPieces'] = [];
    for (let i = 0; i < cfg.litterCount; i++) {
      const col = litterColors[(i + idx) % litterColors.length];
      const geo =
        i % 3 === 0
          ? new THREE.DodecahedronGeometry(0.14 * Math.min(1.2, cfg.scale), 0)
          : i % 3 === 1
            ? new THREE.CylinderGeometry(0.08, 0.08, 0.24, 6)
            : box(0.24, 0.06, 0.18);
      const lm = mesh(geo, col, 0, 0.5, 0.2, litterGroup);
      const angle = (i - (cfg.litterCount - 1) / 2) * 0.38;
      const dist = (0.95 + (i % 3) * 0.36) * Math.max(1, cfg.scale * 0.9);
      litterPieces.push({
        mesh: lm,
        targetX: Math.sin(angle) * dist,
        targetZ: Math.cos(angle) * dist + 0.55 * cfg.scale,
        rotY: i * 1.1,
        rotX: i % 2 === 0 ? 0.5 : 1.4,
      });
    }

    return {
      id: idx,
      zone,
      size,
      scale: cfg.scale,
      restoreDuration: cfg.restoreDuration,
      x: cx,
      z: cz,
      group,
      canBody,
      lid,
      litterGroup,
      litterPieces,
      progressRing,
      tipAngle: 0,
      knocked: false,
      restoreProgress: 0,
      cooldown: 0,
    };
  });

  // =========================================================================
  // 2 CARETAKERS
  // =========================================================================
  const makeCaretaker = (
    id: number,
    vestColor: number,
    hatBandColor: number,
    patrolPoints: Array<[number, number]>,
  ): CaretakerRig => {
    const cg = new THREE.Group();
    cg.position.set(patrolPoints[0][0], 0.08, patrolPoints[0][1]);
    scene.add(cg);

    mesh(box(0.68, 0.82, 0.44), vestColor, 0, 1.12, 0, cg);
    mesh(box(0.7, 0.1, 0.46), 0xdfe678, 0, 1.18, 0, cg);
    const cHead = new THREE.Group();
    cHead.position.set(0, 1.72, 0);
    cg.add(cHead);
    mesh(ball(0.28, 9, 7), 0xdfb088, 0, 0, 0, cHead);
    for (const s of [-1, 1]) mesh(ball(0.04, 6, 5), 0x1b1714, s * 0.1, 0.04, 0.24, cHead);
    mesh(box(0.2, 0.06, 0.08), 0x423022, 0, -0.06, 0.25, cHead);
    mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.06, 10), 0xd8bd86, 0, 0.18, 0, cHead);
    mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 9), 0xd8bd86, 0, 0.3, 0, cHead);
    mesh(new THREE.CylinderGeometry(0.26, 0.27, 0.06, 9), hatBandColor, 0, 0.22, 0, cHead);

    const cLeftLeg = new THREE.Group();
    cLeftLeg.position.set(-0.18, 0.72, 0);
    cg.add(cLeftLeg);
    mesh(box(0.24, 0.68, 0.26), 0x4d4337, 0, -0.34, 0, cLeftLeg);
    mesh(box(0.26, 0.14, 0.36), 0x261e18, 0, -0.66, 0.05, cLeftLeg);

    const cRightLeg = new THREE.Group();
    cRightLeg.position.set(0.18, 0.72, 0);
    cg.add(cRightLeg);
    mesh(box(0.24, 0.68, 0.26), 0x4d4337, 0, -0.34, 0, cRightLeg);
    mesh(box(0.26, 0.14, 0.36), 0x261e18, 0, -0.66, 0.05, cRightLeg);

    const cLeftArm = new THREE.Group();
    cLeftArm.position.set(-0.46, 1.44, 0);
    cg.add(cLeftArm);
    mesh(box(0.2, 0.62, 0.22), 0xf0e8d5, 0, -0.26, 0, cLeftArm);
    mesh(ball(0.1, 6, 5), 0xdfb088, 0, -0.58, 0, cLeftArm);

    const cRightArm = new THREE.Group();
    cRightArm.position.set(0.46, 1.44, 0);
    cg.add(cRightArm);
    mesh(box(0.2, 0.62, 0.22), 0xf0e8d5, 0, -0.26, 0, cRightArm);
    mesh(ball(0.1, 6, 5), 0xdfb088, 0, -0.58, 0, cRightArm);
    const broom = new THREE.Group();
    broom.position.set(0, -0.52, 0.14);
    broom.rotation.x = 0.65;
    cRightArm.add(broom);
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 6), 0x9c6e3b, 0, -0.25, 0, broom);
    mesh(box(0.46, 0.28, 0.14), 0xc9a04c, 0, -1.05, 0, broom);

    return {
      id,
      group: cg,
      leftLeg: cLeftLeg,
      rightLeg: cRightLeg,
      leftArm: cLeftArm,
      rightArm: cRightArm,
      head: cHead,
      x: patrolPoints[0][0],
      z: patrolPoints[0][1],
      yaw: 0,
      patrolPoints,
      patrolIndex: 1,
      targetCanId: null,
      sweeping: false,
      chasingKopos: false,
      shooCooldown: 0,
    };
  };

  const caretakers: CaretakerRig[] = [
    makeCaretaker(0, 0x3b7a4a, 0x7c4829, [
      [0, -5.2],
      [4.8, 0],
      [0, 5.2],
      [-4.8, 0],
    ]),
    makeCaretaker(1, 0x2b6e7f, 0x3d4f5a, [
      [15.4, 0],
      [10.9, 10.9],
      [0, 15.4],
      [-10.9, 10.9],
      [-15.4, 0],
      [-10.9, -10.9],
      [0, -15.4],
      [10.9, -10.9],
    ]),
  ];

  // =========================================================================
  // 3 FAMILIES (2 ITEMS EACH TO STEAL!) + 2 BIG GUARD DOGS PER SECTOR (6 TOTAL!)
  // =========================================================================
  const makeStealItemMesh = (kind: 'bag' | 'hat' | 'thermos' | 'basket', color: number): THREE.Group => {
    const g = new THREE.Group();
    if (kind === 'bag') {
      mesh(box(0.54, 0.4, 0.26), color, 0, 0.2, 0, g);
      mesh(box(0.58, 0.09, 0.3), 0xffffff, 0, 0.38, 0, g);
      mesh(new THREE.TorusGeometry(0.16, 0.036, 5, 10, Math.PI), 0x3b2c20, 0, 0.42, 0, g);
    } else if (kind === 'hat') {
      mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.06, 9), 0xe6cb94, 0, 0.04, 0, g);
      mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 9), 0xe6cb94, 0, 0.17, 0, g);
      mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.07, 9), color, 0, 0.1, 0, g);
    } else if (kind === 'thermos') {
      mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.52, 8), color, 0, 0.26, 0, g);
      mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.12, 8), 0xf4efe2, 0, 0.54, 0, g);
    } else {
      // basket
      mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.32, 8), 0xc49258, 0, 0.16, 0, g);
      mesh(box(0.42, 0.06, 0.42), color, 0, 0.32, 0, g);
      mesh(new THREE.TorusGeometry(0.22, 0.032, 5, 10, Math.PI), 0x8a5a32, 0, 0.32, 0, g);
    }
    return g;
  };

  const familyConfigs: Array<{
    colorName: string;
    bagColor: number;
    shirtColor: number;
    kidShirt: number;
    candyColor: number;
    kidX: number;
    kidZ: number;
    parentX: number;
    parentZ: number;
    benchX: number;
    benchZ: number;
    benchRot: number;
    item2Kind: 'hat' | 'thermos' | 'basket';
    item2Label: string;
  }> = [
    {
      colorName: 'rojo',
      bagColor: 0xd94343,
      shirtColor: 0xb83b3b,
      kidShirt: 0xf27d9b,
      candyColor: 0xff4fa3,
      kidX: -8.6,
      kidZ: 13.8,
      parentX: -7.5,
      parentZ: 12.7,
      benchX: -12.6,
      benchZ: 11.4,
      benchRot: 0.72,
      item2Kind: 'hat',
      item2Label: 'sombrero rojo',
    },
    {
      colorName: 'azul',
      bagColor: 0x3275c7,
      shirtColor: 0x2b5e9c,
      kidShirt: 0x62c1e5,
      candyColor: 0x38e0b6,
      kidX: 12.8,
      kidZ: 10.6,
      parentX: 11.6,
      parentZ: 9.6,
      benchX: 16.0,
      benchZ: 5.8,
      benchRot: -1.18,
      item2Kind: 'thermos',
      item2Label: 'termo azul',
    },
    {
      colorName: 'morado',
      bagColor: 0x8b46b5,
      shirtColor: 0x6f3991,
      kidShirt: 0xf7b84b,
      candyColor: 0xff8a2b,
      kidX: 15.6,
      kidZ: -25.0,
      parentX: 14.3,
      parentZ: -23.7,
      benchX: 11.8,
      benchZ: -20.5,
      benchRot: -0.78,
      item2Kind: 'basket',
      item2Label: 'canasta morada',
    },
  ];

  const families: FamilyEntity[] = familyConfigs.map((cfg, idx) => {
    makeBench(cfg.benchX, cfg.benchZ, cfg.benchRot, cfg.bagColor);

    const kidGroup = new THREE.Group();
    kidGroup.position.set(cfg.kidX, 0.08, cfg.kidZ);
    kidGroup.rotation.y = Math.atan2(cfg.parentX - cfg.kidX, cfg.parentZ - cfg.kidZ);
    scene.add(kidGroup);

    mesh(box(0.4, 0.48, 0.28), cfg.kidShirt, 0, 0.62, 0, kidGroup);
    mesh(box(0.38, 0.28, 0.24), 0x3f4c5c, 0, 0.3, 0, kidGroup);
    mesh(ball(0.22, 8, 6), 0xe6b68d, 0, 1.04, 0, kidGroup);
    mesh(ball(0.23, 8, 5), 0x422c1d, 0, 1.12, -0.04, kidGroup).scale.set(1.04, 0.72, 1.0);
    for (const s of [-1, 1]) {
      mesh(ball(0.032, 5, 4), 0x1a1512, s * 0.08, 1.06, 0.19, kidGroup);
      mesh(box(0.12, 0.24, 0.14), 0x2f2a25, s * 0.11, 0.12, 0, kidGroup);
    }
    const rightHand = mesh(box(0.11, 0.3, 0.11), cfg.kidShirt, 0.27, 0.72, 0.12, kidGroup);
    rightHand.rotation.x = -0.8;

    const lollipop = new THREE.Group();
    lollipop.position.set(0.32, 0.9, 0.28);
    kidGroup.add(lollipop);
    mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 5), 0xffffff, 0, 0.08, 0, lollipop);
    const candyDisc = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10), cfg.candyColor, 0, 0.36, 0, lollipop, 0x552222);
    candyDisc.rotation.x = Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.12, 0.035, 5, 10), 0xffffff, 0, 0.36, 0.04, lollipop);

    const carriedLollipop = new THREE.Group();
    carriedLollipop.visible = false;
    scene.add(carriedLollipop);
    mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 5), 0xffffff, 0, 0, 0.14, carriedLollipop).rotation.x = Math.PI / 2;
    const carriedDisc = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 10), cfg.candyColor, 0, 0, 0.42, carriedLollipop, 0x662222);
    carriedDisc.rotation.x = Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.13, 0.036, 5, 10), 0xffffff, 0, 0.04, 0.42, carriedLollipop);

    const parentGroup = new THREE.Group();
    parentGroup.position.set(cfg.parentX, 0.08, cfg.parentZ);
    scene.add(parentGroup);
    mesh(box(0.66, 0.82, 0.42), cfg.shirtColor, 0, 1.12, 0, parentGroup);
    const pHead = new THREE.Group();
    pHead.position.set(0, 1.72, 0);
    parentGroup.add(pHead);
    mesh(ball(0.27, 9, 7), 0xe0b289, 0, 0, 0, pHead);
    mesh(ball(0.28, 9, 6), 0x3b2a1e, 0, 0.12, -0.05, pHead).scale.set(1.04, 0.76, 1.0);
    for (const s of [-1, 1]) mesh(ball(0.038, 5, 4), 0x1a1512, s * 0.09, 0.04, 0.23, pHead);

    const pLeftLeg = new THREE.Group();
    pLeftLeg.position.set(-0.18, 0.72, 0);
    parentGroup.add(pLeftLeg);
    mesh(box(0.24, 0.68, 0.26), 0x343f4f, 0, -0.34, 0, pLeftLeg);
    mesh(box(0.26, 0.14, 0.36), 0x241d18, 0, -0.66, 0.05, pLeftLeg);

    const pRightLeg = new THREE.Group();
    pRightLeg.position.set(0.18, 0.72, 0);
    parentGroup.add(pRightLeg);
    mesh(box(0.24, 0.68, 0.26), 0x343f4f, 0, -0.34, 0, pRightLeg);
    mesh(box(0.26, 0.14, 0.36), 0x241d18, 0, -0.66, 0.05, pRightLeg);

    const pLeftArm = new THREE.Group();
    pLeftArm.position.set(-0.44, 1.42, 0);
    parentGroup.add(pLeftArm);
    mesh(box(0.2, 0.6, 0.22), cfg.shirtColor, 0, -0.25, 0, pLeftArm);
    mesh(ball(0.095, 6, 5), 0xe0b289, 0, -0.56, 0, pLeftArm);

    const pRightArm = new THREE.Group();
    pRightArm.position.set(0.44, 1.42, 0);
    parentGroup.add(pRightArm);
    mesh(box(0.2, 0.6, 0.22), cfg.shirtColor, 0, -0.25, 0, pRightArm);
    mesh(ball(0.095, 6, 5), 0xe0b289, 0, -0.56, 0, pRightArm);

    const alertSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: alertTex, transparent: true }));
    alertSprite.position.set(0, 2.45, 0);
    alertSprite.scale.set(0.65, 0.65, 1);
    alertSprite.visible = false;
    parentGroup.add(alertSprite);

    // Place 2 stealable items side-by-side along the bench!
    const bxOff = Math.cos(cfg.benchRot) * 0.56;
    const bzOff = -Math.sin(cfg.benchRot) * 0.56;
    const makeItem = (itemId: number, label: string, kind: 'bag' | 'hat' | 'thermos' | 'basket', side: number): StealItem => {
      const m = makeStealItemMesh(kind, cfg.bagColor);
      const ix = cfg.benchX + bxOff * side;
      const iz = cfg.benchZ + bzOff * side;
      m.position.set(ix, 0.68, iz);
      m.rotation.y = cfg.benchRot;
      scene.add(m);
      return {
        id: itemId,
        familyId: idx,
        label,
        mesh: m,
        homeX: ix,
        homeY: 0.68,
        homeZ: iz,
        x: ix,
        z: iz,
        state: 'bench',
        cooldown: 0,
      };
    };

    const items: [StealItem, StealItem] = [
      makeItem(0, `bolso ${cfg.colorName}`, 'bag', -1),
      makeItem(1, cfg.item2Label, cfg.item2Kind, 1),
    ];

    return {
      id: idx,
      colorName: cfg.colorName,
      bagColor: cfg.bagColor,
      kidGroup,
      kidX: cfg.kidX,
      kidZ: cfg.kidZ,
      kidTumbleTimer: 0,
      kidTumbleAngle: 0,
      kidKnockedOnce: false,
      lollipop,
      carriedLollipop,
      candyTaken: false,
      parentGroup,
      parentLeftLeg: pLeftLeg,
      parentRightLeg: pRightLeg,
      parentLeftArm: pLeftArm,
      parentRightArm: pRightArm,
      parentHead: pHead,
      parentX: cfg.parentX,
      parentZ: cfg.parentZ,
      parentHomeX: cfg.parentX,
      parentHomeZ: cfg.parentZ,
      parentYaw: 0,
      parentState: 'guarding',
      targetItemId: null,
      kickTimer: 0,
      benchX: cfg.benchX,
      benchZ: cfg.benchZ,
      items,
      alertSprite,
    };
  });

  // 2 BIG GUARD DOGS PER KID SECTOR (6 TOTAL!) — they only push Kopos away!
  const makeBigGuardDog = (
    id: number,
    familyId: number,
    coatColor: number,
    accentColor: number,
    centerX: number,
    centerZ: number,
    orbitRadius: number,
    orbitSpeed: number,
    angle: number,
  ): GuardDogEntity => {
    const g = new THREE.Group();
    g.scale.setScalar(0.92); // unmistakably BIGGER than 0.58x Kopos!
    scene.add(g);

    // Muscular dark body
    mesh(box(0.68, 0.58, 1.18), coatColor, 0, 0.85, 0, g);
    mesh(box(0.7, 0.22, 0.55), accentColor, 0, 0.72, 0.24, g);
    // Collar
    mesh(box(0.56, 0.14, 0.18), 0x8f2828, 0, 1.05, 0.52, g);
    // Head & snout
    const dHead = new THREE.Group();
    dHead.position.set(0, 1.24, 0.68);
    g.add(dHead);
    mesh(box(0.52, 0.44, 0.48), coatColor, 0, 0, 0, dHead);
    mesh(box(0.3, 0.24, 0.36), accentColor, 0, -0.08, 0.34, dHead);
    mesh(ball(0.085, 6, 5), 0x171412, 0, -0.02, 0.52, dHead);
    for (const s of [-1, 1]) {
      mesh(ball(0.048, 5, 4), 0x171412, s * 0.15, 0.08, 0.26, dHead);
      const ear = mesh(cone(0.11, 0.28, 4), coatColor, s * 0.19, 0.28, -0.04, dHead);
      ear.rotation.z = s * -0.18;
    }
    const tail = new THREE.Group();
    tail.position.set(0, 1.04, -0.62);
    g.add(tail);
    mesh(box(0.12, 0.12, 0.48), coatColor, 0, 0.1, -0.2, tail).rotation.x = 0.55;

    const legs: THREE.Group[] = [];
    for (const [lx, lz] of [
      [-0.24, 0.42],
      [0.24, 0.42],
      [-0.24, -0.42],
      [0.24, -0.42],
    ]) {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.56, lz);
      g.add(lp);
      mesh(box(0.18, 0.52, 0.18), accentColor, 0, -0.24, 0, lp);
      mesh(box(0.2, 0.1, 0.24), coatColor, 0, -0.5, 0.04, lp);
      legs.push(lp);
    }

    const x = centerX + Math.cos(angle) * orbitRadius;
    const z = centerZ + Math.sin(angle) * orbitRadius;
    g.position.set(x, 0.04, z);
    return {
      id,
      familyId,
      group: g,
      legs,
      tail,
      centerX,
      centerZ,
      orbitRadius,
      orbitSpeed,
      angle,
      x,
      z,
      yaw: 0,
      pushCooldown: 0,
      lungeTimer: 0,
    };
  };

  const guardDogs: GuardDogEntity[] = [];
  const dogColors: Array<[number, number]> = [
    [0x4d3726, 0xa87c4b], // shepherd brown & tan
    [0x2b2624, 0x8f5b32], // rottweiler black & rust
  ];
  families.forEach((f, idx) => {
    for (let d = 0; d < 2; d++) {
      const [c1, c2] = dogColors[d];
      guardDogs.push(
        makeBigGuardDog(
          idx * 2 + d,
          idx,
          c1,
          c2,
          f.kidX,
          f.kidZ,
          d === 0 ? 2.15 : 2.95,
          d === 0 ? 1.1 : -0.85,
          d * Math.PI + idx,
        ),
      );
    }
  });

  // =========================================================================
  // 7 DELICIOUS GOLDEN BONES (HUESOS DELICIOSOS!)
  // =========================================================================
  const boneShaftGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.88, 8);
  const boneKnuckleGeo = new THREE.SphereGeometry(0.22, 8, 6);
  const boneHaloGeo = new THREE.TorusGeometry(0.84, 0.055, 6, 16);

  const makeBone = (
    id: StarEntity['id'],
    label: string,
    x: number,
    y: number,
    z: number,
  ): StarEntity => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.visible = false;
    scene.add(group);
    const bonePivot = new THREE.Group();
    bonePivot.rotation.z = 0.28;
    group.add(bonePivot);
    const shaft = mesh(boneShaftGeo, 0xfff0c4, 0, 0, 0, bonePivot, 0x806010);
    shaft.rotation.z = Math.PI / 2;
    for (const sx of [-0.46, 0.46]) {
      for (const sy of [-0.15, 0.15]) {
        mesh(boneKnuckleGeo, 0xfff6dc, sx, sy, 0, bonePivot, 0x997014);
      }
    }
    const halo = new THREE.Mesh(
      boneHaloGeo,
      new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.6 }),
    );
    group.add(halo);
    return { id, label, group, baseY: y, x, z, collected: false, unlocked: false };
  };

  const wEnd = westSteps[westSteps.length - 1];
  const eEnd = eastSteps[eastSteps.length - 1];
  const sEnd = southSteps[southSteps.length - 1];

  const stars: StarEntity[] = [
    makeBone('trash_inner', 'Hueso de la Plaza (4 Botes)', 0, 1.35, 4.6),
    makeBone('trash_outer', 'Hueso del Jardín (8 Botes)', 0, 1.35, 14.5),
    makeBone('candy', 'Hueso de los Dulces', 2.6, 1.35, -15.8),
    makeBone('kids', 'Hueso de los Niños', -3.2, 1.35, -3.2),
    makeBone('parkour_west', 'Hueso Tórtola Oeste', wEnd.x, wEnd.topY + 1.15, wEnd.z),
    makeBone('parkour_east', 'Hueso Tórtola Este', eEnd.x, eEnd.topY + 1.15, eEnd.z),
    makeBone('parkour_south', 'Hueso Tórtola Sur', sEnd.x, sEnd.topY + 1.15, sEnd.z),
  ];

  const cleanup = () => {
    texturesToDispose.forEach((t) => t.dispose());
    waterMat.dispose();
    dropGeo.dispose();
    dropMat.dispose();
    boneShaftGeo.dispose();
    boneKnuckleGeo.dispose();
    boneHaloGeo.dispose();
    matCache.forEach((m) => m.dispose());
  };

  return {
    platforms,
    trashCans,
    caretakers,
    families,
    guardDogs,
    doves,
    midna: {
      group: midnaGroup,
      tail: midnaTail,
      markerSprite: midnaSprite,
      x: midnaWorldPos.x,
      y: midnaWorldPos.y,
      z: midnaWorldPos.z,
    },
    stars,
    fountain: { waterSurface, ripples, droplets },
    playground: { swings, seesaw, extraKids },
    neva: { group: nevaGroup, chest, zs, infoSprite, x: NEVA_POS.x, z: NEVA_POS.z },
    cleanup,
  };
}
