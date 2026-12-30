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
  kidTumbleAge: number;
  kidTumbleAngle: number;
  kidRollDir: number;
  kidBouncePlayed: boolean;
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
  tumbleAge: number;
  tumbleAngle: number;
  rollDir: number;
  bouncePlayed: boolean;
  knockedOnce: boolean;
  angle: number;
}

export interface HidingBush {
  id: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  group: THREE.Group;
  rustle: number;
}

export type BreakableKind = 'pot' | 'crate' | 'amphora';

export interface BreakableProp {
  id: number;
  kind: BreakableKind;
  x: number;
  y: number;
  z: number;
  radius: number;
  group: THREE.Group;
  intactGroup: THREE.Group;
  debrisGroup: THREE.Group;
  broken: boolean;
  animT: number;
  shards: Array<{
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    rx: number;
    ry: number;
    ox: number;
    oy: number;
    oz: number;
  }>;
}

export interface DoveEntity {
  id: 'parkour_west' | 'parkour_east' | 'parkour_south';
  label: string;
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  ring: THREE.Mesh;
  waypoints: Array<[number, number, number]>;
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
  hidingBushes: HidingBush[];
  breakables: BreakableProp[];
  doves: DoveEntity[];
  midna: MidnaRig;
  stars: StarEntity[];
  fountain: FountainAnim;
  playground: PlaygroundAnim;
  neva: NevaRig;
  cleanup: () => void;
}

// Expanded Plaza de Pisco Elqui constants!
export const NEVA_POS = { x: 4.9, z: -20.0 };
export const MIDNA_TREE_POS = { x: -3.4, z: 11.2 };
export const STAIR_START_Z = -21.6;
export const STAIR_END_Z = -25.6;
export const TERRACE_END_Z = -41.4;
export const TERRACE_HALF_W = 9.2;
export const OUTER_WALL_RADIUS = 22.6;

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
  const customMatsToDispose: THREE.Material[] = [];

  // =========================================================================
  // PROCEDURAL GROUND & PAVING TEXTURES
  // =========================================================================
  const makeRepeatingTex = (
    size: number,
    repeatX: number,
    repeatY: number,
    draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  ) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) draw(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    texturesToDispose.push(tex);
    return tex;
  };

  // Warm Elqui Valley earth & meadow flecks
  const valleyTex = makeRepeatingTex(128, 28, 28, (ctx, s) => {
    ctx.fillStyle = '#c8ae81';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 48; i++) {
      const px = ((i * 37) % s);
      const py = ((i * 59) % s);
      ctx.fillStyle = i % 3 === 0 ? '#b79a6b' : i % 3 === 1 ? '#d4be96' : '#a4ab69';
      ctx.fillRect(px, py, 8 + (i % 6), 6 + (i % 5));
    }
    ctx.fillStyle = 'rgba(130, 102, 62, 0.25)';
    for (let i = 0; i < 90; i++) {
      ctx.fillRect((i * 23) % s, (i * 41) % s, 3, 3);
    }
  });

  // Rich lawn grass texture for the park apron
  const grassTex = makeRepeatingTex(128, 12, 12, (ctx, s) => {
    ctx.fillStyle = '#7ea352';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#6e9344' : i % 3 === 1 ? '#91b462' : '#73984a';
      ctx.fillRect((i * 29) % s, (i * 53) % s, 10 + (i % 7), 8 + (i % 6));
    }
    ctx.fillStyle = 'rgba(255, 244, 195, 0.16)';
    for (let i = 0; i < 20; i++) {
      ctx.fillRect((i * 43) % s, (i * 67) % s, 3, 3);
    }
  });

  // Warm stone cobblestone texture for plaza & promenades
  const stoneTex = makeRepeatingTex(128, 11, 11, (ctx, s) => {
    ctx.fillStyle = '#c5b79f';
    ctx.fillRect(0, 0, s, s);
    const rows = 4;
    const cols = 4;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 0 ? 0 : cw / 2;
      for (let c = -1; c <= cols; c++) {
        const shade = (r * 7 + c * 11) % 3;
        ctx.fillStyle = shade === 0 ? '#e3d7c0' : shade === 1 ? '#d8cab0' : '#eadfcb';
        ctx.fillRect(c * cw + off + 2, r * ch + 2, cw - 4, ch - 4);
      }
    }
  });

  // Terracotta tile pattern for cross-walkways
  const tileTex = makeRepeatingTex(128, 3, 24, (ctx, s) => {
    ctx.fillStyle = '#8f523a';
    ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#be7655' : '#b16949';
        ctx.fillRect(c * 32 + 2, r * 32 + 2, 28, 28);
      }
    }
  });

  // Soil mulch texture for flowerbeds
  const soilTex = makeRepeatingTex(64, 3, 2, (ctx, s) => {
    ctx.fillStyle = '#62462d';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#4e3622' : '#7a593b';
      ctx.fillRect((i * 19) % s, (i * 31) % s, 5, 4);
    }
  });

  const valleyMat = new THREE.MeshLambertMaterial({ map: valleyTex });
  const grassMat = new THREE.MeshLambertMaterial({ map: grassTex });
  const stoneMat = new THREE.MeshLambertMaterial({ map: stoneTex });
  const tileMat = new THREE.MeshLambertMaterial({ map: tileTex });
  const soilMat = new THREE.MeshLambertMaterial({ map: soilTex });
  customMatsToDispose.push(valleyMat, grassMat, stoneMat, tileMat, soilMat);

  // =========================================================================
  // EXPANDED VALLEY GROUND, DOUBLE GARDEN RINGS & TEXTURED PROMENADES
  // =========================================================================
  const groundMesh = new THREE.Mesh(box(156, 1, 156), valleyMat);
  groundMesh.position.set(0, -0.5, 0);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  const grassApron = new THREE.Mesh(new THREE.CylinderGeometry(24.8, 25.4, 0.04, 28), grassMat);
  grassApron.position.set(0, -0.01, 0);
  grassApron.receiveShadow = true;
  scene.add(grassApron);

  // Wide outer promenade right inside the perimeter wall
  const outerPromenade = new THREE.Mesh(new THREE.CylinderGeometry(22.2, 22.4, 0.06, 28), stoneMat);
  outerPromenade.position.set(0, 0.01, 0);
  outerPromenade.receiveShadow = true;
  scene.add(outerPromenade);

  // Grass bed band for the NEW 2nd outer garden ring (r ~ 15.2..18.6)
  const outerGardenBand = new THREE.Mesh(new THREE.RingGeometry(15.0, 18.8, 28), grassMat);
  outerGardenBand.rotation.x = -Math.PI / 2;
  outerGardenBand.position.set(0, 0.044, 0);
  outerGardenBand.receiveShadow = true;
  scene.add(outerGardenBand);

  // Grass bed band for the inner garden ring (r ~ 8.7..13.0)
  const innerGardenBand = new THREE.Mesh(new THREE.RingGeometry(8.6, 13.0, 24), grassMat);
  innerGardenBand.rotation.x = -Math.PI / 2;
  innerGardenBand.position.set(0, 0.045, 0);
  innerGardenBand.receiveShadow = true;
  scene.add(innerGardenBand);

  // Decorative terracotta rings framing walkways
  const addTrimRing = (rIn: number, rOut: number, y: number) => {
    const r = mesh(new THREE.RingGeometry(rIn, rOut, 28), 0xb9785a, 0, y, 0);
    r.rotation.x = -Math.PI / 2;
    r.castShadow = false;
  };
  addTrimRing(21.6, 22.0, 0.048);
  addTrimRing(18.65, 19.0, 0.049);
  addTrimRing(14.85, 15.18, 0.049);
  addTrimRing(12.85, 13.18, 0.05);

  const innerPlaza = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.7, 0.1, 8), stoneMat);
  innerPlaza.position.set(0, 0.04, 0);
  innerPlaza.rotation.y = Math.PI / 8;
  innerPlaza.receiveShadow = true;
  scene.add(innerPlaza);

  const centerRing = mesh(new THREE.CylinderGeometry(4.0, 4.1, 0.12, 16), 0xcfc1a8, 0, 0.05, 0);
  centerRing.receiveShadow = true;

  // Textured terracotta cross-walkways reaching all 4 gates
  const nsWalk = new THREE.Mesh(box(2.7, 0.13, 47.0), tileMat);
  nsWalk.position.set(0, 0.065, 0);
  nsWalk.receiveShadow = true;
  scene.add(nsWalk);
  const ewWalk = new THREE.Mesh(box(47.0, 0.13, 2.7), tileMat);
  ewWalk.position.set(0, 0.068, 0);
  ewWalk.receiveShadow = true;
  scene.add(ewWalk);
  for (const s of [-1.42, 1.42]) {
    mesh(box(0.16, 0.145, 46.8), 0xeae0ce, s, 0.072, 0);
    mesh(box(46.8, 0.145, 0.16), 0xeae0ce, 0, 0.074, s);
  }

  // =========================================================================
  // LOW STONE & ADOBE WALL ENCIRCLING THE EXPANDED PLAZA (4 ENTRANCES)
  // =========================================================================
  const wallGroup = new THREE.Group();
  scene.add(wallGroup);
  const wallHeight = 0.68;
  const segCount = 36;
  for (let i = 0; i < segCount; i++) {
    const a = ((i + 0.5) / segCount) * Math.PI * 2;
    const wx = Math.sin(a) * OUTER_WALL_RADIUS;
    const wz = Math.cos(a) * OUTER_WALL_RADIUS;
    const distN = Math.abs(wx) < 3.1 && wz < -18;
    const distS = Math.abs(wx) < 3.1 && wz > 18;
    const distE = Math.abs(wz) < 3.1 && wx > 18;
    const distW = Math.abs(wz) < 3.1 && wx < -18;
    if (distN || distS || distE || distW) continue;
    const seg = new THREE.Group();
    seg.position.set(wx, 0, wz);
    seg.rotation.y = a;
    wallGroup.add(seg);
    mesh(box(3.85, wallHeight, 0.52), 0xe8d9be, 0, wallHeight / 2, 0, seg);
    mesh(box(4.0, 0.12, 0.66), 0xb86d4c, 0, wallHeight + 0.04, 0, seg);
    mesh(box(3.92, 0.18, 0.62), 0x9c9284, 0, 0.09, 0, seg);
  }

  const gatePillars: Array<[number, number]> = [
    [-2.75, 22.5],
    [2.75, 22.5],
    [-2.75, -22.5],
    [2.75, -22.5],
    [22.5, -2.75],
    [22.5, 2.75],
    [-22.5, -2.75],
    [-22.5, 2.75],
  ];
  const flowerPotsCols = [0xe04868, 0xf27d3b, 0x9b54c2, 0xee4c4c];
  gatePillars.forEach(([px, pz], idx) => {
    mesh(box(0.86, 1.18, 0.86), 0xf4efe4, px, 0.59, pz, wallGroup);
    mesh(box(1.02, 0.16, 1.02), 0x265fa8, px, 1.24, pz, wallGroup);
    mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.28, 7), 0xb85e3c, px, 1.46, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.26, 0), 0x3b7a37, px, 1.7, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.13, 0), flowerPotsCols[idx % 4], px + 0.12, 1.86, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.12, 0), flowerPotsCols[(idx + 1) % 4], px - 0.11, 1.84, pz + 0.08, wallGroup);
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
  customMatsToDispose.push(waterMat);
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
    customMatsToDispose.push(rMat);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 16), rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.635, 0);
    fountainGroup.add(ring);
    ripples.push(ring);
  }

  const dropGeo = new THREE.SphereGeometry(0.065, 5, 4);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xe3f8ff, transparent: true, opacity: 0.88 });
  customMatsToDispose.push(dropMat);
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
    for (const lr of [8.2, 14.9, 21.1]) {
      const lx = Math.sin(a) * lr;
      const lz = Math.cos(a) * lr;
      mesh(new THREE.CylinderGeometry(0.075, 0.11, 2.95, 6), 0x262b30, lx, 1.47, lz);
      mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.1, 6), 0x262b30, lx, 2.84, lz);
      mesh(ball(0.25, 8, 6), 0xfff0b2, lx, 3.08, lz, scene, 0x4b3f1c);
    }
  }

  // =========================================================================
  // SCULPTED 3D TREE BUILDERS (MULTI-BRANCHED, LAYERED LOW-POLY FOLIAGE!)
  // =========================================================================
  const makeShadeTree = (x: number, z: number, scale = 1.0, seed = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    g.scale.setScalar(scale);
    g.rotation.y = seed * 1.1;
    scene.add(g);

    // Flared roots
    for (let i = 0; i < 4; i++) {
      const ra = (i / 4) * Math.PI * 2 + seed * 0.4;
      const root = mesh(cone(0.2, 0.65, 5), 0x5c3c24, Math.cos(ra) * 0.25, 0.14, Math.sin(ra) * 0.25, g);
      root.rotation.z = -Math.cos(ra) * 0.65;
      root.rotation.x = Math.sin(ra) * 0.65;
    }
    // Lower trunk + upper slightly curved trunk
    mesh(new THREE.CylinderGeometry(0.28, 0.4, 1.7, 7), 0x6b472b, 0, 0.85, 0, g);
    const upper = mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.4, 7), 0x754e30, 0.06, 2.2, -0.05, g);
    upper.rotation.z = -0.1;

    // 3 sculpted forked branches
    const branches: Array<[number, number, number, number, number]> = [
      [0.45, 2.55, 0.2, -0.55, 0.25],
      [-0.45, 2.45, -0.22, 0.58, -0.28],
      [0.05, 2.65, -0.45, 0.1, -0.6],
    ];
    for (const [bx, by, bz, rz, rx] of branches) {
      const br = mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.25, 6), 0x6b472b, bx, by, bz, g);
      br.rotation.z = rz;
      br.rotation.x = rx;
    }

    // Layered multi-cluster canopy with sunlit highlights
    const greens = [0x346b2c, 0x458538, 0x569c42, 0x6eb04d];
    const clusters: Array<[number, number, number, number, number, number, number]> = [
      [0, 3.65, 0, 1.45, 1.0, 1.4, greens[1]],
      [0.95, 3.25, 0.48, 1.05, 0.78, 1.0, greens[0]],
      [-0.95, 3.15, -0.38, 1.02, 0.78, 0.98, greens[2]],
      [0.12, 3.3, -0.95, 0.95, 0.74, 0.95, greens[0]],
      [-0.2, 4.25, 0.2, 1.0, 0.72, 0.96, greens[3]],
    ];
    for (const [cx, cy, cz, sx, sy, sz, col] of clusters) {
      const cl = mesh(new THREE.IcosahedronGeometry(1.0, 0), col, cx, cy, cz, g);
      cl.scale.set(sx, sy, sz);
    }
  };

  const makeJacarandaTree = (x: number, z: number, scale = 1.0, seed = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    g.scale.setScalar(scale);
    g.rotation.y = seed * 0.9;
    scene.add(g);

    for (let i = 0; i < 4; i++) {
      const ra = (i / 4) * Math.PI * 2 + 0.3;
      const root = mesh(cone(0.18, 0.6, 5), 0x5a4134, Math.cos(ra) * 0.24, 0.12, Math.sin(ra) * 0.24, g);
      root.rotation.z = -Math.cos(ra) * 0.65;
      root.rotation.x = Math.sin(ra) * 0.65;
    }
    mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.9, 7), 0x674b3d, 0, 0.95, 0, g);
    const brs: Array<[number, number, number, number, number]> = [
      [0.52, 2.35, 0.28, -0.68, 0.32],
      [-0.55, 2.3, -0.25, 0.65, -0.35],
      [0.12, 2.55, -0.5, -0.1, -0.65],
    ];
    for (const [bx, by, bz, rz, rx] of brs) {
      const br = mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.45, 6), 0x674b3d, bx, by, bz, g);
      br.rotation.z = rz;
      br.rotation.x = rx;
    }
    const blooms = [0x6e4eb5, 0x8a6bd4, 0xa58ae6, 0xb89ef0];
    const puffs: Array<[number, number, number, number, number, number, number]> = [
      [0, 3.6, 0, 1.65, 0.72, 1.55, blooms[1]],
      [1.05, 3.25, 0.52, 1.15, 0.58, 1.1, blooms[2]],
      [-1.1, 3.2, -0.45, 1.1, 0.56, 1.05, blooms[0]],
      [0.2, 3.35, -1.0, 1.05, 0.55, 1.0, blooms[2]],
      [-0.18, 4.05, 0.25, 1.12, 0.5, 1.08, blooms[3]],
    ];
    for (const [cx, cy, cz, sx, sy, sz, col] of puffs) {
      const cl = mesh(new THREE.IcosahedronGeometry(1.0, 0), col, cx, cy, cz, g);
      cl.scale.set(sx, sy, sz);
    }
    // Fallen lilac petals around the trunk
    for (let p = 0; p < 7; p++) {
      const pa = (p / 7) * Math.PI * 2 + seed;
      const pr = 0.75 + (p % 3) * 0.42;
      mesh(box(0.24, 0.03, 0.18), p % 2 === 0 ? 0xa58ae6 : 0xc0a6f5, Math.cos(pa) * pr, 0.05, Math.sin(pa) * pr, g);
    }
  };

  const makeCypressTree = (x: number, z: number, scale = 1.0) => {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    g.scale.setScalar(scale);
    scene.add(g);
    mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 6), 0x5f3f26, 0, 0.7, 0, g);
    mesh(cone(1.05, 2.5, 7), 0x26542e, 0, 2.25, 0, g);
    mesh(cone(0.88, 2.4, 7), 0x31693a, 0, 3.55, 0, g).rotation.y = 0.45;
    mesh(cone(0.68, 2.2, 7), 0x3e7d47, 0, 4.75, 0, g).rotation.y = 0.9;
    mesh(cone(0.42, 1.6, 7), 0x4c9154, 0, 5.85, 0, g).rotation.y = 1.3;
  };

  // Clear-zone list so neither garden beds nor ring trees ever bury Midna, Neva, or Families!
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
      kidX: -10.8,
      kidZ: 17.6,
      parentX: -9.6,
      parentZ: 16.4,
      benchX: -15.4,
      benchZ: 14.2,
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
      kidX: 16.2,
      kidZ: 13.0,
      parentX: 14.9,
      parentZ: 11.9,
      benchX: 19.2,
      benchZ: 7.8,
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
      kidX: 17.4,
      kidZ: -28.0,
      parentX: 16.0,
      parentZ: -26.6,
      benchX: 13.4,
      benchZ: -23.4,
      benchRot: -0.78,
      item2Kind: 'basket',
      item2Label: 'canasta morada',
    },
  ];

  const isNearReserved = (x: number, z: number, pad: number) => {
    if (Math.hypot(x - MIDNA_TREE_POS.x, z - MIDNA_TREE_POS.z) < pad + 1.8) return true;
    if (Math.hypot(x - NEVA_POS.x, z - NEVA_POS.z) < pad + 1.5) return true;
    for (const f of familyConfigs) {
      if (Math.hypot(x - f.kidX, z - f.kidZ) < pad + 0.8) return true;
      if (Math.hypot(x - f.benchX, z - f.benchZ) < pad + 0.8) return true;
    }
    return false;
  };

  // =========================================================================
  // DOUBLE LAYER OF LUSH ROSE & FLOWER GARDENS + RICH VEGETATION!
  // =========================================================================
  const roseColors = [0xd6364f, 0xee6c82, 0xf7b2bd, 0xf5c84c, 0xfbf4ec, 0xc75bd6, 0xf27d3b];
  const bushGeo = new THREE.IcosahedronGeometry(0.55, 0);
  const roseGeo = new THREE.IcosahedronGeometry(0.14, 0);
  const tuftGeo = cone(0.24, 0.44, 5);

  const buildFlowerBed = (gx: number, gz: number, rotY: number, width: number, seed: number) => {
    const bed = new THREE.Group();
    bed.position.set(gx, 0.08, gz);
    bed.rotation.y = rotY;
    scene.add(bed);
    const soil = new THREE.Mesh(box(width, 0.22, 2.35), soilMat);
    soil.position.set(0, 0.11, 0);
    soil.receiveShadow = true;
    bed.add(soil);
    mesh(box(width + 0.24, 0.26, 0.22), 0xa89f91, 0, 0.13, -1.18, bed);
    mesh(box(width + 0.24, 0.26, 0.22), 0xa89f91, 0, 0.13, 1.18, bed);

    const count = Math.max(3, Math.round(width / 1.05));
    for (let r = 0; r < count; r++) {
      const rx = -width * 0.36 + (count === 1 ? 0 : (r / (count - 1)) * (width * 0.72));
      const rz = r % 2 === 0 ? 0.3 : -0.28;
      const bush = mesh(bushGeo, r % 2 === 0 ? 0x3b7a37 : 0x4b8f42, rx, 0.44, rz, bed);
      bush.scale.set(1.08, 0.88, 0.98);
      for (let f = 0; f < 5; f++) {
        const fa = (f / 5) * Math.PI * 2 + r + seed;
        const col = roseColors[(seed + r + f) % roseColors.length];
        mesh(roseGeo, col, rx + Math.cos(fa) * 0.32, 0.72 + (f % 2) * 0.14, rz + Math.sin(fa) * 0.3, bed);
      }
    }
    for (let lx = -width * 0.38; lx <= width * 0.38 + 0.01; lx += 1.05) {
      mesh(tuftGeo, seed % 2 === 0 ? 0x8e6cc4 : 0xe8a838, lx, 0.38, 0.9, bed);
      mesh(tuftGeo, seed % 2 === 0 ? 0x5c9c4e : 0xa078d4, lx, 0.36, -0.9, bed);
    }
  };

  for (let q = 0; q < 4; q++) {
    const baseAngle = q * (Math.PI / 2) + Math.PI / 4;

    // LAYER 1: Inner rose garden beds (r = 10.6)
    for (let s = -1; s <= 1; s++) {
      const a = baseAngle + s * 0.29;
      const gx = Math.sin(a) * 10.6;
      const gz = Math.cos(a) * 10.6;
      if (!isNearReserved(gx, gz, 2.5)) {
        buildFlowerBed(gx, gz, a, 3.2, q + s + 4);
      }
    }

    // Inner ring sculpted trees (r = 12.1)
    for (const dt of [-0.36, 0.36]) {
      const ta = baseAngle + dt;
      const tx = Math.sin(ta) * 12.1;
      const tz = Math.cos(ta) * 12.1;
      if (isNearReserved(tx, tz, 3.6)) continue;
      if ((q === 0 && dt < 0) || (q === 2 && dt > 0)) {
        makeJacarandaTree(tx, tz, 0.92, q + dt);
      } else {
        makeShadeTree(tx, tz, 0.88, q + dt);
      }
    }

    // LAYER 2: NEW outer flower garden beds BEFORE the low wall (r = 16.9)!
    for (let s = -1.5; s <= 1.5; s += 1) {
      const a = baseAngle + s * 0.27;
      const gx = Math.sin(a) * 16.9;
      const gz = Math.cos(a) * 16.9;
      // Keep cross walkways clear
      if (Math.abs(gx) < 3.0 || Math.abs(gz) < 3.0) continue;
      if (isNearReserved(gx, gz, 2.6)) continue;
      buildFlowerBed(gx, gz, a, 3.4, q * 3 + Math.round(s + 2));
    }

    // Accent ornamental shrubs & flowers along the outer promenade inside the wall (r = 21.4)
    for (const ds of [-0.45, -0.15, 0.15, 0.45]) {
      const sa = baseAngle + ds;
      const sx = Math.sin(sa) * 21.4;
      const sz = Math.cos(sa) * 21.4;
      if (Math.abs(sx) < 3.2 || Math.abs(sz) < 3.2) continue;
      if (isNearReserved(sx, sz, 1.8)) continue;
      mesh(new THREE.IcosahedronGeometry(0.48, 0), ds > 0 ? 0x3f823a : 0x529946, sx, 0.36, sz);
      mesh(roseGeo, roseColors[(q + Math.round(ds * 10 + 10)) % roseColors.length], sx + 0.16, 0.68, sz + 0.1);
      mesh(roseGeo, 0xf7b2bd, sx - 0.15, 0.64, sz - 0.1);
    }
  }

  // Abundant sculpted valley & perimeter trees
  const treeSpots: Array<[number, number, 'shade' | 'cypress' | 'jacaranda', number]> = [
    [-25.5, 19, 'shade', 1.1],
    [25.5, 20, 'jacaranda', 1.08],
    [-28, -24, 'shade', 1.12],
    [29, -22, 'shade', 1.05],
    [-16.5, 28, 'cypress', 1.08],
    [-13.5, 29, 'cypress', 0.95],
    [15.5, 28, 'shade', 1.0],
    [19.5, 26.5, 'cypress', 1.12],
    [-27.5, 3, 'jacaranda', 1.05],
    [27.5, 3.5, 'shade', 1.06],
    [-24.5, -14, 'cypress', 1.0],
    [26, -15, 'cypress', 1.05],
    [-31, 24, 'shade', 1.1],
    [31, 23, 'shade', 1.1],
    [-23, -36, 'jacaranda', 1.06],
    [28, -36, 'shade', 1.08],
    [-8, 30, 'jacaranda', 0.94],
    [11, 30, 'cypress', 1.0],
    [32, -8, 'cypress', 1.08],
    [-32, -9, 'shade', 1.02],
  ];
  treeSpots.forEach(([tx, tz, kind, sc], i) => {
    if (kind === 'cypress') makeCypressTree(tx, tz, sc);
    else if (kind === 'jacaranda') makeJacarandaTree(tx, tz, sc, i);
    else makeShadeTree(tx, tz, sc, i);
  });

  // Outer perimeter wild shrubs & bougainvillea hedges outside the low wall
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2 + 0.12;
    const rx = Math.sin(a) * 23.85;
    const rz = Math.cos(a) * 23.85;
    if (Math.abs(rx) < 3.6 || Math.abs(rz) < 3.6) continue;
    const b = mesh(new THREE.IcosahedronGeometry(0.72, 0), i % 2 === 0 ? 0x3b7834 : 0x4f8e40, rx, 0.44, rz);
    b.scale.set(1.2, 0.82, 1.08);
    if (i % 2 === 0) {
      mesh(roseGeo, i % 4 === 0 ? 0xd9387a : 0xf5c84c, rx + 0.28, 0.82, rz + 0.18);
      mesh(roseGeo, i % 4 === 0 ? 0xf270a4 : 0xfbe285, rx - 0.24, 0.78, rz - 0.15);
    }
  }

  // Extra ornamental grass tufts across the plaza edges
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.21;
    const r = i % 2 === 0 ? 13.7 : 19.6;
    const gx = Math.sin(a) * r;
    const gz = Math.cos(a) * r;
    if (Math.abs(gx) < 2.8 || Math.abs(gz) < 2.8 || isNearReserved(gx, gz, 1.8)) continue;
    mesh(tuftGeo, i % 3 === 0 ? 0x6ea84e : 0x4b8a3f, gx, 0.22, gz).scale.set(0.85, 0.72, 0.85);
    if (i % 3 === 0) mesh(roseGeo, 0xf29cb8, gx + 0.08, 0.46, gz);
  }

  // =========================================================================
  // HIDING BUSHES — Kopos hides inside them so dogs/parents/caretakers lose him!
  // =========================================================================
  const hidingBushesData: Array<[number, number, number]> = [
    [-8.9, 5.2, 0.08],
    [8.9, 5.2, 0.08],
    [-8.9, -5.2, 0.08],
    [8.9, -5.2, 0.08],
    [-14.2, 8.6, 0.08],
    [14.2, 8.6, 0.08],
    [-14.2, -8.6, 0.08],
    [14.2, -8.6, 0.08],
    [-5.8, 19.2, 0.04],
    [6.6, 19.2, 0.04],
    [-19.2, 5.4, 0.04],
    [19.2, -5.4, 0.04],
    [11.4, -20.2, 0.04],
    [-9.6, -19.2, 0.04],
  ];
  const hidingBushes: HidingBush[] = hidingBushesData.map(([bx, bz, by], idx) => {
    const g = new THREE.Group();
    g.position.set(bx, by, bz);
    scene.add(g);
    // Soft mint-green ring hint showing Kopos can hide inside
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.15, 16),
      new THREE.MeshBasicMaterial({
        color: 0x8ae082,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    g.add(ring);
    customMatsToDispose.push(ring.material as THREE.Material);

    // Dense rounded hiding bush cluster
    const matDark = new THREE.MeshLambertMaterial({ color: 0x265c29, flatShading: true });
    const matMid = new THREE.MeshLambertMaterial({ color: 0x347a34, flatShading: true });
    customMatsToDispose.push(matDark, matMid);
    const makeLobe = (lx: number, ly: number, lz: number, r: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat);
      m.position.set(lx, ly, lz);
      m.scale.set(1.06, 0.9, 1.06);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    };
    makeLobe(0, 0.62, 0, 0.85, matDark);
    makeLobe(0.56, 0.46, 0.25, 0.56, matMid);
    makeLobe(-0.52, 0.48, 0.28, 0.54, matMid);
    makeLobe(0.18, 0.52, -0.54, 0.56, matMid);
    makeLobe(-0.28, 0.42, -0.46, 0.48, matDark);
    // Tiny berry/blossom dots so hiding bushes read warmly
    mesh(roseGeo, 0xf27d9b, 0.35, 1.05, 0.32, g).scale.setScalar(0.65);
    mesh(roseGeo, 0xffe066, -0.32, 0.98, -0.25, g).scale.setScalar(0.65);

    return { id: idx, x: bx, y: by, z: bz, radius: 1.25, group: g, rustle: 0 };
  });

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
  // MIDNA — BLACK TORTOISESHELL (CAREY) CAT ON A CLEAR SCULPTED JACARANDA!
  // =========================================================================
  const midnaTree = new THREE.Group();
  midnaTree.position.set(MIDNA_TREE_POS.x, 0, MIDNA_TREE_POS.z);
  scene.add(midnaTree);
  const midnaRing = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.38, 18),
    new THREE.MeshBasicMaterial({
      color: 0xb784f0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    }),
  );
  midnaRing.rotation.x = -Math.PI / 2;
  midnaRing.position.set(0.35, 0.12, 0.1);
  midnaTree.add(midnaRing);
  customMatsToDispose.push(midnaRing.material as THREE.Material);

  // Sculpted trunk & high offset blossom crown so Midna stays 100% open & sunlit!
  mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.2, 7), 0x674b3d, -0.45, 1.6, -0.15, midnaTree);
  const branch = mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.45, 6), 0x674b3d, 0.65, 1.85, 0, midnaTree);
  branch.rotation.z = Math.PI / 2 - 0.06;
  const highBl = mesh(new THREE.IcosahedronGeometry(1.55, 0), 0x8a6bd4, -0.75, 4.3, -0.42, midnaTree);
  highBl.scale.set(1.25, 0.65, 1.15);
  const highBl2 = mesh(new THREE.IcosahedronGeometry(1.15, 0), 0xa58ae6, 0.05, 4.15, -0.68, midnaTree);
  highBl2.scale.set(1.15, 0.58, 1.05);
  for (let p = 0; p < 5; p++) {
    mesh(box(0.2, 0.03, 0.16), 0xa58ae6, -0.8 + p * 0.42, 0.11, -0.7 + (p % 2) * 1.4, midnaTree);
  }
  // Stepping crate
  mesh(box(1.15, 0.75, 1.15), 0xa87c4a, 1.35, 0.375, 0.65, midnaTree);
  platforms.push({
    minX: MIDNA_TREE_POS.x + 1.35 - 0.58,
    maxX: MIDNA_TREE_POS.x + 1.35 + 0.58,
    minZ: MIDNA_TREE_POS.z + 0.65 - 0.58,
    maxZ: MIDNA_TREE_POS.z + 0.65 + 0.58,
    topY: 0.75,
  });

  const midnaGroup = new THREE.Group();
  const midnaWorldPos = { x: MIDNA_TREE_POS.x + 1.15, y: 2.02, z: MIDNA_TREE_POS.z };
  midnaGroup.position.set(midnaWorldPos.x, midnaWorldPos.y, midnaWorldPos.z);
  midnaGroup.rotation.y = Math.PI * 0.52;
  scene.add(midnaGroup);

  const CAT_BLK = 0x1b1817;
  const CAT_ORANGE = 0xd4742c;
  const CAT_GOLD = 0xe8ab3f;
  const CAT_CREAM = 0xebd9b8;
  mesh(ball(0.28, 9, 7), CAT_BLK, 0, 0.16, 0, midnaGroup).scale.set(0.95, 0.78, 1.32);
  mesh(ball(0.14, 7, 6), CAT_ORANGE, 0.14, 0.24, -0.05, midnaGroup).scale.set(1, 0.75, 1.2);
  mesh(ball(0.12, 7, 6), CAT_GOLD, -0.13, 0.22, 0.12, midnaGroup).scale.set(1, 0.72, 1.1);
  mesh(ball(0.1, 6, 5), CAT_CREAM, 0.08, 0.14, -0.22, midnaGroup);
  const mHead = new THREE.Group();
  mHead.position.set(0, 0.34, 0.34);
  midnaGroup.add(mHead);
  mesh(ball(0.2, 9, 7), CAT_BLK, 0, 0, 0, mHead).scale.set(1.08, 0.92, 0.95);
  mesh(ball(0.1, 6, 5), CAT_ORANGE, 0.09, 0.04, 0.09, mHead);
  mesh(ball(0.06, 6, 5), CAT_GOLD, -0.11, -0.04, 0.13, mHead);
  for (const s of [-1, 1]) {
    const ear = mesh(cone(0.075, 0.17, 4), s > 0 ? CAT_BLK : CAT_ORANGE, s * 0.13, 0.2, -0.02, mHead);
    ear.rotation.z = s * -0.22;
    mesh(ball(0.036, 6, 5), 0xc7e649, s * 0.075, 0.03, 0.165, mHead);
    mesh(box(0.015, 0.04, 0.02), 0x111111, s * 0.075, 0.03, 0.195, mHead);
  }
  mesh(ball(0.025, 5, 4), 0xd47b8c, 0, -0.025, 0.195, mHead);
  for (const s of [-1, 1]) {
    mesh(ball(0.075, 6, 5), s > 0 ? CAT_CREAM : CAT_BLK, s * 0.11, 0.04, 0.28, midnaGroup).scale.set(0.9, 0.65, 1.2);
  }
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
  // GRAND WHITE & BLUE CLIMBABLE IGLESIA DE PISCO ELQUI + 2 GREDA TINAJAS!
  // =========================================================================
  const CH_WHITE = 0xf7f5ef;
  const CH_BLUE = 0x265fa8;
  const CH_BLUE_DARK = 0x1c4882;
  const CH_BLUE_LIGHT = 0x4b87cc;
  const GREDA = 0xb85e3c;
  const GREDA_DARK = 0x94482c;

  // Wider grand terrace (18.4 x 15.8) -> x ∈ [-9.2, 9.2], z ∈ [-41.4, -25.6], topY = 3.0
  const terraceMesh = new THREE.Mesh(box(TERRACE_HALF_W * 2, 3, 15.8), stoneMat);
  terraceMesh.position.set(0, 1.5, -33.5);
  terraceMesh.receiveShadow = true;
  terraceMesh.castShadow = true;
  scene.add(terraceMesh);

  // Front grand staircase
  for (let i = 0; i < 10; i++) {
    mesh(box(6.4, 0.3 * (i + 1), 0.4), i % 2 ? 0xe5ddce : 0xcfc4b2, 0, 0.15 * (i + 1), STAIR_START_Z - 0.2 - 0.4 * i);
  }
  for (const sx of [-3.45, 3.45]) {
    for (let i = 0; i < 5; i++) {
      mesh(box(0.34, 1.15, 0.34), CH_WHITE, sx, 0.6 * i + 0.78, STAIR_START_Z - 0.4 - 0.8 * i);
      mesh(box(0.42, 0.12, 0.42), CH_BLUE, sx, 0.6 * i + 1.38, STAIR_START_Z - 0.4 - 0.8 * i);
    }
  }
  for (const sx of [-6.3, 6.3]) {
    mesh(box(5.6, 0.62, 0.24), CH_WHITE, sx, 3.31, STAIR_END_Z - 0.1);
    mesh(box(5.7, 0.12, 0.32), CH_BLUE, sx, 3.65, STAIR_END_Z - 0.1);
  }

  // 2 ICONIC LARGE GREDA (TERRACOTTA) TINAJAS flanking the top of the church stairs!
  for (const tx of [-4.05, 4.05]) {
    const tz = STAIR_END_Z - 0.92;
    const tinaja = new THREE.Group();
    tinaja.position.set(tx, 3.0, tz);
    scene.add(tinaja);
    // Stone ring base
    mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.16, 10), 0x8f887d, 0, 0.08, 0, tinaja);
    // Lower tapered belly
    mesh(new THREE.CylinderGeometry(0.68, 0.38, 0.72, 12), GREDA, 0, 0.52, 0, tinaja);
    // Upper rounded shoulder
    mesh(new THREE.CylinderGeometry(0.42, 0.68, 0.58, 12), GREDA, 0, 1.16, 0, tinaja);
    // Decorative dark-greda & cream painted Elqui band
    mesh(new THREE.CylinderGeometry(0.695, 0.695, 0.14, 12), GREDA_DARK, 0, 0.88, 0, tinaja);
    mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.06, 12), 0xf0dfc4, 0, 0.98, 0, tinaja);
    // Neck & wide rolled lip
    mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.32, 10), GREDA, 0, 1.56, 0, tinaja);
    const rim = mesh(new THREE.TorusGeometry(0.36, 0.075, 6, 12), GREDA_DARK, 0, 1.72, 0, tinaja);
    rim.rotation.x = Math.PI / 2;
    // Two curved amphora handles
    for (const s of [-1, 1]) {
      const h = mesh(new THREE.TorusGeometry(0.22, 0.048, 5, 9, Math.PI), GREDA_DARK, s * 0.45, 1.32, 0, tinaja);
      h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    }
    // Olive sprig inside
    mesh(new THREE.IcosahedronGeometry(0.3, 0), 0x457d3b, 0, 1.88, 0, tinaja);
    mesh(roseGeo, 0xd9387a, 0.14, 2.08, 0.06, tinaja);
  }

  // Enlarged WHITE & BLUE Church Main Nave (10.0w x 5.6h x 9.6d -> base y=3.0, eave y=8.6)
  mesh(box(10.0, 5.6, 9.6), CH_WHITE, 0, 5.8, -34.2);
  // Blue lower plinth & upper cornice band
  mesh(box(10.18, 0.72, 9.78), CH_BLUE, 0, 3.36, -34.2);
  mesh(box(10.24, 0.38, 9.84), CH_BLUE, 0, 8.38, -34.2);
  // Blue vertical pilasters along nave sides
  for (const sx of [-4.95, 4.95]) {
    for (const sz of [-30.0, -34.2, -38.4]) {
      mesh(box(0.28, 5.6, 0.48), CH_BLUE_LIGHT, sx, 5.8, sz);
    }
    // Arched blue shuttered windows on sides
    for (const sz of [-32.1, -36.3]) {
      mesh(box(0.18, 1.75, 1.15), CH_BLUE_DARK, sx + Math.sign(sx) * 0.08, 5.95, sz);
      mesh(box(0.22, 1.45, 0.8), 0x9cd0f5, sx + Math.sign(sx) * 0.1, 5.95, sz);
      mesh(box(0.22, 0.22, 1.32), CH_BLUE, sx + Math.sign(sx) * 0.1, 6.86, sz);
    }
  }

  // Tiered CLIMBABLE blue-trimmed roofs
  mesh(box(10.8, 0.56, 10.4), CH_BLUE, 0, 8.6, -34.2);
  platforms.push({ minX: -5.4, maxX: 5.4, minZ: -39.4, maxZ: -29.0, topY: 8.88 });
  mesh(box(7.8, 0.96, 7.4), CH_WHITE, 0, 9.36, -34.2);
  mesh(box(8.0, 0.2, 7.6), CH_BLUE, 0, 9.78, -34.2);
  platforms.push({ minX: -3.9, maxX: 3.9, minZ: -37.9, maxZ: -30.5, topY: 9.84 });
  const roofPeak = mesh(cone(5.1, 2.3, 4), CH_BLUE_DARK, 0, 10.95, -34.2);
  roofPeak.rotation.y = Math.PI / 4;
  platforms.push({ minX: -1.9, maxX: 1.9, minZ: -36.1, maxZ: -32.3, topY: 10.9 });

  // Grand Front Bell Tower (4.2w x 6.6h x 3.4d -> base y=3.0, deck y=9.6)
  mesh(box(4.2, 6.6, 3.4), CH_WHITE, 0, 6.3, -28.4);
  // Blue corner pilasters on tower
  for (const sx of [-2.05, 2.05]) {
    for (const sz of [-26.75, -30.05]) {
      mesh(box(0.32, 6.6, 0.32), CH_BLUE, sx, 6.3, sz);
    }
  }
  // Blue arched main wooden door frame
  mesh(box(2.1, 3.25, 0.2), CH_BLUE, 0, 4.62, -26.68);
  mesh(box(1.56, 2.8, 0.22), CH_BLUE_DARK, 0, 4.4, -26.65);
  // Tower cornice & climbable deck (topY = 9.8!)
  mesh(box(4.8, 0.4, 4.0), CH_BLUE, 0, 9.6, -28.4);
  platforms.push({ minX: -2.4, maxX: 2.4, minZ: -30.4, maxZ: -26.4, topY: 9.8 });
  // Upper octagonal belfry drum (white with blue arch accents & clock)
  mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.0, 8), CH_WHITE, 0, 11.3, -28.4);
  mesh(ball(0.64), CH_BLUE, 0, 11.35, -26.95).scale.z = 0.22;
  mesh(ball(0.5), CH_WHITE, 0, 11.35, -26.89).scale.z = 0.22;
  // Upper belfry balcony ledge (climbable topY = 13.0!)
  mesh(new THREE.CylinderGeometry(1.9, 1.72, 0.42, 8), CH_BLUE, 0, 12.8, -28.4);
  platforms.push({ minX: -1.8, maxX: 1.8, minZ: -30.2, maxZ: -26.6, topY: 13.01 });
  // Cupola, cobalt spire & crisp white-and-blue cross
  mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.5, 8), CH_WHITE, 0, 13.75, -28.4);
  mesh(cone(1.25, 2.5, 8), CH_BLUE_DARK, 0, 15.7, -28.4);
  mesh(box(0.18, 1.25, 0.18), CH_WHITE, 0, 17.35, -28.4);
  mesh(box(0.76, 0.18, 0.18), CH_WHITE, 0, 17.55, -28.4);

  // Climbable wooden/blue-trimmed side steps on BOTH sides of the enlarged church
  const churchSteps: Array<[number, number, number, number, number]> = [
    [-6.35, -29.8, 2.3, 2.1, 4.5],
    [-6.25, -32.8, 2.2, 2.3, 6.0],
    [-5.95, -35.8, 2.3, 2.2, 7.5],
    [-5.65, -38.4, 2.3, 2.0, 8.88],
    [6.35, -29.8, 2.3, 2.1, 4.5],
    [6.25, -32.8, 2.2, 2.3, 6.0],
    [5.95, -35.8, 2.3, 2.2, 7.5],
    [5.65, -38.4, 2.3, 2.0, 8.88],
    // Step from tower roof deck up to belfry balcony
    [0, -30.7, 2.1, 1.5, 11.45],
  ];
  for (const [sx, sz, sw, sd, topY] of churchSteps) {
    mesh(box(sw, 0.28, sd), CH_BLUE, sx, topY - 0.14, sz);
    mesh(box(sw + 0.12, 0.09, sd + 0.12), CH_WHITE, sx, topY - 0.04, sz);
    platforms.push({ minX: sx - sw / 2, maxX: sx + sw / 2, minZ: sz - sd / 2, maxZ: sz + sd / 2, topY });
  }

  // =========================================================================
  // CHILDREN'S PLAYGROUND (shifted smoothly beside enlarged church)
  // =========================================================================
  const pg = new THREE.Group();
  pg.position.set(1.8, 0, -3.0);
  scene.add(pg);
  const pgOx = 1.8;
  const pgOz = -3.0;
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
  platforms.push({ minX: 17.25 + pgOx, maxX: 18.75 + pgOx, minZ: -23.55 + pgOz, maxZ: -22.05 + pgOz, topY: 1.75 });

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
    platforms.push({
      minX: sx + pgOx - 0.5,
      maxX: sx + pgOx + 0.5,
      minZ: sz + pgOz - 0.5,
      maxZ: sz + pgOz + 0.5,
      topY: sh + 0.04,
    });
  }

  mesh(box(0.16, 1.9, 0.16), 0x7a502c, 11.4, 0.95, -18.6, pg);
  mesh(box(0.16, 1.9, 0.16), 0x7a502c, 14.2, 0.95, -18.6, pg);
  mesh(box(3.2, 0.45, 0.14), 0xf2bc38, 12.8, 1.95, -18.6, pg);

  // =========================================================================
  // 12 PLAYING EXTRA KIDS (+ 3 FAMILY KIDS = 15 TOTAL!)
  // =========================================================================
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

  const makeExtraKid = (
    shirt: number,
    shorts: number,
    hair: number,
    centerX: number,
    centerZ: number,
    baseY: number,
    radius: number,
    speed: number,
    phase: number,
  ): ExtraKidAnim => ({
    group: makeMiniKid(shirt, shorts, hair),
    centerX,
    centerZ,
    baseY,
    radius,
    speed,
    phase,
    x: centerX + Math.cos(phase) * radius,
    z: centerZ + Math.sin(phase) * radius,
    tumbleTimer: 0,
    tumbleAge: 0,
    tumbleAngle: 0,
    rollDir: 1,
    bouncePlayed: false,
    knockedOnce: false,
    angle: phase,
  });

  const extraKids: ExtraKidAnim[] = [
    // Playground & gardens
    makeExtraKid(0xf06584, 0x3c6da3, 0x3a2618, 17.0, -24.8, 0.08, 1.5, 2.2, 0),
    makeExtraKid(0x4cb573, 0x4b5563, 0x5c3e26, -12.6, 10.6, 0.08, 1.8, -1.8, 1.7),
    makeExtraKid(0xf5b82e, 0x3b5998, 0x261a12, 12.6, -10.8, 0.08, 1.6, 1.9, 3.1),
    // Hidden behind the enlarged church nave on the raised terrace
    makeExtraKid(0x9b59b6, 0x2c3e50, 0x4a2f1d, -6.8, -39.4, 3.0, 0.95, 2.0, 0.8),
    // Tricky kid on the open flat right roof ledge of the white-and-blue church!
    makeExtraKid(0x3ec4d6, 0x3b352f, 0x6e4124, 4.65, -34.2, 8.88, 0.48, -1.6, 2.2),
    // Hidden behind the West adobe houses
    makeExtraKid(0xe05d4e, 0x4b5563, 0x2e1f14, -29.8, 5.2, 0.08, 1.5, 1.8, 4.1),
    // Hidden behind the East terracotta distillery house
    makeExtraKid(0xff8a2b, 0x34495e, 0x3a2618, 29.8, 18.5, 0.08, 1.45, -1.9, 5.0),
    // 5 NEW kids (+5 more kids to knock down!)
    makeExtraKid(0x40b8a8, 0x2f3b4c, 0x5a321a, -18.5, -5.5, 0.04, 1.35, 2.1, 0.5),
    makeExtraKid(0xe86ca0, 0x455261, 0x2b1d14, 18.5, 1.8, 0.04, 1.4, -2.0, 1.2),
    makeExtraKid(0x7cc449, 0x3e4d5e, 0x694524, 5.2, 19.6, 0.04, 1.4, 2.2, 2.6),
    makeExtraKid(0xf2a541, 0x2c3e50, 0x302016, 7.2, -39.2, 3.0, 0.9, -1.9, 3.7),
    makeExtraKid(0x7e6bd6, 0x3d4852, 0x4a2f1d, -16.8, -15.8, 0.04, 1.35, 1.8, 4.8),
  ];

  // =========================================================================
  // 3 PARKOUR COURSES + 3 CHASEABLE TÓRTOLAS (outside expanded perimeter)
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
      { x: -11.4, z: -24.0, w: 2.5, d: 2.3, topY: 0.95, color: 0xc29258, trim: 0xe3b978 },
      { x: -14.3, z: -25.6, w: 2.4, d: 2.2, topY: 1.95, color: 0xb87654, trim: 0xde9e7a },
      { x: -17.0, z: -27.8, w: 2.3, d: 2.2, topY: 3.0, color: 0x5c9678, trim: 0x86c4a3 },
      { x: -18.2, z: -31.0, w: 2.2, d: 2.5, topY: 4.15, color: 0xd99b42, trim: 0xf4c56e },
      { x: -16.8, z: -34.4, w: 2.4, d: 2.3, topY: 5.3, color: 0xc76852, trim: 0xeb927d },
      { x: -13.8, z: -36.8, w: 2.2, d: 2.2, topY: 6.3, color: 0x5a8ab5, trim: 0x88b8e0 },
      { x: -11.8, z: -39.2, w: 3.0, d: 2.8, topY: 7.2, color: 0xf2c14e, trim: 0xfff0b2 },
    ],
    -9.8,
    -23.2,
    0xffb13b,
  );

  const eastSteps = addParkourCourse(
    [
      { x: 24.8, z: -22.8, w: 2.3, d: 2.2, topY: 0.95, color: 0x3f8ed6, trim: 0x83bbed },
      { x: 26.4, z: -25.8, w: 2.2, d: 2.3, topY: 2.05, color: 0x2f7553, trim: 0x6fb392 },
      { x: 26.2, z: -29.3, w: 2.2, d: 2.2, topY: 3.2, color: 0x4b99b5, trim: 0x91d1e8 },
      { x: 24.6, z: -32.6, w: 2.2, d: 2.2, topY: 4.4, color: 0xd99b42, trim: 0xf5cb76 },
      { x: 21.3, z: -34.6, w: 3.0, d: 2.8, topY: 5.5, color: 0x3ec4d6, trim: 0x9beefa },
    ],
    24.0,
    -21.2,
    0x3f8ed6,
  );

  const southSteps = addParkourCourse(
    [
      { x: 5.6, z: 25.0, w: 2.4, d: 2.2, topY: 0.9, color: 0xc26e55, trim: 0xeba18b },
      { x: 8.6, z: 27.0, w: 2.2, d: 2.2, topY: 2.0, color: 0xd99b42, trim: 0xf7cf86 },
      { x: 6.2, z: 29.8, w: 2.2, d: 2.2, topY: 3.1, color: 0x8e6fd4, trim: 0xc5b2f0 },
      { x: 2.4, z: 30.8, w: 2.4, d: 2.0, topY: 4.2, color: 0x5c9678, trim: 0x95cfb1 },
      { x: -1.8, z: 30.4, w: 2.3, d: 2.2, topY: 5.2, color: 0xe05d6e, trim: 0xf79eab },
      { x: -5.6, z: 28.4, w: 3.0, d: 2.8, topY: 6.1, color: 0xf2c14e, trim: 0xfff0b2 },
    ],
    4.6,
    24.2,
    0x8e6fd4,
  );

  const makeDove = (id: DoveEntity['id'], label: string, steps: StepDef[]): DoveEntity => {
    const waypoints: Array<[number, number, number]> = steps.map((s) => [s.x, s.topY + 0.35, s.z]);
    const [sx, sy, sz] = waypoints[0];
    const g = new THREE.Group();
    g.position.set(sx, sy, sz);
    scene.add(g);

    mesh(ball(0.24, 8, 6), 0x8c857d, 0, 0.14, 0, g).scale.set(0.88, 0.82, 1.38);
    mesh(ball(0.18, 7, 5), 0xd4c2b4, 0, 0.1, 0.18, g);
    mesh(ball(0.13, 7, 5), 0x9a938b, 0, 0.36, 0.24, g);
    const beak = mesh(cone(0.036, 0.13, 5), 0x3b3532, 0, 0.35, 0.38, g);
    beak.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) mesh(ball(0.022, 5, 4), 0x171412, s * 0.08, 0.39, 0.31, g);
    const dTail = mesh(box(0.24, 0.04, 0.34), 0x5c554e, 0, 0.16, -0.34, g);
    dTail.rotation.x = 0.25;
    const leftWing = mesh(box(0.36, 0.05, 0.24), 0x6b645c, -0.26, 0.22, -0.02, g);
    const rightWing = mesh(box(0.36, 0.05, 0.24), 0x6b645c, 0.26, 0.22, -0.02, g);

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
    customMatsToDispose.push(ring.material as THREE.Material);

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
    mesh(box(w, 2.7, d), c, x, 1.35, z);
    mesh(box(w + 0.65, 0.35, d + 0.65), 0x8a4a32, x, 2.85, z);
    mesh(box(0.1, 1.6, 0.9), 0x5a3520, x - Math.sign(x) * (w / 2 + 0.05), 0.8, z);
  }
  casa(-34, -5, 4.8, 5.8, 0xd9a37a);
  casa(-32, 13, 4.8, 5.8, 0x9fb8c4);
  casa(34, -6, 4.8, 5.8, 0xe8d3a8);
  casa(33, 11, 6.8, 9.8, 0xb5563c);

  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const h = 17 + ((i * 7) % 15);
    mesh(cone(15, h, 5), i % 2 ? 0xa07a56 : 0x8c6a4c, Math.cos(a) * 74, h / 2 - 1, Math.sin(a) * 74);
  }

  // =========================================================================
  // NEVA (0.62x) — resting peacefully at the foot of the white & blue church!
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
  mesh(box(0.9, 0.5, 0.1), 0x265fa8, 0, 1.25, 0, infoSign);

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
    new THREE.SpriteMaterial({ map: makeBadgeTexture('#265fa8', 'i'), transparent: true }),
  );
  infoSprite.position.set(NEVA_POS.x, 1.45, NEVA_POS.z);
  infoSprite.scale.set(0.62, 0.62, 1);
  scene.add(infoSprite);

  const alertTex = makeBadgeTexture('#dc3545', '!');

  // =========================================================================
  // 12 VARIABLE-SIZED TRASH CANS (outer 8 along middle walkway r = 14.0!)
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
      x: Math.sin(a) * 14.0,
      z: Math.cos(a) * 14.0,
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
    customMatsToDispose.push(ringMat);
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
  // 20 BREAKABLE & KNOCKABLE PROPS (MACETEROS, CAJAS, CÁNTAROS DE GREDA)
  // =========================================================================
  const breakableDefs: Array<[number, number, number, BreakableKind]> = [
    [3.4, 0.08, 3.4, 'pot'],
    [-3.4, 0.08, 3.4, 'amphora'],
    [3.4, 0.08, -3.4, 'amphora'],
    [-3.4, 0.08, -3.4, 'pot'],
    [7.2, 0.08, 0.8, 'crate'],
    [-7.2, 0.08, -0.8, 'crate'],
    [0.9, 0.08, 13.8, 'pot'],
    [-0.9, 0.08, -13.8, 'pot'],
    [13.8, 0.04, 1.8, 'crate'],
    [-13.8, 0.04, -1.8, 'amphora'],
    [8.2, 0.04, 18.8, 'pot'],
    [-8.2, 0.04, 18.8, 'amphora'],
    [18.8, 0.04, -8.2, 'crate'],
    [-18.8, 0.04, 8.2, 'pot'],
    [18.6, 0.04, 11.4, 'amphora'],
    [-18.6, 0.04, -11.4, 'crate'],
    // Up on the church terrace!
    [-7.6, 3.0, -27.2, 'amphora'],
    [7.6, 3.0, -27.2, 'pot'],
    [-7.6, 3.0, -34.0, 'crate'],
    [7.6, 3.0, -34.0, 'amphora'],
  ];

  const breakables: BreakableProp[] = breakableDefs.map(([bx, by, bz, kind], idx) => {
    const g = new THREE.Group();
    g.position.set(bx, by, bz);
    scene.add(g);

    const intactGroup = new THREE.Group();
    g.add(intactGroup);
    const debrisGroup = new THREE.Group();
    debrisGroup.visible = false;
    g.add(debrisGroup);

    const shardColors =
      kind === 'crate'
        ? [0xb5834a, 0x8f6232, 0xd4a46a]
        : kind === 'pot'
          ? [0xc0623e, 0x99492c, 0x5c422a, 0xe05278]
          : [0xb85e3c, 0xd47d56, 0x8c3f24, 0xeee0c8];

    if (kind === 'pot') {
      mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.42, 8), 0xc0623e, 0, 0.21, 0, intactGroup);
      mesh(new THREE.CylinderGeometry(0.35, 0.33, 0.09, 8), 0x9c4b2e, 0, 0.42, 0, intactGroup);
      mesh(new THREE.IcosahedronGeometry(0.26, 0), 0x3b8036, 0, 0.58, 0, intactGroup);
      mesh(roseGeo, idx % 2 === 0 ? 0xe04868 : 0xf5c84c, 0.12, 0.78, 0, intactGroup);
    } else if (kind === 'crate') {
      mesh(box(0.58, 0.48, 0.58), 0xb5834a, 0, 0.24, 0, intactGroup);
      mesh(box(0.62, 0.07, 0.62), 0x8a5d2e, 0, 0.45, 0, intactGroup);
      mesh(box(0.62, 0.07, 0.62), 0x8a5d2e, 0, 0.05, 0, intactGroup);
    } else {
      // pisco clay amphora
      mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.42, 8), 0xb85e3c, 0, 0.21, 0, intactGroup);
      mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.28, 8), 0xc96c47, 0, 0.56, 0, intactGroup);
      mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.1, 8), 0x914429, 0, 0.72, 0, intactGroup);
      mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.08, 8), 0xf0dfc4, 0, 0.34, 0, intactGroup);
    }

    const shards: BreakableProp['shards'] = [];
    for (let s = 0; s < 6; s++) {
      const sa = (s / 6) * Math.PI * 2 + idx * 0.4;
      const geo =
        kind === 'crate'
          ? box(0.32, 0.06, 0.14)
          : new THREE.DodecahedronGeometry(0.12 + (s % 2) * 0.04, 0);
      const sm = mesh(geo, shardColors[s % shardColors.length], 0, 0.22, 0, debrisGroup);
      const spd = 1.4 + (s % 3) * 0.55;
      shards.push({
        mesh: sm,
        vx: Math.cos(sa) * spd,
        vy: 1.8 + (s % 2) * 1.1,
        vz: Math.sin(sa) * spd,
        rx: 4 + (s % 3) * 2,
        ry: 3 + (s % 2) * 3,
        ox: Math.cos(sa) * 0.1,
        oy: 0.2,
        oz: Math.sin(sa) * 0.1,
      });
    }

    return {
      id: idx,
      kind,
      x: bx,
      y: by,
      z: bz,
      radius: 0.85,
      group: g,
      intactGroup,
      debrisGroup,
      broken: false,
      animT: 0,
      shards,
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
      [14.0, 0],
      [9.9, 9.9],
      [0, 14.0],
      [-9.9, 9.9],
      [-14.0, 0],
      [-9.9, -9.9],
      [0, -14.0],
      [9.9, -9.9],
    ]),
  ];

  // =========================================================================
  // 3 FAMILIES (2 ITEMS EACH) + 6 BIG GUARD DOGS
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
      mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.32, 8), 0xc49258, 0, 0.16, 0, g);
      mesh(box(0.42, 0.06, 0.42), color, 0, 0.32, 0, g);
      mesh(new THREE.TorusGeometry(0.22, 0.032, 5, 10, Math.PI), 0x8a5a32, 0, 0.32, 0, g);
    }
    return g;
  };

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
      kidTumbleAge: 0,
      kidTumbleAngle: 0,
      kidRollDir: idx % 2 === 0 ? 1 : -1,
      kidBouncePlayed: false,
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

  // 2 BIG GUARD DOGS PER KID SECTOR (6 TOTAL)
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
    g.scale.setScalar(0.92);
    scene.add(g);

    mesh(box(0.68, 0.58, 1.18), coatColor, 0, 0.85, 0, g);
    mesh(box(0.7, 0.22, 0.55), accentColor, 0, 0.72, 0.24, g);
    mesh(box(0.56, 0.14, 0.18), 0x8f2828, 0, 1.05, 0.52, g);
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
    [0x4d3726, 0xa87c4b],
    [0x2b2624, 0x8f5b32],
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
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.6 });
    customMatsToDispose.push(haloMat);
    const halo = new THREE.Mesh(boneHaloGeo, haloMat);
    group.add(halo);
    return { id, label, group, baseY: y, x, z, collected: false, unlocked: false };
  };

  const wEnd = westSteps[westSteps.length - 1];
  const eEnd = eastSteps[eastSteps.length - 1];
  const sEnd = southSteps[southSteps.length - 1];

  const stars: StarEntity[] = [
    makeBone('trash_inner', 'Hueso de la Plaza (4 Botes)', 0, 1.35, 4.6),
    makeBone('trash_outer', 'Hueso del Jardín (8 Botes)', 0, 1.35, 14.0),
    makeBone('candy', 'Hueso de los Dulces', 3.0, 1.35, -19.0),
    makeBone('kids', 'Hueso de los Niños', -3.2, 1.35, -3.2),
    makeBone('parkour_west', 'Hueso Tórtola Oeste', wEnd.x, wEnd.topY + 1.15, wEnd.z),
    makeBone('parkour_east', 'Hueso Tórtola Este', eEnd.x, eEnd.topY + 1.15, eEnd.z),
    makeBone('parkour_south', 'Hueso Tórtola Sur', sEnd.x, sEnd.topY + 1.15, sEnd.z),
  ];

  const cleanup = () => {
    texturesToDispose.forEach((t) => t.dispose());
    customMatsToDispose.forEach((m) => m.dispose());
    dropGeo.dispose();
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
    hidingBushes,
    breakables,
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
