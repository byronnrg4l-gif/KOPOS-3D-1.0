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
  challengeRing: THREE.Mesh;
  challengeOwner: 'none' | 'kopos' | 'fiona';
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
  challengeOnly?: boolean;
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
  name: string;
  familyId: number;
  group: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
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
  nameSprite: THREE.Sprite;
  pushCooldown: number;
  lungeTimer: number;
  distractedByAllyId: AllyId | null;
  playX: number;
  playZ: number;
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

export interface ArtisanCraftItem {
  mesh: THREE.Mesh;
  homeX: number;
  homeY: number;
  homeZ: number;
  homeRotY: number;
  messX: number;
  messZ: number;
  messRotX: number;
  messRotZ: number;
}

export interface ArtisanEntity {
  id: number;
  name: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  radius: number;
  group: THREE.Group;
  blanket: THREE.Mesh;
  head: THREE.Group;
  items: ArtisanCraftItem[];
  mess: number;
  calmTimer: number;
  toastCooldown: number;
}

export interface DoveEntity {
  id: 'parkour_west' | 'parkour_east' | 'parkour_south';
  label: string;
  accentHex: string;
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  ring: THREE.Mesh;
  beaconBeam: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  routeGroup: THREE.Group;
  altRouteGroup: THREE.Group;
  routeRibbonMat: THREE.MeshBasicMaterial;
  checkpointRings: THREE.Mesh[];
  goalBeam: THREE.Mesh;
  startPos: { x: number; y: number; z: number };
  startPerch: { x: number; y: number; z: number };
  goalPos: { x: number; y: number; z: number };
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

export type CatId = 'midna' | 'mia' | 'nina';

export interface CatRig {
  id: CatId;
  name: string;
  missionId: 'parkour_west' | 'parkour_east' | 'parkour_south';
  group: THREE.Group;
  tail: THREE.Group;
  markerSprite: THREE.Sprite;
  x: number;
  y: number;
  z: number;
}

export interface TreeEntity {
  id: number;
  x: number;
  z: number;
  claimed: boolean;
  owner: 'none' | 'kopos' | 'rustico';
  claimRing: THREE.Mesh;
  puddle: THREE.Mesh;
  markerSprite: THREE.Sprite;
  perchIndices: number[];
}

export interface PerchSpot {
  id: number;
  kind: 'tree' | 'building';
  treeId: number | null;
  x: number;
  y: number;
  z: number;
}

export interface PigeonEntity {
  id: number;
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  perchId: number;
  x: number;
  y: number;
  z: number;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  flying: boolean;
  flyT: number;
  restTimer: number;
  caught: boolean;
}

export type AllyId = 'fiona' | 'rustico';
export type AllyState =
  | 'neutral'
  | 'neutral_playing'
  | 'approaching_bark'
  | 'challenging'
  | 'sniffing'
  | 'following'
  | 'going_to_dog'
  | 'playing';

export interface AllyDogRig {
  id: AllyId;
  name: string;
  breed: string;
  challengeType: 'trash' | 'trees';
  accentHex: string;
  badgeColor: string;
  group: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  legs: THREE.Group[];
  legRestPositions: Array<[number, number, number]>;
  bodyRestY: number;
  tail: THREE.Group;
  tongue: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  nameSprite: THREE.Sprite;
  zs: THREE.Sprite[];
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  yaw: number;
  wanderAngle: number;
  state: AllyState;
  recruited: boolean;
  targetDogId: number | null;
  playX: number;
  playZ: number;
  sitBlend: number;
  sleepBlend: number;
  targetCanId: number | null;
  targetTreeId: number | null;
  challengeActionTimer: number;
  baseScale: number;
}

export interface BellotaRig {
  group: THREE.Group;
  head: THREE.Group;
  tail: THREE.Group;
  badgeSprite: THREE.Sprite;
  x: number;
  y: number;
  z: number;
}

export interface StarEntity {
  id:
    | 'trash_inner'
    | 'trash_outer'
    | 'candy'
    | 'kids'
    | 'parkour_west'
    | 'parkour_east'
    | 'parkour_south'
    | 'pigeons';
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
  artisans: ArtisanEntity[];
  doves: DoveEntity[];
  cats: CatRig[];
  trees: TreeEntity[];
  perches: PerchSpot[];
  pigeons: PigeonEntity[];
  roofPigeons: Array<{ group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh; phase: number }>;
  allies: AllyDogRig[];
  claimedTexKopos: THREE.CanvasTexture;
  claimedTexRustico: THREE.CanvasTexture;
  bellota: BellotaRig;
  heartTexture: THREE.CanvasTexture;
  zTexture: THREE.CanvasTexture;
  stars: StarEntity[];
  fountain: FountainAnim;
  playground: PlaygroundAnim;
  neva: NevaRig;
  cleanup: () => void;
}

// Expanded Plaza de Pisco Elqui constants!
export const NEVA_POS = { x: 4.9, z: -20.0 };
export const MIDNA_TREE_POS = { x: -3.4, z: 11.2 };
export const MIA_POS = { x: -12.6, z: -18.0 };
export const NINA_POS = { x: 18.8, z: -14.8 };
export const BELLOTA_POS = { x: 0, y: 13.01, z: -26.85 };
export const STAIR_START_Z = -21.6;
export const STAIR_END_Z = -25.6;
export const TERRACE_END_Z = -41.4;
export const TERRACE_HALF_W = 9.2;
export const OUTER_WALL_RADIUS = 22.6;

export function buildPiscoElquiWorld(scene: THREE.Scene, maxAnisotropy = 4): WorldRefs {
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
  // PROCEDURAL HIGH-DETAIL GROUND, PAVING, STUCCO & WOOD TEXTURES (256px)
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
    tex.anisotropy = Math.max(1, maxAnisotropy);
    texturesToDispose.push(tex);
    return tex;
  };

  // Elqui Valley earth, stones & dry meadow flecks
  const valleyTex = makeRepeatingTex(256, 26, 26, (ctx, s) => {
    ctx.fillStyle = '#8b7658';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 140; i++) {
      const px = (i * 53) % s;
      const py = (i * 97) % s;
      ctx.fillStyle = i % 3 === 0 ? '#7d694d' : i % 3 === 1 ? '#9d8768' : '#6f7848';
      ctx.fillRect(px, py, 10 + (i % 12), 8 + (i % 10));
    }
    for (let i = 0; i < 180; i++) {
      const px = (i * 37) % s;
      const py = (i * 61) % s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(65, 50, 32, 0.3)' : 'rgba(215, 198, 165, 0.22)';
      ctx.fillRect(px, py, 4, 3);
    }
  });

  // Layered lush lawn grass texture with fine blades
  const grassTex = makeRepeatingTex(256, 12, 12, (ctx, s) => {
    ctx.fillStyle = '#4c7538';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 160; i++) {
      const px = (i * 47) % s;
      const py = (i * 83) % s;
      ctx.fillStyle = i % 3 === 0 ? '#426830' : i % 3 === 1 ? '#5d8843' : '#4a7234';
      ctx.fillRect(px, py, 14 + (i % 12), 10 + (i % 8));
    }
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 4 === 0 ? 'rgba(130, 175, 92, 0.32)' : 'rgba(38, 62, 24, 0.35)';
      ctx.fillRect((i * 29) % s, (i * 59) % s, 2, 6);
    }
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 242, 180, 0.22)' : 'rgba(250, 224, 232, 0.2)';
      ctx.fillRect((i * 71) % s, (i * 113) % s, 3, 3);
    }
  });

  // Chiseled warm stone cobblestone texture with bevel highlights & mortar
  const stoneTex = makeRepeatingTex(256, 11, 11, (ctx, s) => {
    ctx.fillStyle = '#6f6556';
    ctx.fillRect(0, 0, s, s);
    const rows = 6;
    const cols = 4;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 0 ? 0 : cw / 2;
      for (let c = -1; c <= cols; c++) {
        const bx = c * cw + off + 3;
        const by = r * ch + 3;
        const bw = cw - 6;
        const bh = ch - 6;
        const shade = Math.abs(r * 7 + c * 11) % 4;
        ctx.fillStyle =
          shade === 0 ? '#c9bc9f' : shade === 1 ? '#bfb195' : shade === 2 ? '#d2c5aa' : '#b8aa8f';
        ctx.fillRect(bx, by, bw, bh);
        // Top-left bevel highlight
        ctx.fillStyle = 'rgba(255, 248, 230, 0.22)';
        ctx.fillRect(bx, by, bw, 3);
        ctx.fillRect(bx, by, 3, bh);
        // Bottom-right bevel shadow
        ctx.fillStyle = 'rgba(62, 52, 38, 0.22)';
        ctx.fillRect(bx, by + bh - 3, bw, 3);
        ctx.fillRect(bx + bw - 3, by, 3, bh);
      }
    }
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(40,32,20,0.09)';
      ctx.fillRect((i * 41) % s, (i * 67) % s, 3, 2);
    }
  });

  // Crisp terracotta flagstone tile pattern for the widened cross-walkways
  const tileTex = makeRepeatingTex(256, 4, 24, (ctx, s) => {
    ctx.fillStyle = '#5e3526';
    ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const bx = c * 64 + 3;
        const by = r * 64 + 3;
        const alt = (r + c) % 2 === 0;
        ctx.fillStyle = alt ? '#be7352' : '#ac6343';
        ctx.fillRect(bx, by, 58, 58);
        // Inner warm bevel
        ctx.fillStyle = 'rgba(255, 224, 190, 0.16)';
        ctx.fillRect(bx, by, 58, 4);
        ctx.fillRect(bx, by, 4, 58);
        ctx.fillStyle = 'rgba(70, 32, 18, 0.22)';
        ctx.fillRect(bx, by + 54, 58, 4);
        // Subtle diamond rosette inset
        ctx.fillStyle = alt ? 'rgba(135, 72, 48, 0.18)' : 'rgba(225, 165, 130, 0.14)';
        ctx.fillRect(bx + 22, by + 22, 14, 14);
      }
    }
  });

  // Rich dark garden mulch texture
  const soilTex = makeRepeatingTex(128, 3, 2, (ctx, s) => {
    ctx.fillStyle = '#4c3624';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#3d2a1b' : i % 3 === 1 ? '#614630' : '#705842';
      ctx.fillRect((i * 23) % s, (i * 41) % s, 6, 4);
    }
  });

  // Warm planked cedar wood texture for benches
  const woodTex = makeRepeatingTex(128, 2, 1, (ctx, s) => {
    ctx.fillStyle = '#7e4e2d';
    ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) {
      const y = r * 32;
      ctx.fillStyle = r % 2 === 0 ? '#945d36' : '#855330';
      ctx.fillRect(0, y + 2, s, 28);
      ctx.fillStyle = 'rgba(52, 28, 12, 0.32)';
      ctx.fillRect(0, y, s, 2);
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = 'rgba(255, 220, 175, 0.08)';
        ctx.fillRect((g * 31) % s, y + 6 + (g % 18), 24, 2);
      }
    }
  });

  // Hand-troweled colonial white stucco texture for the church & adobe walls
  const stuccoTex = makeRepeatingTex(128, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#f2ede2';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 208, 188, 0.25)' : 'rgba(255, 253, 248, 0.28)';
      ctx.fillRect((i * 29) % s, (i * 43) % s, 14, 9);
    }
  });

  const valleyMat = new THREE.MeshStandardMaterial({ map: valleyTex, roughness: 0.96, metalness: 0.0 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.84, metalness: 0.04 });
  const tileMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.78, metalness: 0.05 });
  const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.98, metalness: 0.0 });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.04 });
  const stuccoMat = new THREE.MeshStandardMaterial({ map: stuccoTex, roughness: 0.86, metalness: 0.02 });
  customMatsToDispose.push(valleyMat, grassMat, stoneMat, tileMat, soilMat, woodMat, stuccoMat);

  // =========================================================================
  // EXPANDED VALLEY GROUND, DOUBLE GARDEN RINGS & WIDE PROMENADES
  // =========================================================================
  const groundMesh = new THREE.Mesh(box(176, 1, 176), valleyMat);
  groundMesh.position.set(0, -0.5, 0);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Full square lush lawn inside the SQUARE plaza perimeter wall (45.2 x 45.2)
  const grassApron = new THREE.Mesh(box(45.6, 0.04, 45.6), grassMat);
  grassApron.position.set(0, 0.0, 0);
  grassApron.receiveShadow = true;
  scene.add(grassApron);

  // CIRCULAR outer stone promenade (r = 14.2..17.6, width = 3.4m) inside the plaza gardens!
  const circularWalk = new THREE.Mesh(new THREE.RingGeometry(14.2, 17.6, 40), stoneMat);
  circularWalk.rotation.x = -Math.PI / 2;
  circularWalk.position.set(0, 0.048, 0);
  circularWalk.receiveShadow = true;
  scene.add(circularWalk);

  const addTrimRing = (rIn: number, rOut: number, y: number, segs = 40) => {
    const r = mesh(new THREE.RingGeometry(rIn, rOut, segs), 0xb9785a, 0, y, 0);
    r.rotation.x = -Math.PI / 2;
    r.castShadow = false;
  };
  addTrimRing(17.52, 17.8, 0.052, 40);
  addTrimRing(14.0, 14.28, 0.052, 40);

  // OUTER SQUARE perimeter walkway (width = 2.6m, centered at ±21.0 — garden separates it from the circular walkway!)
  const addWalkStrip = (w: number, d: number, x: number, z: number, y = 0.049) => {
    const s = new THREE.Mesh(box(w, 0.075, d), stoneMat);
    s.position.set(x, y, z);
    s.receiveShadow = true;
    scene.add(s);
  };
  // South & North square perimeter wings (SE corner -> SW corner, NW corner -> NE corner)
  addWalkStrip(44.6, 2.6, 0, 21.0, 0.049);
  addWalkStrip(44.6, 2.6, 0, -21.0, 0.049);
  // West & East square perimeter wings (SW corner -> NW corner, SE corner -> NE corner)
  addWalkStrip(2.6, 39.4, -21.0, 0, 0.049);
  addWalkStrip(2.6, 39.4, 21.0, 0, 0.049);

  // Terracotta inner & outer borders along the square perimeter walkway
  const addSquareBorder = (half: number, thick: number, y: number) => {
    mesh(box(half * 2 + thick, 0.085, thick), 0xb9785a, 0, y, -half);
    mesh(box(half * 2 + thick, 0.085, thick), 0xb9785a, 0, y, half);
    mesh(box(thick, 0.085, half * 2 - thick), 0xb9785a, -half, y, 0);
    mesh(box(thick, 0.085, half * 2 - thick), 0xb9785a, half, y, 0);
  };
  addSquareBorder(22.32, 0.24, 0.052);
  addSquareBorder(19.68, 0.24, 0.052);

  // Decorative octagonal terracotta border framing the central plaza
  const innerTrim = mesh(new THREE.RingGeometry(9.32, 9.64, 8), 0xb9785a, 0, 0.052, 0);
  innerTrim.rotation.x = -Math.PI / 2;
  innerTrim.rotation.z = Math.PI / 8;
  innerTrim.castShadow = false;

  // Widened inner octagonal plaza (r = 9.4)
  const innerPlaza = new THREE.Mesh(new THREE.CylinderGeometry(9.4, 9.6, 0.1, 8), stoneMat);
  innerPlaza.position.set(0, 0.04, 0);
  innerPlaza.rotation.y = Math.PI / 8;
  innerPlaza.receiveShadow = true;
  scene.add(innerPlaza);

  const centerRing = mesh(new THREE.CylinderGeometry(4.15, 4.28, 0.12, 16), 0xcfc1a8, 0, 0.05, 0);
  centerRing.receiveShadow = true;

  // WIDENED terracotta cross-walkways (4.8m wide!) reaching all 4 grand gates
  const nsWalk = new THREE.Mesh(box(4.8, 0.13, 47.4), tileMat);
  nsWalk.position.set(0, 0.065, 0);
  nsWalk.receiveShadow = true;
  scene.add(nsWalk);
  const ewWalk = new THREE.Mesh(box(47.4, 0.13, 4.8), tileMat);
  ewWalk.position.set(0, 0.068, 0);
  ewWalk.receiveShadow = true;
  scene.add(ewWalk);
  for (const s of [-2.48, 2.48]) {
    mesh(box(0.22, 0.148, 47.2), 0xe6dcc8, s, 0.072, 0);
    mesh(box(47.2, 0.148, 0.22), 0xe6dcc8, 0, 0.074, s);
  }

  // =========================================================================
  // LOW SQUARE STONE & ADOBE WALL ENCIRCLING THE PLAZA (WIDE 4-GATE ENTRY)
  // =========================================================================
  const wallGroup = new THREE.Group();
  scene.add(wallGroup);
  const wallHeight = 0.68;
  const W = OUTER_WALL_RADIUS;
  const gateHalf = 3.55;
  const wingLen = W - gateHalf; // 19.05m per wing
  const wingCenter = gateHalf + wingLen / 2; // 13.075m

  const buildStraightWall = (x: number, z: number, len: number, horizontal: boolean) => {
    const bw = horizontal ? len : 0.56;
    const bd = horizontal ? 0.56 : len;
    const bodyW = new THREE.Mesh(box(bw, wallHeight, bd), stuccoMat);
    bodyW.position.set(x, wallHeight / 2, z);
    bodyW.castShadow = true;
    bodyW.receiveShadow = true;
    wallGroup.add(bodyW);
    mesh(
      box(horizontal ? len + 0.18 : 0.7, 0.12, horizontal ? 0.7 : len + 0.18),
      0xb86d4c,
      x,
      wallHeight + 0.04,
      z,
      wallGroup,
    );
    mesh(
      box(horizontal ? len + 0.1 : 0.66, 0.18, horizontal ? 0.66 : len + 0.1),
      0x8d8376,
      x,
      0.09,
      z,
      wallGroup,
    );
  };

  for (const s of [-1, 1]) {
    // North & South walls (horizontal along X)
    buildStraightWall(s * wingCenter, -W, wingLen, true);
    buildStraightWall(s * wingCenter, W, wingLen, true);
    // West wall (vertical along Z)
    buildStraightWall(-W, s * wingCenter, wingLen, false);
  }
  // East wall North wing (full) + East wall South wing (trimmed slightly at z=19.6..22.3 to link cleanly with craft-stalls corner!)
  buildStraightWall(W, -wingCenter, wingLen, false);
  buildStraightWall(W, 11.45, 15.8, false);

  const gatePillars: Array<[number, number]> = [
    [-3.55, W],
    [3.55, W],
    [-3.55, -W],
    [3.55, -W],
    [W, -3.55],
    [W, 3.55],
    [W, 19.35],
    [-W, -3.55],
    [-W, 3.55],
    [-W, -W],
    [W, -W],
    [-W, W],
    [W, W],
  ];
  const flowerPotsCols = [0xe04868, 0xf27d3b, 0x9b54c2, 0xee4c4c];
  gatePillars.forEach(([px, pz], idx) => {
    const pil = new THREE.Mesh(box(0.92, 1.24, 0.92), stuccoMat);
    pil.position.set(px, 0.62, pz);
    pil.castShadow = true;
    pil.receiveShadow = true;
    wallGroup.add(pil);
    mesh(box(1.1, 0.16, 1.1), 0x265fa8, px, 1.3, pz, wallGroup);
    mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.28, 8), 0xb85e3c, px, 1.52, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.26, 0), 0x3b7a37, px, 1.76, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.13, 0), flowerPotsCols[idx % 4], px + 0.12, 1.92, pz, wallGroup);
    mesh(new THREE.IcosahedronGeometry(0.12, 0), flowerPotsCols[(idx + 1) % 4], px - 0.11, 1.9, pz + 0.08, wallGroup);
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

  // Upgraded brass-and-stone illuminated fountain (pileta)!
  const fountainLight = new THREE.PointLight(0x52ccf2, 2.8, 9.5, 1.6);
  fountainLight.position.set(0, 1.4, 0);
  fountainGroup.add(fountainLight);

  const redBenchMat = new THREE.MeshStandardMaterial({ color: 0xb8332a, roughness: 0.56, metalness: 0.08 });
  customMatsToDispose.push(redBenchMat);

  const makeBench = (x: number, z: number, rotY: number, _accentColor = 0xb8332a) => {
    const g = new THREE.Group();
    g.position.set(x, 0.09, z);
    g.rotation.y = rotY;
    scene.add(g);
    // Classic red-painted colonial wooden seat & backrest!
    const seatGeo = box(2.55, 0.11, 0.72);
    const backGeo = box(2.55, 0.44, 0.1);
    const seat = new THREE.Mesh(seatGeo, redBenchMat);
    seat.position.set(0, 0.5, 0);
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);
    const back = new THREE.Mesh(backGeo, redBenchMat);
    back.position.set(0, 0.85, -0.31);
    back.rotation.x = -0.14;
    back.castShadow = true;
    back.receiveShadow = true;
    g.add(back);
    // Wrought-iron legs, cross-brace, armrests & brass bolts
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x232a33, roughness: 0.42, metalness: 0.72 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.3, metalness: 0.85 });
    customMatsToDispose.push(ironMat, brassMat);
    for (const k of [-1.02, 0, 1.02]) {
      const leg = new THREE.Mesh(box(0.11, 0.5, 0.62), ironMat);
      leg.position.set(k, 0.25, 0);
      leg.castShadow = true;
      g.add(leg);
      if (k !== 0) {
        const arm = new THREE.Mesh(box(0.11, 0.08, 0.6), ironMat);
        arm.position.set(k, 0.7, -0.02);
        arm.castShadow = true;
        g.add(arm);
        const post = new THREE.Mesh(box(0.09, 0.24, 0.09), ironMat);
        post.position.set(k, 0.58, 0.24);
        g.add(post);
        const knob = new THREE.Mesh(ball(0.045, 6, 5), brassMat);
        knob.position.set(k, 0.56, 0.24);
        g.add(knob);
      }
    }
    const brace = new THREE.Mesh(box(2.05, 0.06, 0.06), ironMat);
    brace.position.set(0, 0.2, 0);
    g.add(brace);
    return g;
  };

  // Octagonal plaza benches moved slightly outward to widen inner circulation
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    const bx = Math.sin(a) * 7.55;
    const bz = Math.cos(a) * 7.55;
    makeBench(bx, bz, Math.atan2(-bx, -bz));
  }

  // =========================================================================
  // COLONIAL WROUGHT-IRON STREETLIGHTS + WARM NIGHT POOLS + POINT LIGHTS!
  // =========================================================================
  const lampIronMat = new THREE.MeshStandardMaterial({ color: 0x1d242d, roughness: 0.38, metalness: 0.76 });
  const lampStoneMat = new THREE.MeshStandardMaterial({ color: 0x8e8679, roughness: 0.88, metalness: 0.05 });
  const lampGlassMat = new THREE.MeshBasicMaterial({ color: 0xffdf8e });
  const lampHaloCanvas = document.createElement('canvas');
  lampHaloCanvas.width = 64;
  lampHaloCanvas.height = 64;
  const lhCtx = lampHaloCanvas.getContext('2d');
  if (lhCtx) {
    const grad = lhCtx.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 224, 140, 0.92)');
    grad.addColorStop(0.32, 'rgba(255, 185, 86, 0.38)');
    grad.addColorStop(1, 'rgba(255, 150, 50, 0)');
    lhCtx.fillStyle = grad;
    lhCtx.fillRect(0, 0, 64, 64);
  }
  const lampHaloTex = new THREE.CanvasTexture(lampHaloCanvas);
  lampHaloTex.colorSpace = THREE.SRGBColorSpace;
  texturesToDispose.push(lampHaloTex);

  const lampPoolMat = new THREE.MeshBasicMaterial({
    map: lampHaloTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const lampHaloMat = new THREE.SpriteMaterial({
    map: lampHaloTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const lampPoolGeo = new THREE.PlaneGeometry(7.2, 7.2);
  const lampPlinthGeo = new THREE.CylinderGeometry(0.22, 0.28, 0.36, 8);
  const lampBaseGeo = new THREE.CylinderGeometry(0.11, 0.19, 0.52, 8);
  const lampShaftGeo = new THREE.CylinderGeometry(0.068, 0.095, 2.55, 8);
  const lampCollarGeo = new THREE.TorusGeometry(0.12, 0.032, 6, 10);
  const lampCupGeo = new THREE.CylinderGeometry(0.25, 0.11, 0.16, 6);
  const lampBulbGeo = new THREE.CylinderGeometry(0.22, 0.17, 0.42, 6);
  const lampRoofGeo = new THREE.ConeGeometry(0.34, 0.24, 6);
  const lampFinialGeo = new THREE.SphereGeometry(0.065, 7, 6);
  customMatsToDispose.push(lampIronMat, lampStoneMat, lampGlassMat, lampPoolMat, lampHaloMat);

  const makeStreetLamp = (lx: number, lz: number, baseY = 0.05, scale = 1.0, addPointLight = false) => {
    const g = new THREE.Group();
    g.position.set(lx, baseY, lz);
    g.scale.setScalar(scale);
    scene.add(g);

    const plinth = new THREE.Mesh(lampPlinthGeo, lampStoneMat);
    plinth.position.y = 0.18;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    const base = new THREE.Mesh(lampBaseGeo, lampIronMat);
    base.position.y = 0.58;
    base.castShadow = true;
    g.add(base);

    const shaft = new THREE.Mesh(lampShaftGeo, lampIronMat);
    shaft.position.y = 2.02;
    shaft.castShadow = true;
    g.add(shaft);

    const collar = new THREE.Mesh(lampCollarGeo, lampIronMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 2.98;
    g.add(collar);

    const cup = new THREE.Mesh(lampCupGeo, lampIronMat);
    cup.position.y = 3.28;
    g.add(cup);

    const bulb = new THREE.Mesh(lampBulbGeo, lampGlassMat);
    bulb.position.y = 3.56;
    g.add(bulb);

    const roof = new THREE.Mesh(lampRoofGeo, lampIronMat);
    roof.position.y = 3.88;
    g.add(roof);

    const finial = new THREE.Mesh(lampFinialGeo, lampIronMat);
    finial.position.y = 4.02;
    g.add(finial);

    // Soft additive halo sprite around lantern glass
    const halo = new THREE.Sprite(lampHaloMat);
    halo.position.set(0, 3.56, 0);
    halo.scale.set(2.35, 2.35, 1);
    g.add(halo);

    // Warm golden light pool projected onto the ground beneath the post
    const pool = new THREE.Mesh(lampPoolGeo, lampPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.1, 0);
    g.add(pool);

    if (addPointLight) {
      const pl = new THREE.PointLight(0xffc978, 9.5, 18, 1.5);
      pl.position.set(0, 3.52, 0);
      g.add(pl);
    }
  };

  // 12 colonial ring lampposts around plaza, inner & outer promenades
  for (let i = 0; i < 4; i++) {
    const a = ((i * 90 + 45) * Math.PI) / 180;
    for (const [ri, lr] of [8.6, 15.1, 21.1].entries()) {
      const lx = Math.sin(a) * lr;
      const lz = Math.cos(a) * lr;
      makeStreetLamp(lx, lz, 0.05, 1.0, ri === 0 || (ri === 2 && i % 2 === 0));
    }
  }
  // Extra streetlights framing the 4 widened gate entrances!
  for (const [lx, lz] of [
    [-3.15, 20.6],
    [3.15, 20.6],
    [-3.15, -20.6],
    [3.15, -20.6],
    [20.6, -3.15],
    [20.6, 3.15],
    [-20.6, -3.15],
    [-20.6, 3.15],
  ]) {
    makeStreetLamp(lx, lz, 0.06, 0.94, false);
  }
  // 2 welcoming grand lamps framing the church stairs & Neva
  makeStreetLamp(-4.2, -21.8, 0.05, 1.08, true);
  makeStreetLamp(4.2, -21.8, 0.05, 1.08, true);
  // 2 cozy lamps illuminating the children's playground
  makeStreetLamp(16.2, -26.8, 0.02, 1.02, true);
  makeStreetLamp(24.8, -21.2, 0.02, 1.02, false);

  // =========================================================================
  // ELQUI VALLEY STARRY NIGHT SKY DOME, MILKY WAY & GLOWING MOON!
  // =========================================================================
  const starCount = 1050;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const isMilky = i < 320;
    const u = Math.random();
    const v = Math.random();
    let theta = u * Math.PI * 2;
    let phi = Math.acos(Math.min(1, v * 0.96)); // upper hemisphere dome
    if (isMilky) {
      // Cluster luminous band diagonally across the Elqui zenith
      const tBand = (Math.random() - 0.5) * 2.5;
      const spread = (Math.random() - 0.5) * 0.36;
      const mx = Math.sin(tBand) * 1.15;
      const my = Math.cos(tBand * 0.65) * 0.85 + 0.15;
      const mz = Math.cos(tBand) * 0.65 + spread;
      const mLen = Math.hypot(mx, Math.max(0.08, my), mz) || 1;
      const r = 148 + (i % 9) * 2.5;
      starPositions[i * 3] = (mx / mLen) * r;
      starPositions[i * 3 + 1] = (Math.max(0.08, my) / mLen) * r;
      starPositions[i * 3 + 2] = (mz / mLen) * r;
    } else {
      const r = 145 + (i % 13) * 2.2;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = Math.max(8, r * Math.cos(phi));
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const tint = i % 5;
    if (tint === 0) {
      starColors[i * 3] = 1.0;
      starColors[i * 3 + 1] = 0.93;
      starColors[i * 3 + 2] = 0.72;
    } else if (tint === 1) {
      starColors[i * 3] = 0.75;
      starColors[i * 3 + 1] = 0.88;
      starColors[i * 3 + 2] = 1.0;
    } else {
      const b = isMilky ? 0.78 + Math.random() * 0.22 : 0.68 + Math.random() * 0.32;
      starColors[i * 3] = b;
      starColors[i * 3 + 1] = b;
      starColors[i * 3 + 2] = Math.min(1, b + 0.08);
    }
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.45,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    sizeAttenuation: false,
    depthWrite: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);
  customMatsToDispose.push(starMat);

  // Silver full moon glowing high above the white-and-blue church!
  const moonHaloCanvas = document.createElement('canvas');
  moonHaloCanvas.width = 64;
  moonHaloCanvas.height = 64;
  const mhCtx = moonHaloCanvas.getContext('2d');
  if (mhCtx) {
    const mg = mhCtx.createRadialGradient(32, 32, 6, 32, 32, 32);
    mg.addColorStop(0, 'rgba(235, 244, 255, 0.92)');
    mg.addColorStop(0.45, 'rgba(155, 198, 255, 0.26)');
    mg.addColorStop(1, 'rgba(80, 120, 200, 0)');
    mhCtx.fillStyle = mg;
    mhCtx.fillRect(0, 0, 64, 64);
  }
  const moonHaloTex = new THREE.CanvasTexture(moonHaloCanvas);
  moonHaloTex.colorSpace = THREE.SRGBColorSpace;
  texturesToDispose.push(moonHaloTex);
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(5.6, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xf4f7ff }),
  );
  moonDisc.position.set(28, 56, -112);
  scene.add(moonDisc);
  const moonHaloMat = new THREE.SpriteMaterial({
    map: moonHaloTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.position.set(28, 56, -110);
  moonHalo.scale.set(28, 28, 1);
  scene.add(moonHalo);
  customMatsToDispose.push(moonHaloMat);

  // =========================================================================
  // CLAIMABLE TREES & PERCH SPOTS (pigeons can't perch on claimed trees!)
  // =========================================================================
  const trees: TreeEntity[] = [];
  const perches: PerchSpot[] = [];

  const claimedPawCanvas = document.createElement('canvas');
  claimedPawCanvas.width = 64;
  claimedPawCanvas.height = 64;
  const cpCtx = claimedPawCanvas.getContext('2d');
  if (cpCtx) {
    cpCtx.fillStyle = '#f5c84c';
    cpCtx.beginPath();
    cpCtx.arc(32, 32, 26, 0, Math.PI * 2);
    cpCtx.fill();
    cpCtx.strokeStyle = '#ffffff';
    cpCtx.lineWidth = 5;
    cpCtx.stroke();
    cpCtx.fillStyle = '#5e3c00';
    cpCtx.font = 'bold 30px system-ui, sans-serif';
    cpCtx.textAlign = 'center';
    cpCtx.textBaseline = 'middle';
    cpCtx.fillText('✓', 32, 34);
  }
  const claimedTex = new THREE.CanvasTexture(claimedPawCanvas);
  claimedTex.colorSpace = THREE.SRGBColorSpace;
  texturesToDispose.push(claimedTex);

  const rusticoClaimCanvas = document.createElement('canvas');
  rusticoClaimCanvas.width = 64;
  rusticoClaimCanvas.height = 64;
  const rcCtx = rusticoClaimCanvas.getContext('2d');
  if (rcCtx) {
    rcCtx.fillStyle = '#18b099';
    rcCtx.beginPath();
    rcCtx.arc(32, 32, 26, 0, Math.PI * 2);
    rcCtx.fill();
    rcCtx.strokeStyle = '#ffffff';
    rcCtx.lineWidth = 5;
    rcCtx.stroke();
    rcCtx.fillStyle = '#ffffff';
    rcCtx.font = 'bold 30px system-ui, sans-serif';
    rcCtx.textAlign = 'center';
    rcCtx.textBaseline = 'middle';
    rcCtx.fillText('R', 32, 34);
  }
  const claimedTexRustico = new THREE.CanvasTexture(rusticoClaimCanvas);
  claimedTexRustico.colorSpace = THREE.SRGBColorSpace;
  texturesToDispose.push(claimedTexRustico);

  const registerClaimableTree = (x: number, z: number, branchPerchOffsets: Array<[number, number, number]>) => {
    const id = trees.length;
    const claimRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.32, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    claimRing.rotation.x = -Math.PI / 2;
    claimRing.position.set(x, 0.11, z);
    claimRing.visible = false;
    scene.add(claimRing);
    customMatsToDispose.push(claimRing.material as THREE.Material);

    const puddleMat = new THREE.MeshBasicMaterial({
      color: 0xf4d24f,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    customMatsToDispose.push(puddleMat);
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.38, 10), puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(x + 0.45, 0.12, z + 0.28);
    puddle.visible = false;
    scene.add(puddle);

    const markerSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: claimedTex, transparent: true }),
    );
    markerSprite.position.set(x, 1.85, z);
    markerSprite.scale.set(0.55, 0.55, 1);
    markerSprite.visible = false;
    scene.add(markerSprite);

    const perchIndices: number[] = [];
    for (const [ox, oy, oz] of branchPerchOffsets) {
      const pid = perches.length;
      perches.push({ id: pid, kind: 'tree', treeId: id, x: x + ox, y: oy, z: z + oz });
      perchIndices.push(pid);
    }

    trees.push({
      id,
      x,
      z,
      claimed: false,
      owner: 'none',
      claimRing,
      puddle,
      markerSprite,
      perchIndices,
    });
  };

  // =========================================================================
  // SCULPTED 3D TREE BUILDERS (MULTI-BRANCHED, LAYERED LOW-POLY FOLIAGE!)
  // =========================================================================
  const makeShadeTree = (x: number, z: number, scale = 1.0, seed = 0, claimable = false) => {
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

    if (claimable) {
      const s = Math.sin(seed * 1.1);
      const c = Math.cos(seed * 1.1);
      const rot = (lx: number, ly: number, lz: number): [number, number, number] => [
        (lx * c + lz * s) * scale,
        0.04 + ly * scale,
        (-lx * s + lz * c) * scale,
      ];
      registerClaimableTree(x, z, [rot(0.82, 2.22, 0.35), rot(-0.85, 2.15, -0.25)]);
    }
  };

  const makeJacarandaTree = (x: number, z: number, scale = 1.0, seed = 0, claimable = false) => {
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

    if (claimable) {
      const s = Math.sin(seed * 0.9);
      const c = Math.cos(seed * 0.9);
      const rot = (lx: number, ly: number, lz: number): [number, number, number] => [
        (lx * c + lz * s) * scale,
        0.04 + ly * scale,
        (-lx * s + lz * c) * scale,
      ];
      registerClaimableTree(x, z, [rot(0.92, 2.24, 0.42), rot(-0.92, 2.18, -0.35)]);
    }
  };

  const makeCypressTree = (x: number, z: number, scale = 1.0, claimable = false) => {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    g.scale.setScalar(scale);
    scene.add(g);
    mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 6), 0x5f3f26, 0, 0.7, 0, g);
    mesh(cone(1.05, 2.5, 7), 0x26542e, 0, 2.25, 0, g);
    mesh(cone(0.88, 2.4, 7), 0x31693a, 0, 3.55, 0, g).rotation.y = 0.45;
    mesh(cone(0.68, 2.2, 7), 0x3e7d47, 0, 4.75, 0, g).rotation.y = 0.9;
    mesh(cone(0.42, 1.6, 7), 0x4c9154, 0, 5.85, 0, g).rotation.y = 1.3;

    if (claimable) {
      registerClaimableTree(x, z, [[0.78 * scale, 2.2 * scale, 0.25 * scale]]);
    }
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
    if (Math.hypot(x - MIA_POS.x, z - MIA_POS.z) < pad + 1.8) return true;
    if (Math.hypot(x - NINA_POS.x, z - NINA_POS.z) < pad + 1.8) return true;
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

    // Inner ring sculpted trees (r = 12.1) — all claimable!
    for (const dt of [-0.36, 0.36]) {
      const ta = baseAngle + dt;
      const tx = Math.sin(ta) * 12.1;
      const tz = Math.cos(ta) * 12.1;
      if (isNearReserved(tx, tz, 3.6)) continue;
      if ((q === 0 && dt < 0) || (q === 2 && dt > 0)) {
        makeJacarandaTree(tx, tz, 0.92, q + dt, true);
      } else {
        makeShadeTree(tx, tz, 0.88, q + dt, true);
      }
    }

    // Lush gardens BETWEEN the circular outer walkway (r=17.6) and the square perimeter walkway (±19.7)!
    const sxSign = q === 0 || q === 1 ? 1 : -1;
    const szSign = q === 0 || q === 3 ? 1 : -1;
    const cornerBeds: Array<[number, number, number]> = [
      [sxSign * 16.4, szSign * 16.4, baseAngle],
      [sxSign * 17.6, szSign * 13.0, Math.PI / 2],
      [sxSign * 13.0, szSign * 17.6, 0],
      [sxSign * 18.2, szSign * 9.0, Math.PI / 2],
      [sxSign * 9.0, szSign * 18.2, 0],
    ];
    cornerBeds.forEach(([fx, fz, frot], idx) => {
      if (Math.abs(fx) < 4.1 || Math.abs(fz) < 4.1) return;
      if (isNearReserved(fx, fz, 2.2)) return;
      buildFlowerBed(fx, fz, frot, 2.8, q * 11 + idx);
    });
  }

  // Abundant sculpted valley & perimeter trees — ALL trees pee-able except the 3 cat trees!
  const treeSpots: Array<[number, number, 'shade' | 'cypress' | 'jacaranda', number]> = [
    [-25.5, 19, 'shade', 1.1],
    [24.4, 18.6, 'jacaranda', 0.92],
    [-28, -24, 'shade', 1.12],
    [29, -22, 'shade', 1.05],
    [-16.5, 28, 'cypress', 1.08],
    [-13.5, 29, 'cypress', 0.95],
    [15.5, 28, 'shade', 1.0],
    [19.5, 26.5, 'cypress', 1.12],
    [-27.5, 3, 'jacaranda', 1.05],
    [25.0, -9.8, 'shade', 0.98],
    [-24.5, -14, 'cypress', 1.0],
    [26, -15, 'cypress', 1.05],
    [-31, 24, 'shade', 1.1],
    [31, 23, 'shade', 1.1],
    [-23, -36, 'jacaranda', 1.06],
    [28, -36, 'shade', 1.08],
    [-14.5, 34, 'jacaranda', 0.94],
    [14.5, 32.5, 'cypress', 1.0],
    [32, -8, 'cypress', 1.08],
    [-32, -9, 'shade', 1.02],
  ];
  treeSpots.forEach(([tx, tz, kind, sc], i) => {
    // Every single non-cat tree is claimable!
    if (kind === 'cypress') makeCypressTree(tx, tz, sc, true);
    else if (kind === 'jacaranda') makeJacarandaTree(tx, tz, sc, i, true);
    else makeShadeTree(tx, tz, sc, i, true);
  });

  // Outer perimeter wild shrubs & bougainvillea hedges framing the SQUARE low wall
  for (let d = -22; d <= 22; d += 4.4) {
    if (Math.abs(d) < 4.5) continue;
    const outerPts: Array<[number, number]> = [
      [d, -23.85],
      [d, 23.85],
      [-23.85, d],
      [23.85, d],
    ];
    outerPts.forEach(([rx, rz], sideIdx) => {
      // Leave East gap clear for the Baños Públicos & craft-stall garden!
      if (sideIdx === 3 && rz > -7.0 && rz < 23.0) return;
      const b = mesh(new THREE.IcosahedronGeometry(0.68, 0), sideIdx % 2 === 0 ? 0x3b7834 : 0x4f8e40, rx, 0.42, rz);
      b.scale.set(1.15, 0.82, 1.08);
      if (Math.abs(Math.round(d)) % 2 === 0) {
        mesh(roseGeo, sideIdx % 2 === 0 ? 0xd9387a : 0xf5c84c, rx + 0.22, 0.78, rz + 0.16);
        mesh(roseGeo, sideIdx % 2 === 0 ? 0xf270a4 : 0xfbe285, rx - 0.2, 0.74, rz - 0.14);
      }
    });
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

  const makeNameTagTexture = (label: string, accentHex: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 76;
    const ctx = c.getContext('2d');
    if (ctx) {
      const x = 14;
      const y = 10;
      const w = 228;
      const h = 56;
      const r = 28;
      ctx.fillStyle = 'rgba(20, 26, 36, 0.88)';
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(46, 38, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 31px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 140, 40);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    texturesToDispose.push(tex);
    return tex;
  };

  // =========================================================================
  // 3 CATS: MIDNA (CAREY - SUR), MIA (NEGRA PELUDA - OESTE), NINA (CALICO PELUDA - ESTE)
  // =========================================================================
  const makeHeartTexture = () => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ff4d88';
      ctx.beginPath();
      ctx.moveTo(32, 54);
      ctx.bezierCurveTo(6, 38, 6, 14, 20, 14);
      ctx.bezierCurveTo(28, 14, 32, 22, 32, 22);
      ctx.bezierCurveTo(32, 22, 36, 14, 44, 14);
      ctx.bezierCurveTo(58, 14, 58, 38, 32, 54);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    texturesToDispose.push(tex);
    return tex;
  };
  const heartTexture = makeHeartTexture();

  const makeCatOnTree = (
    id: CatId,
    name: string,
    missionId: CatRig['missionId'],
    treeX: number,
    treeZ: number,
    rotY: number,
    badgeBg: string,
    badgeText: string,
    ringColor: number,
    blossomColors: [number, number],
    coat: 'carey' | 'black_fluffy' | 'calico_fluffy',
  ): CatRig => {
    const tGroup = new THREE.Group();
    tGroup.position.set(treeX, 0, treeZ);
    tGroup.rotation.y = rotY;
    scene.add(tGroup);

    const catRing = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.38, 18),
      new THREE.MeshBasicMaterial({
        color: ringColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    catRing.rotation.x = -Math.PI / 2;
    catRing.position.set(0.35, 0.12, 0.1);
    tGroup.add(catRing);
    customMatsToDispose.push(catRing.material as THREE.Material);

    mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.2, 7), 0x674b3d, -0.45, 1.6, -0.15, tGroup);
    const branch = mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.45, 6), 0x674b3d, 0.65, 1.85, 0, tGroup);
    branch.rotation.z = Math.PI / 2 - 0.06;
    const highBl = mesh(new THREE.IcosahedronGeometry(1.5, 0), blossomColors[0], -0.75, 4.3, -0.42, tGroup);
    highBl.scale.set(1.25, 0.65, 1.15);
    const highBl2 = mesh(new THREE.IcosahedronGeometry(1.1, 0), blossomColors[1], 0.05, 4.15, -0.68, tGroup);
    highBl2.scale.set(1.15, 0.58, 1.05);
    for (let p = 0; p < 5; p++) {
      mesh(box(0.2, 0.03, 0.16), blossomColors[1], -0.8 + p * 0.42, 0.11, -0.7 + (p % 2) * 1.4, tGroup);
    }

    // Compute world coordinates for the stepping crate & cat
    const crateLocalX = 1.35;
    const crateLocalZ = 0.65;
    mesh(box(1.15, 0.75, 1.15), 0xa87c4a, crateLocalX, 0.375, crateLocalZ, tGroup);
    const sc = Math.sin(rotY);
    const cc = Math.cos(rotY);
    const crateWX = treeX + crateLocalX * cc + crateLocalZ * sc;
    const crateWZ = treeZ - crateLocalX * sc + crateLocalZ * cc;
    platforms.push({
      minX: crateWX - 0.62,
      maxX: crateWX + 0.62,
      minZ: crateWZ - 0.62,
      maxZ: crateWZ + 0.62,
      topY: 0.75,
    });

    const catLocalX = 1.15;
    const catWX = treeX + catLocalX * cc;
    const catWZ = treeZ - catLocalX * sc;
    const catWY = 2.02;

    const cg = new THREE.Group();
    cg.position.set(catWX, catWY, catWZ);
    cg.rotation.y = rotY + Math.PI * 0.52;
    scene.add(cg);

    const CAT_BLK = 0x1b1817;
    const CAT_CHAR = 0x262328;
    const CAT_ORANGE = 0xd4742c;
    const CAT_GOLD = 0xe8ab3f;
    const CAT_WHITE = 0xf8f5ee;
    const CAT_CREAM = 0xebd9b8;

    if (coat === 'carey') {
      mesh(ball(0.28, 9, 7), CAT_BLK, 0, 0.16, 0, cg).scale.set(0.95, 0.78, 1.32);
      mesh(ball(0.14, 7, 6), CAT_ORANGE, 0.14, 0.24, -0.05, cg).scale.set(1, 0.75, 1.2);
      mesh(ball(0.12, 7, 6), CAT_GOLD, -0.13, 0.22, 0.12, cg).scale.set(1, 0.72, 1.1);
      mesh(ball(0.1, 6, 5), CAT_CREAM, 0.08, 0.14, -0.22, cg);
    } else if (coat === 'black_fluffy') {
      // Spiky-fluffy black cat Mia!
      mesh(new THREE.IcosahedronGeometry(0.3, 0), CAT_BLK, 0, 0.18, 0, cg).scale.set(1.06, 0.86, 1.38);
      mesh(new THREE.IcosahedronGeometry(0.24, 0), CAT_CHAR, 0, 0.22, 0.24, cg).scale.set(1.16, 0.96, 0.9);
      // Pointed spiky fur tufts around ruff, shoulders, spine & haunches
      for (const s of [-1, 1]) {
        mesh(cone(0.085, 0.24, 4), CAT_BLK, s * 0.23, 0.22, 0.2, cg).rotation.z = s * -1.15;
        mesh(cone(0.09, 0.26, 4), CAT_CHAR, s * 0.24, 0.19, -0.05, cg).rotation.z = s * -1.25;
        mesh(cone(0.08, 0.22, 4), CAT_BLK, s * 0.2, 0.16, -0.24, cg).rotation.z = s * -1.3;
      }
      for (const tz of [0.1, -0.08, -0.26]) {
        mesh(cone(0.075, 0.22, 4), CAT_CHAR, 0, 0.42, tz, cg).rotation.x = -0.35;
      }
      // Cute teal collar bell
      mesh(new THREE.TorusGeometry(0.19, 0.035, 5, 10), 0x3ec4d6, 0, 0.25, 0.27, cg).rotation.x = Math.PI / 2;
    } else {
      // Spiky-fluffy calico cat Nina!
      mesh(new THREE.IcosahedronGeometry(0.3, 0), CAT_WHITE, 0, 0.18, 0, cg).scale.set(1.08, 0.86, 1.38);
      mesh(new THREE.IcosahedronGeometry(0.24, 0), CAT_WHITE, 0, 0.22, 0.24, cg).scale.set(1.18, 0.96, 0.92);
      mesh(ball(0.15, 6, 5), CAT_ORANGE, 0.16, 0.26, -0.06, cg).scale.set(1.0, 0.8, 1.28);
      mesh(ball(0.14, 6, 5), CAT_BLK, -0.16, 0.24, 0.08, cg).scale.set(1.0, 0.8, 1.2);
      // Pointed spiky calico fur tufts around ruff, flanks & back ridge
      for (const s of [-1, 1]) {
        mesh(cone(0.085, 0.24, 4), s > 0 ? CAT_ORANGE : CAT_BLK, s * 0.23, 0.22, 0.2, cg).rotation.z = s * -1.15;
        mesh(cone(0.09, 0.26, 4), CAT_WHITE, s * 0.24, 0.19, -0.05, cg).rotation.z = s * -1.25;
        mesh(cone(0.08, 0.22, 4), s > 0 ? CAT_BLK : CAT_ORANGE, s * 0.2, 0.16, -0.24, cg).rotation.z = s * -1.3;
      }
      for (const [tz, tc] of [[0.1, CAT_WHITE], [-0.08, CAT_ORANGE], [-0.26, CAT_BLK]] as Array<[number, number]>) {
        mesh(cone(0.075, 0.22, 4), tc, 0, 0.42, tz, cg).rotation.x = -0.35;
      }
      mesh(new THREE.TorusGeometry(0.19, 0.035, 5, 10), 0xe85a4f, 0, 0.25, 0.27, cg).rotation.x = Math.PI / 2;
    }

    const cHead = new THREE.Group();
    cHead.position.set(0, 0.36, 0.36);
    cg.add(cHead);
    const headCol = coat === 'calico_fluffy' ? CAT_WHITE : CAT_BLK;
    mesh(coat === 'carey' ? ball(0.2, 9, 7) : new THREE.IcosahedronGeometry(0.21, 0), headCol, 0, 0, 0, cHead).scale.set(
      1.12,
      0.92,
      0.95,
    );
    if (coat === 'carey') {
      mesh(ball(0.1, 6, 5), CAT_ORANGE, 0.09, 0.04, 0.09, cHead);
      mesh(ball(0.06, 6, 5), CAT_GOLD, -0.11, -0.04, 0.13, cHead);
    } else if (coat === 'black_fluffy') {
      // Sharp spiky cheek tufts & forehead tuft for Mia
      for (const s of [-1, 1]) {
        mesh(cone(0.08, 0.24, 4), CAT_CHAR, s * 0.22, -0.02, 0.02, cHead).rotation.z = s * -1.25;
        mesh(cone(0.065, 0.2, 4), CAT_BLK, s * 0.18, -0.1, 0.06, cHead).rotation.z = s * -1.45;
      }
      mesh(cone(0.065, 0.18, 4), CAT_CHAR, 0, 0.21, 0.04, cHead).rotation.x = 0.28;
    } else {
      mesh(ball(0.11, 6, 5), CAT_ORANGE, 0.1, 0.08, 0.04, cHead);
      mesh(ball(0.1, 6, 5), CAT_BLK, -0.11, 0.06, 0.05, cHead);
      // Sharp spiky cheek tufts & forehead tuft for Nina
      for (const s of [-1, 1]) {
        mesh(cone(0.08, 0.24, 4), s > 0 ? CAT_ORANGE : CAT_BLK, s * 0.22, -0.02, 0.02, cHead).rotation.z = s * -1.25;
        mesh(cone(0.065, 0.2, 4), CAT_WHITE, s * 0.18, -0.1, 0.06, cHead).rotation.z = s * -1.45;
      }
      mesh(cone(0.065, 0.18, 4), CAT_ORANGE, 0, 0.21, 0.04, cHead).rotation.x = 0.28;
    }
    const eyeCol = coat === 'black_fluffy' ? 0xffd23f : coat === 'calico_fluffy' ? 0x55d66b : 0xc7e649;
    const isMia = coat === 'black_fluffy';
    for (const s of [-1, 1]) {
      const earCol =
        coat === 'carey'
          ? s > 0
            ? CAT_BLK
            : CAT_ORANGE
          : isMia
            ? CAT_BLK
            : s > 0
              ? CAT_ORANGE
              : CAT_BLK;
      const earH = coat === 'carey' ? 0.18 : 0.28;
      const ear = mesh(cone(0.085, earH, 4), earCol, s * 0.145, coat === 'carey' ? 0.21 : 0.24, -0.02, cHead);
      ear.rotation.z = s * -0.22;
      // Mia has BIG expressive eyes glancing sideways (de reojo)!
      const eyeR = isMia ? 0.064 : 0.038;
      const eyeX = s * (isMia ? 0.092 : 0.08);
      const eyeZ = isMia ? 0.172 : 0.18;
      mesh(ball(eyeR, 7, 6), eyeCol, eyeX, isMia ? 0.036 : 0.03, eyeZ, cHead);
      const pupilShiftX = isMia ? 0.028 : 0;
      mesh(
        box(isMia ? 0.022 : 0.015, isMia ? 0.072 : 0.044, 0.024),
        0x0d0d10,
        eyeX + pupilShiftX,
        isMia ? 0.036 : 0.03,
        eyeZ + (isMia ? 0.052 : 0.032),
        cHead,
      );
      if (isMia) {
        mesh(ball(0.016, 5, 4), 0xffffff, eyeX + pupilShiftX - 0.012, 0.062, eyeZ + 0.056, cHead);
      }
    }
    mesh(ball(0.026, 5, 4), 0xd47b8c, 0, -0.025, 0.21, cHead);

    for (const s of [-1, 1]) {
      const pawCol = isMia ? CAT_BLK : CAT_WHITE;
      mesh(ball(0.08, 6, 5), pawCol, s * 0.11, 0.04, 0.28, cg).scale.set(0.9, 0.65, 1.2);
    }

    const cTail = new THREE.Group();
    cTail.position.set(0, 0.18, -0.34);
    cg.add(cTail);
    const tailCol = coat === 'calico_fluffy' ? CAT_ORANGE : CAT_BLK;
    const tailRad = coat === 'carey' ? 0.045 : 0.085;
    mesh(new THREE.CylinderGeometry(tailRad, tailRad * 1.15, 0.5, 6), tailCol, 0, -0.14, -0.12, cTail).rotation.x = 0.6;
    if (coat === 'carey') {
      mesh(ball(tailRad * 1.2, 6, 5), CAT_ORANGE, 0, -0.32, -0.24, cTail);
    } else {
      // Spiky plumed tail tip for Mia & Nina
      mesh(cone(0.11, 0.28, 5), isMia ? CAT_CHAR : CAT_BLK, 0, -0.34, -0.28, cTail).rotation.x = -2.2;
    }

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeBadgeTexture(badgeBg, badgeText), transparent: true }),
    );
    sprite.position.set(catWX, catWY + 1.05, catWZ);
    sprite.scale.set(0.68, 0.68, 1);
    scene.add(sprite);

    return {
      id,
      name,
      missionId,
      group: cg,
      tail: cTail,
      markerSprite: sprite,
      x: catWX,
      y: catWY,
      z: catWZ,
    };
  };

  const cats: CatRig[] = [
    makeCatOnTree(
      'midna',
      'Midna',
      'parkour_south',
      MIDNA_TREE_POS.x,
      MIDNA_TREE_POS.z,
      0,
      '#6f3991',
      'M',
      0xb784f0,
      [0x8a6bd4, 0xa58ae6],
      'carey',
    ),
    makeCatOnTree(
      'mia',
      'Mia',
      'parkour_west',
      MIA_POS.x,
      MIA_POS.z,
      0.7,
      '#1e293b',
      'Mi',
      0x3ec4d6,
      [0x458538, 0x6eb04d],
      'black_fluffy',
    ),
    makeCatOnTree(
      'nina',
      'Nina',
      'parkour_east',
      NINA_POS.x,
      NINA_POS.z,
      -0.8,
      '#d96b2b',
      'N',
      0xffb13b,
      [0xdf6e8c, 0xf2a5bc],
      'calico_fluffy',
    ),
  ];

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

  // Enlarged WHITE & BLUE Church Main Nave (stucco texture + warm glowing night windows!)
  const churchNave = new THREE.Mesh(box(10.0, 5.6, 9.6), stuccoMat);
  churchNave.position.set(0, 5.8, -34.2);
  churchNave.castShadow = true;
  churchNave.receiveShadow = true;
  scene.add(churchNave);
  // Blue lower plinth & upper cornice band
  mesh(box(10.18, 0.72, 9.78), CH_BLUE, 0, 3.36, -34.2);
  mesh(box(10.24, 0.38, 9.84), CH_BLUE, 0, 8.38, -34.2);
  // Blue vertical pilasters & warm illuminated stained-glass windows along nave sides
  const litWinMat = new THREE.MeshBasicMaterial({ color: 0xffd782 });
  customMatsToDispose.push(litWinMat);
  for (const sx of [-4.95, 4.95]) {
    for (const sz of [-30.0, -34.2, -38.4]) {
      mesh(box(0.28, 5.6, 0.48), CH_BLUE_LIGHT, sx, 5.8, sz);
    }
    for (const sz of [-32.1, -36.3]) {
      mesh(box(0.18, 1.75, 1.15), CH_BLUE_DARK, sx + Math.sign(sx) * 0.08, 5.95, sz);
      const glowWin = new THREE.Mesh(box(0.22, 1.45, 0.8), litWinMat);
      glowWin.position.set(sx + Math.sign(sx) * 0.1, 5.95, sz);
      scene.add(glowWin);
      mesh(box(0.22, 0.22, 1.32), CH_BLUE, sx + Math.sign(sx) * 0.1, 6.86, sz);
    }
  }

  // Tiered CLIMBABLE blue-trimmed roofs
  mesh(box(10.8, 0.56, 10.4), CH_BLUE, 0, 8.6, -34.2);
  platforms.push({ minX: -5.4, maxX: 5.4, minZ: -39.4, maxZ: -29.0, topY: 8.88 });
  const upperNave = new THREE.Mesh(box(7.8, 0.96, 7.4), stuccoMat);
  upperNave.position.set(0, 9.36, -34.2);
  upperNave.castShadow = true;
  upperNave.receiveShadow = true;
  scene.add(upperNave);
  mesh(box(8.0, 0.2, 7.6), CH_BLUE, 0, 9.78, -34.2);
  platforms.push({ minX: -3.9, maxX: 3.9, minZ: -37.9, maxZ: -30.5, topY: 9.84 });
  const roofPeak = mesh(cone(5.1, 2.3, 4), CH_BLUE_DARK, 0, 10.95, -34.2);
  roofPeak.rotation.y = Math.PI / 4;
  platforms.push({ minX: -1.9, maxX: 1.9, minZ: -36.1, maxZ: -32.3, topY: 10.9 });

  // Grand Front Bell Tower (4.2w x 6.6h x 3.4d -> base y=3.0, deck y=9.6)
  const frontTower = new THREE.Mesh(box(4.2, 6.6, 3.4), stuccoMat);
  frontTower.position.set(0, 6.3, -28.4);
  frontTower.castShadow = true;
  frontTower.receiveShadow = true;
  scene.add(frontTower);
  for (const sx of [-2.05, 2.05]) {
    for (const sz of [-26.75, -30.05]) {
      mesh(box(0.32, 6.6, 0.32), CH_BLUE, sx, 6.3, sz);
    }
  }
  // Blue arched main wooden door frame + warm entrance lantern sconces
  mesh(box(2.1, 3.25, 0.2), CH_BLUE, 0, 4.62, -26.68);
  mesh(box(1.56, 2.8, 0.22), CH_BLUE_DARK, 0, 4.4, -26.65);
  for (const sx of [-1.42, 1.42]) {
    mesh(box(0.22, 0.3, 0.22), 0x222933, sx, 5.2, -26.5);
    const sc = new THREE.Mesh(ball(0.14, 7, 6), lampGlassMat);
    sc.position.set(sx, 5.2, -26.4);
    scene.add(sc);
  }
  const churchLight = new THREE.PointLight(0xffd496, 8.5, 19, 1.4);
  churchLight.position.set(0, 6.4, -24.8);
  scene.add(churchLight);

  // Soft warm spotlight illuminating Bellota at the top balcony!
  const belfryLight = new THREE.PointLight(0xffe0b2, 7.2, 14, 1.3);
  belfryLight.position.set(0, 14.3, -26.0);
  scene.add(belfryLight);

  // Tower cornice & climbable deck (topY = 9.8!)
  mesh(box(4.8, 0.4, 4.0), CH_BLUE, 0, 9.6, -28.4);
  platforms.push({ minX: -2.4, maxX: 2.4, minZ: -30.4, maxZ: -26.4, topY: 9.8 });
  // Upper octagonal belfry drum (stucco with illuminated clock face!)
  const belfryDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.0, 8), stuccoMat);
  belfryDrum.position.set(0, 11.3, -28.4);
  belfryDrum.castShadow = true;
  scene.add(belfryDrum);
  mesh(ball(0.64), CH_BLUE, 0, 11.35, -26.95).scale.z = 0.22;
  const clockGlow = new THREE.Mesh(ball(0.5), litWinMat);
  clockGlow.position.set(0, 11.35, -26.89);
  clockGlow.scale.z = 0.22;
  scene.add(clockGlow);
  // Upper belfry balcony ledge (widened for Bellota! climbable topY = 13.01!)
  mesh(new THREE.CylinderGeometry(2.25, 1.95, 0.42, 8), CH_BLUE, 0, 12.8, -28.4);
  platforms.push({ minX: -2.25, maxX: 2.25, minZ: -30.65, maxZ: -26.15, topY: 13.01 });
  // Cupola, cobalt spire & glowing white cross
  mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.5, 8), CH_WHITE, 0, 13.75, -28.4);
  mesh(cone(1.25, 2.5, 8), CH_BLUE_DARK, 0, 15.7, -28.4);
  mesh(box(0.18, 1.25, 0.18), CH_WHITE, 0, 17.35, -28.4, scene, 0x3b4860);
  mesh(box(0.76, 0.18, 0.18), CH_WHITE, 0, 17.55, -28.4, scene, 0x3b4860);

  // =========================================================================
  // BELLOTA — FLUFFY BLACK & WHITE CHIHUAHUA (Kopos's crush at the church top!)
  // =========================================================================
  const bellotaGroup = new THREE.Group();
  bellotaGroup.position.set(BELLOTA_POS.x, BELLOTA_POS.y, BELLOTA_POS.z);
  bellotaGroup.scale.setScalar(0.78);
  scene.add(bellotaGroup);

  // Cute pink velvet cushion beneath Bellota
  mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.12, 10), 0xf07aa8, 0, 0.06, 0, bellotaGroup);
  mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 10), 0xffd0e3, 0, 0.07, 0, bellotaGroup);

  // Fluffy petite black-and-white body
  const B_WHITE = 0xfaf6f0;
  const B_BLK = 0x1b191c;
  const B_PINK = 0xf0659e;
  mesh(new THREE.IcosahedronGeometry(0.26, 1), B_WHITE, 0, 0.36, 0, bellotaGroup).scale.set(0.95, 0.85, 1.28);
  mesh(ball(0.18, 7, 6), B_BLK, -0.09, 0.42, -0.06, bellotaGroup).scale.set(0.9, 0.82, 1.15);
  mesh(ball(0.14, 6, 5), B_BLK, 0.12, 0.39, -0.14, bellotaGroup);
  // Fluffy white chest ruff
  mesh(new THREE.IcosahedronGeometry(0.22, 0), B_WHITE, 0, 0.4, 0.24, bellotaGroup).scale.set(1.1, 0.92, 0.82);
  // Pink collar & tiny golden bell
  mesh(new THREE.TorusGeometry(0.16, 0.032, 5, 10), B_PINK, 0, 0.46, 0.23, bellotaGroup).rotation.x = Math.PI / 2;
  mesh(ball(0.045, 6, 5), 0xffd23f, 0, 0.38, 0.37, bellotaGroup);
  // Tiny paws
  for (const [lx, lz] of [
    [-0.14, 0.2],
    [0.14, 0.2],
    [-0.14, -0.18],
    [0.14, -0.18],
  ]) {
    mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.26, 6), B_WHITE, lx, 0.22, lz, bellotaGroup);
    mesh(ball(0.062, 5, 4), B_WHITE, lx, 0.11, lz + 0.04, bellotaGroup).scale.set(1, 0.65, 1.2);
  }
  // Cute apple-dome chihuahua head with HUGE fluffy erect bat ears!
  const bHead = new THREE.Group();
  bHead.position.set(0, 0.66, 0.3);
  bellotaGroup.add(bHead);
  mesh(new THREE.IcosahedronGeometry(0.22, 1), B_WHITE, 0, 0, 0, bHead).scale.set(1.12, 0.98, 0.98);
  // Classic black chihuahua eye-mask patches
  mesh(ball(0.125, 7, 6), B_BLK, -0.11, 0.07, 0.04, bHead);
  mesh(ball(0.115, 7, 6), B_BLK, 0.12, 0.08, -0.02, bHead);
  // Cute short snout & tiny nose
  mesh(ball(0.095, 7, 5), B_WHITE, 0, -0.06, 0.2, bHead).scale.set(1.1, 0.78, 1.0);
  mesh(ball(0.038, 6, 5), 0x161212, 0, -0.03, 0.29, bHead);
  // Expressive shiny eyes
  for (const s of [-1, 1]) {
    mesh(ball(0.048, 7, 6), 0x120e0e, s * 0.095, 0.02, 0.185, bHead);
    mesh(ball(0.015, 5, 4), 0xffffff, s * 0.08, 0.038, 0.228, bHead);
    // Big erect ears with pink inner triangle
    const ear = mesh(cone(0.11, 0.29, 4), B_BLK, s * 0.19, 0.21, -0.01, bHead);
    ear.rotation.z = s * -0.45;
    ear.rotation.x = 0.12;
    const inner = mesh(cone(0.065, 0.2, 4), 0xf0a6b8, s * 0.185, 0.19, 0.035, bHead);
    inner.rotation.z = s * -0.45;
    inner.rotation.x = 0.12;
  }
  // Cute pink bow above left ear!
  mesh(box(0.09, 0.055, 0.04), B_PINK, -0.09, 0.21, 0.08, bHead).rotation.z = 0.25;
  mesh(box(0.09, 0.055, 0.04), B_PINK, -0.02, 0.22, 0.08, bHead).rotation.z = -0.25;
  // Fluffy curled tail
  const bTail = new THREE.Group();
  bTail.position.set(0, 0.42, -0.32);
  bellotaGroup.add(bTail);
  mesh(new THREE.IcosahedronGeometry(0.12, 0), B_WHITE, 0, 0.12, -0.08, bTail).scale.set(0.9, 1.35, 0.9);
  mesh(ball(0.09, 6, 5), B_BLK, 0, 0.25, -0.02, bTail);

  const bellotaBadge = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: heartTexture, transparent: true }),
  );
  bellotaBadge.position.set(BELLOTA_POS.x, BELLOTA_POS.y + 1.35, BELLOTA_POS.z);
  bellotaBadge.scale.set(0.68, 0.68, 1);
  scene.add(bellotaBadge);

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
  // 3 EXTENDED PARKOUR COURSES + START POSTS + ROUTE PREVIEWS + STANDOUT TÓRTOLAS
  // =========================================================================
  const parkourGroup = new THREE.Group();
  scene.add(parkourGroup);
  const extraGeosToDispose: THREE.BufferGeometry[] = [];

  type StepDef = { x: number; z: number; w: number; d: number; topY: number; color: number; trim: number };
  const addParkourCourse = (steps: StepDef[], signX: number, signZ: number, signColor: number) => {
    mesh(box(0.16, 1.4, 0.16), 0x744b2a, signX, 0.7, signZ, parkourGroup);
    const arrowBoard = mesh(box(1.3, 0.36, 0.1), signColor, signX - 0.15, 1.32, signZ, parkourGroup);
    arrowBoard.rotation.y = 0.25;

    steps.forEach((step, idx) => {
      const thick = 0.28;
      // Semi-transparent glass-like deck so the plaza & map below stay clearly visible!
      const slabMat = new THREE.MeshLambertMaterial({
        color: step.color,
        transparent: true,
        opacity: idx === steps.length - 1 ? 0.68 : 0.36,
        depthWrite: false,
      });
      customMatsToDispose.push(slabMat);
      const slab = new THREE.Mesh(box(step.w, thick, step.d), slabMat);
      slab.position.set(step.x, step.topY - thick / 2, step.z);
      parkourGroup.add(slab);

      const trimMat = new THREE.MeshBasicMaterial({
        color: step.trim,
        transparent: true,
        opacity: idx === steps.length - 1 ? 0.92 : 0.72,
      });
      customMatsToDispose.push(trimMat);
      const trimMesh = new THREE.Mesh(box(step.w + 0.14, 0.08, step.d + 0.14), trimMat);
      trimMesh.position.set(step.x, step.topY - 0.04, step.z);
      parkourGroup.add(trimMesh);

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
        const stiltMat = new THREE.MeshBasicMaterial({
          color: 0xf0e8d5,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        });
        customMatsToDispose.push(stiltMat);
        for (const [ox, oz] of offs) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, stiltH, 6), stiltMat);
          st.position.set(step.x + ox, stiltH / 2, step.z + oz);
          parkourGroup.add(st);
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

    // Checkered goal arch facing the previous step!
    const prev = steps[steps.length - 2];
    const fin = steps[steps.length - 1];
    const archGroup = new THREE.Group();
    archGroup.position.set(fin.x, fin.topY, fin.z);
    archGroup.rotation.y = Math.atan2(prev.x - fin.x, prev.z - fin.z);
    parkourGroup.add(archGroup);
    for (const sx of [-1.35, 1.35]) {
      mesh(box(0.2, 1.85, 0.2), 0xf4efe2, sx, 0.92, -fin.d * 0.36, archGroup);
      mesh(ball(0.18, 7, 5), signColor, sx, 1.92, -fin.d * 0.36, archGroup, 0x664400);
    }
    mesh(box(2.9, 0.28, 0.16), signColor, 0, 1.72, -fin.d * 0.36, archGroup, 0x553300);
    for (let c = 0; c < 6; c++) {
      mesh(
        box(0.42, 0.22, 0.19),
        c % 2 === 0 ? 0xffffff : 0x1b1e24,
        -1.05 + c * 0.42,
        1.72,
        -fin.d * 0.36,
        archGroup,
      );
    }
    return steps;
  };

  // Start posts right next to each cat where the tórtola perches at race start!
  const makeStartPost = (px: number, pz: number, postColor: number) => {
    const topY = 2.25;
    mesh(new THREE.CylinderGeometry(0.12, 0.16, topY, 7), 0x6e4729, px, topY / 2, pz, parkourGroup);
    mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.14, 8), postColor, px, topY + 0.05, pz, parkourGroup);
    mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 8), 0xf8f3e8, px, topY + 0.12, pz, parkourGroup);
    return { x: px, y: topY + 0.18, z: pz };
  };

  // Course 1 — MIA (LONG 16-step grand loop: NW -> West -> Pasarela -> South -> East -> NE Finish!)
  const westStartPos = { x: -10.8, y: 0.04, z: -20.8 };
  const westStartPerch = makeStartPost(-13.4, -20.5, 0x3ec4d6);
  const westSteps = addParkourCourse(
    [
      { x: -14.8, z: -18.8, w: 2.7, d: 2.5, topY: 0.9, color: 0xc29258, trim: 0xe3b978 },
      { x: -18.6, z: -15.8, w: 2.7, d: 2.5, topY: 1.5, color: 0xb87654, trim: 0xde9e7a },
      { x: -22.2, z: -12.0, w: 2.7, d: 2.5, topY: 2.1, color: 0x5c9678, trim: 0x86c4a3 },
      { x: -25.0, z: -7.8, w: 2.7, d: 2.5, topY: 2.65, color: 0xd99b42, trim: 0xf4c56e },
      { x: -26.2, z: -3.2, w: 2.7, d: 2.6, topY: 3.15, color: 0xc76852, trim: 0xeb927d },
      { x: -25.8, z: 1.6, w: 2.7, d: 2.6, topY: 3.6, color: 0x5a8ab5, trim: 0x88b8e0 },
      { x: -24.0, z: 6.2, w: 2.7, d: 2.5, topY: 4.05, color: 0x3ec4d6, trim: 0x9beefa },
      { x: -20.8, z: 10.6, w: 2.7, d: 2.5, topY: 4.45, color: 0x2c9ad4, trim: 0x88d4f7 },
      { x: -16.8, z: 15.0, w: 2.7, d: 2.5, topY: 4.85, color: 0x3ec4d6, trim: 0x9beefa },
      { x: -12.0, z: 18.8, w: 2.7, d: 2.5, topY: 5.25, color: 0x5c9678, trim: 0x9ee0be },
      { x: -6.8, z: 22.0, w: 2.7, d: 2.5, topY: 5.65, color: 0x2c9ad4, trim: 0x88d4f7 },
      { x: -1.4, z: 23.8, w: 2.7, d: 2.5, topY: 6.0, color: 0x3ec4d6, trim: 0x9beefa },
      { x: 4.0, z: 23.2, w: 2.7, d: 2.5, topY: 6.35, color: 0x5c9678, trim: 0x9ee0be },
      { x: 9.2, z: 21.4, w: 2.7, d: 2.5, topY: 6.65, color: 0x2c9ad4, trim: 0x88d4f7 },
      { x: 14.2, z: 18.2, w: 2.7, d: 2.5, topY: 6.95, color: 0x3ec4d6, trim: 0x9beefa },
      { x: 18.8, z: 13.8, w: 3.6, d: 3.4, topY: 7.3, color: 0xf2c14e, trim: 0xfff0b2 },
    ],
    -11.1,
    -22.2,
    0x3ec4d6,
  );

  // Course 2 — NINA (CLEAR straight edge-to-edge sky climb: Far EAST -> straight across plaza -> HIGH WEST Goal!)
  const eastStartPos = { x: 20.6, y: 0.04, z: -17.2 };
  const eastStartPerch = makeStartPost(22.2, -16.8, 0xff9f43);
  const eastSteps = addParkourCourse(
    [
      { x: 20.6, z: -13.0, w: 2.8, d: 2.6, topY: 1.1, color: 0x3f8ed6, trim: 0x83bbed },
      { x: 19.0, z: -8.5, w: 2.8, d: 2.6, topY: 1.8, color: 0x2f7553, trim: 0x6fb392 },
      { x: 16.0, z: -4.5, w: 2.8, d: 2.6, topY: 2.45, color: 0xd99b42, trim: 0xf5cb76 },
      { x: 12.2, z: -1.8, w: 2.8, d: 2.6, topY: 3.1, color: 0xe07a5f, trim: 0xf7b29e },
      { x: 8.0, z: 0.2, w: 2.8, d: 2.6, topY: 3.7, color: 0x4b99b5, trim: 0x91d1e8 },
      { x: 3.8, z: 2.2, w: 2.8, d: 2.6, topY: 4.3, color: 0xd96b2b, trim: 0xf7b17e },
      { x: -0.4, z: 4.0, w: 2.8, d: 2.6, topY: 4.9, color: 0x4ea8de, trim: 0x9ed4f5 },
      { x: -4.8, z: 5.8, w: 2.8, d: 2.6, topY: 5.5, color: 0xd99b42, trim: 0xf5cb76 },
      { x: -9.2, z: 7.6, w: 2.8, d: 2.6, topY: 6.1, color: 0x2ec4b6, trim: 0x94eee5 },
      { x: -13.4, z: 9.4, w: 2.8, d: 2.6, topY: 6.7, color: 0xd96b2b, trim: 0xf7b17e },
      { x: -17.6, z: 11.2, w: 2.8, d: 2.6, topY: 7.3, color: 0x2f6aa8, trim: 0xd9ecff },
      { x: -21.8, z: 12.6, w: 2.8, d: 2.6, topY: 7.9, color: 0xd99b42, trim: 0xf5cb76 },
      { x: -25.4, z: 13.8, w: 2.8, d: 2.6, topY: 8.6, color: 0x2ec4b6, trim: 0x94eee5 },
      { x: -28.8, z: 14.8, w: 3.8, d: 3.6, topY: 9.3, color: 0xffb13b, trim: 0xfff0b2 },
    ],
    20.6,
    -15.2,
    0xff9f43,
  );

  // Course 3 — MIDNA (LONG 16-step grand loop: South -> East -> Artesanía -> North -> West Center!)
  const southStartPos = { x: 0, y: 0.13, z: 15.6 };
  const southStartPerch = makeStartPost(-2.1, 16.2, 0xb784f0);
  const southSteps = addParkourCourse(
    [
      { x: 3.4, z: 18.2, w: 2.7, d: 2.5, topY: 0.95, color: 0xc26e55, trim: 0xeba18b },
      { x: 7.8, z: 19.6, w: 2.7, d: 2.5, topY: 1.6, color: 0xd99b42, trim: 0xf7cf86 },
      { x: 12.6, z: 18.4, w: 2.7, d: 2.5, topY: 2.25, color: 0x8e6fd4, trim: 0xc5b2f0 },
      { x: 17.2, z: 16.2, w: 2.7, d: 2.5, topY: 2.9, color: 0x5c9678, trim: 0x95cfb1 },
      { x: 21.4, z: 12.8, w: 2.7, d: 2.5, topY: 3.5, color: 0xe05d6e, trim: 0xf79eab },
      { x: 24.4, z: 8.4, w: 2.7, d: 2.5, topY: 4.1, color: 0x6f3991, trim: 0xb794d4 },
      { x: 25.4, z: 3.8, w: 2.7, d: 2.5, topY: 4.65, color: 0xd97d3e, trim: 0xf7bc8e },
      { x: 24.2, z: -1.4, w: 2.7, d: 2.5, topY: 5.2, color: 0x4585c4, trim: 0x9cc4eb },
      { x: 22.8, z: -6.4, w: 2.7, d: 2.5, topY: 5.7, color: 0x8e6fd4, trim: 0xc5b2f0 },
      { x: 20.6, z: -11.4, w: 2.7, d: 2.5, topY: 6.15, color: 0xe05d6e, trim: 0xf79eab },
      { x: 17.2, z: -16.0, w: 2.7, d: 2.5, topY: 6.6, color: 0x5c9678, trim: 0x95cfb1 },
      { x: 12.6, z: -19.8, w: 2.7, d: 2.5, topY: 7.0, color: 0x8e6fd4, trim: 0xc5b2f0 },
      { x: 7.2, z: -21.8, w: 2.7, d: 2.5, topY: 7.35, color: 0x6f3991, trim: 0xb794d4 },
      { x: 1.6, z: -22.2, w: 2.7, d: 2.5, topY: 7.65, color: 0xe05d6e, trim: 0xf79eab },
      { x: -4.2, z: -20.6, w: 2.7, d: 2.5, topY: 7.9, color: 0x8e6fd4, trim: 0xc5b2f0 },
      { x: -9.8, z: -17.2, w: 3.6, d: 3.4, topY: 8.15, color: 0xf2c14e, trim: 0xfff0b2 },
    ],
    2.4,
    18.8,
    0xb784f0,
  );

  // Environment-integrated ALTERNATE routes (translucent slabs!)
  const addAltBridgeSteps = (altSteps: StepDef[]) => {
    altSteps.forEach((step) => {
      const thick = 0.24;
      const slabMat = new THREE.MeshLambertMaterial({
        color: step.color,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      customMatsToDispose.push(slabMat);
      const slab = new THREE.Mesh(box(step.w, thick, step.d), slabMat);
      slab.position.set(step.x, step.topY - thick / 2, step.z);
      parkourGroup.add(slab);

      const trimMat = new THREE.MeshBasicMaterial({
        color: step.trim,
        transparent: true,
        opacity: 0.68,
      });
      customMatsToDispose.push(trimMat);
      const trimMesh = new THREE.Mesh(box(step.w + 0.12, 0.07, step.d + 0.12), trimMat);
      trimMesh.position.set(step.x, step.topY - 0.035, step.z);
      parkourGroup.add(trimMesh);

      if (step.topY - thick > 0.18) {
        const stMat = new THREE.MeshBasicMaterial({
          color: 0xe6dcc8,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
        });
        customMatsToDispose.push(stMat);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, step.topY - thick, 6), stMat);
        st.position.set(step.x, (step.topY - thick) / 2, step.z);
        parkourGroup.add(st);
      }
      platforms.push({
        minX: step.x - step.w / 2,
        maxX: step.x + step.w / 2,
        minZ: step.z - step.d / 2,
        maxZ: step.z + step.d / 2,
        topY: step.topY,
      });
    });
  };

  // ALT ROUTE WEST (Mia): Hop straight along the low SW adobe wall and cut inside the garden!
  addAltBridgeSteps([
    { x: -13.6, z: 20.6, w: 2.2, d: 2.2, topY: 1.45, color: 0xc29258, trim: 0xf2dfb8 },
    { x: -9.8, z: 22.8, w: 2.2, d: 2.2, topY: 3.1, color: 0x3ec4d6, trim: 0x9beefa },
    { x: -5.6, z: 23.8, w: 2.2, d: 2.2, topY: 4.85, color: 0x2c9ad4, trim: 0x88d4f7 },
  ]);
  const westAltPoints: Array<[number, number, number]> = [
    [-10.8, 0.1, -20.8],
    [-22.2, 0.78, -8.0],
    [-22.4, 0.78, 8.0],
    [-13.6, 1.45, 20.6],
    [-9.8, 3.1, 22.8],
    [-5.6, 4.85, 23.8],
    [4.0, 6.35, 23.2],
    [14.2, 6.95, 18.2],
    [18.8, 7.3, 13.8],
  ];

  // ALT ROUTE EAST (Nina): Climb wide south promenade -> high West climb to sky-high goal!
  addAltBridgeSteps([
    { x: 6.4, z: -26.8, w: 2.2, d: 2.2, topY: 4.6, color: 0x2f6aa8, trim: 0xd9ecff },
    { x: -14.8, z: -2.0, w: 2.2, d: 2.2, topY: 6.8, color: 0xd96b2b, trim: 0xffd2ab },
  ]);
  const eastAltPoints: Array<[number, number, number]> = [
    [20.6, 0.1, -17.2],
    [19.0, 1.8, -8.5],
    [19.1, 0.1, 14.0],
    [0.0, 4.9, 4.0],
    [-13.4, 6.7, 9.4],
    [-21.8, 7.9, 12.6],
    [-28.8, 9.3, 14.8],
  ];
  const eastChurchAltPoints: Array<[number, number, number]> = [
    [20.6, 0.1, -17.2],
    [6.4, 4.6, -26.8],
    [-14.8, 6.8, -2.0],
    [-21.8, 7.9, 12.6],
    [-28.8, 9.3, 14.8],
  ];

  // ALT ROUTE SOUTH (Midna): Hop onto East wall -> Artesanía 2nd floor balcony -> finish arch!
  addAltBridgeSteps([
    { x: 18.2, z: -18.8, w: 2.2, d: 2.2, topY: 4.2, color: 0x8e6fd4, trim: 0xdcc8f5 },
    { x: 15.2, z: -19.8, w: 2.2, d: 2.2, topY: 6.0, color: 0x6f3991, trim: 0xd4b6f0 },
  ]);
  const southAltPoints: Array<[number, number, number]> = [
    [0.0, 0.13, 15.6],
    [14.0, 0.13, 14.0],
    [22.4, 0.78, 4.0],
    [24.4, 3.05, 0.0],
    [18.2, 4.2, -18.8],
    [15.2, 6.0, -19.8],
    [7.2, 7.35, -21.8],
    [-4.2, 7.9, -20.6],
    [-9.8, 8.15, -17.2],
  ];
  const southRightAltPoints: Array<[number, number, number]> = [
    [0.0, 0.13, 15.6],
    [7.8, 1.65, 19.6],
    [21.4, 3.7, 12.8],
    [25.4, 4.95, 3.8],
    [20.6, 6.6, -11.4],
    [12.6, 7.0, -19.8],
    [1.6, 7.65, -22.2],
    [-9.8, 8.15, -17.2],
  ];

  const makeDove = (
    id: DoveEntity['id'],
    label: string,
    accentHex: string,
    accentColor: number,
    startPos: { x: number; y: number; z: number },
    startPerch: { x: number; y: number; z: number },
    steps: StepDef[],
    altRoutes: Array<Array<[number, number, number]>>,
  ): DoveEntity => {
    const waypoints: Array<[number, number, number]> = [
      [startPerch.x, startPerch.y, startPerch.z],
      ...steps.map((s): [number, number, number] => [s.x, s.topY + 0.52, s.z]),
    ];
    const [sx, sy, sz] = waypoints[0];
    const fin = steps[steps.length - 1];
    const goalPos = { x: fin.x, y: fin.topY, z: fin.z };

    // Standout oversized luminous tórtola!
    const g = new THREE.Group();
    g.position.set(sx, sy, sz);
    g.scale.setScalar(1.52);
    scene.add(g);

    mesh(ball(0.24, 8, 6), 0xfff4df, 0, 0.14, 0, g, 0x4d3414).scale.set(0.92, 0.86, 1.42);
    mesh(ball(0.19, 7, 5), accentColor, 0, 0.1, 0.16, g, 0x33200a);
    mesh(ball(0.14, 7, 5), 0xfaf6ee, 0, 0.37, 0.24, g, 0x3d2e14);
    mesh(cone(0.055, 0.18, 4), 0xffd23f, 0, 0.5, 0.2, g, 0x805500).rotation.x = -0.35;
    const beak = mesh(cone(0.04, 0.15, 5), 0xf28b2c, 0, 0.36, 0.4, g, 0x663000);
    beak.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) mesh(ball(0.025, 5, 4), 0x171412, s * 0.085, 0.4, 0.32, g);
    const dTail = mesh(box(0.28, 0.045, 0.4), accentColor, 0, 0.18, -0.36, g, 0x302008);
    dTail.rotation.x = 0.26;
    const leftWing = mesh(box(0.46, 0.055, 0.28), 0xffe09c, -0.31, 0.23, -0.02, g, 0x664410);
    const rightWing = mesh(box(0.46, 0.055, 0.28), 0xffe09c, 0.31, 0.23, -0.02, g, 0x664410);
    mesh(box(0.46, 0.06, 0.08), accentColor, 0, 0, -0.1, leftWing);
    mesh(box(0.46, 0.06, 0.08), accentColor, 0, 0, -0.1, rightWing);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.68, 18),
      new THREE.MeshBasicMaterial({
        color: accentColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.28;
    ring.visible = false;
    g.add(ring);
    customMatsToDispose.push(ring.material as THREE.Material);

    const beaconGeo = new THREE.CylinderGeometry(0.14, 0.32, 7.5, 10, 1, true);
    extraGeosToDispose.push(beaconGeo);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    customMatsToDispose.push(beaconMat);
    const beaconBeam = new THREE.Mesh(beaconGeo, beaconMat);
    beaconBeam.position.set(0, 3.85, 0);
    beaconBeam.visible = false;
    g.add(beaconBeam);

    const badgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeBadgeTexture(accentHex, '★'), transparent: true }),
    );
    badgeSprite.position.set(0, 1.05, 0);
    badgeSprite.scale.set(0.62, 0.62, 1);
    badgeSprite.visible = false;
    g.add(badgeSprite);

    const routeGroup = new THREE.Group();
    routeGroup.visible = false;
    scene.add(routeGroup);

    const curvePts = [
      new THREE.Vector3(startPos.x, startPos.y + 0.55, startPos.z),
      ...steps.map((s) => new THREE.Vector3(s.x, s.topY + 0.35, s.z)),
    ];
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.14, 6, false);
    extraGeosToDispose.push(tubeGeo);
    const routeRibbonMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    customMatsToDispose.push(routeRibbonMat);
    const tubeMesh = new THREE.Mesh(tubeGeo, routeRibbonMat);
    routeGroup.add(tubeMesh);

    const altRouteGroup = new THREE.Group();
    altRouteGroup.visible = false;
    scene.add(altRouteGroup);
    const altMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    customMatsToDispose.push(altMat);
    for (const altPts of altRoutes) {
      if (altPts.length < 2) continue;
      const aCurve = new THREE.CatmullRomCurve3(
        altPts.map(([ax, ay, az]) => new THREE.Vector3(ax, ay + 0.32, az)),
      );
      const aTubeGeo = new THREE.TubeGeometry(aCurve, 40, 0.085, 5, false);
      extraGeosToDispose.push(aTubeGeo);
      altRouteGroup.add(new THREE.Mesh(aTubeGeo, altMat));
    }

    const cpGeo = new THREE.RingGeometry(0.75, 1.02, 20);
    extraGeosToDispose.push(cpGeo);
    const checkpointRings: THREE.Mesh[] = steps.map((s, idx) => {
      const cpMat = new THREE.MeshBasicMaterial({
        color: idx === steps.length - 1 ? 0xffd23f : accentColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      customMatsToDispose.push(cpMat);
      const rm = new THREE.Mesh(cpGeo, cpMat);
      rm.rotation.x = -Math.PI / 2;
      rm.position.set(s.x, s.topY + 0.08, s.z);
      routeGroup.add(rm);
      return rm;
    });

    const goalBeamGeo = new THREE.CylinderGeometry(0.95, 1.35, 12, 14, 1, true);
    extraGeosToDispose.push(goalBeamGeo);
    const goalBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffd23f,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    customMatsToDispose.push(goalBeamMat);
    const goalBeam = new THREE.Mesh(goalBeamGeo, goalBeamMat);
    goalBeam.position.set(goalPos.x, goalPos.y + 6.0, goalPos.z);
    routeGroup.add(goalBeam);

    return {
      id,
      label,
      accentHex,
      group: g,
      leftWing,
      rightWing,
      ring,
      beaconBeam,
      badgeSprite,
      routeGroup,
      altRouteGroup,
      routeRibbonMat,
      checkpointRings,
      goalBeam,
      startPos,
      startPerch,
      goalPos,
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
    makeDove(
      'parkour_west',
      'Tórtola de Mia (Oeste)',
      '#0ea5c6',
      0x3ec4d6,
      westStartPos,
      westStartPerch,
      westSteps,
      [westAltPoints],
    ),
    makeDove(
      'parkour_east',
      'Tórtola de Nina (Este)',
      '#d96b2b',
      0xff9f43,
      eastStartPos,
      eastStartPerch,
      eastSteps,
      [eastAltPoints, eastChurchAltPoints],
    ),
    makeDove(
      'parkour_south',
      'Tórtola de Midna (Sur)',
      '#7c3aed',
      0xb784f0,
      southStartPos,
      southStartPerch,
      southSteps,
      [southAltPoints, southRightAltPoints],
    ),
  ];

  // =========================================================================
  // REAL PISCO ELQUI LANDMARKS:
  // 1) EAST: Octagonal 2-Story Building (1F Baños Públicos / 2F Artesanía + Roof Pigeons)
  // 2) SOUTH: Descending Stone Stairs -> Street Sidewalk (Vereda Calle)
  // 3) WEST: Timber/Stone Pasarela -> Street Sidewalk (Vereda Calle)
  // 4) CHURCH: Elevated Side Walkways (West -> Street Stairs | East -> Neighbor Wall)
  // =========================================================================
  const makeSignTex = (text: string, bg: string, fg: string, border: string) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = border;
    g.lineWidth = 10;
    g.strokeRect(8, 8, c.width - 16, c.height - 16);
    g.fillStyle = fg;
    g.font = 'bold 46px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, c.width / 2, c.height / 2 + 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.max(1, maxAnisotropy);
    return tex;
  };

  // --- 1) EAST: OCTAGONAL 2-STORY ARTESANÍA & BAÑOS PÚBLICOS BUILDING (x = 29.2, z = 0) ---
  const octX = 29.2;
  const octZ = 0;
  const octGroup = new THREE.Group();
  octGroup.position.set(octX, 0, octZ);
  scene.add(octGroup);

  // Connecting stone plaza apron from East gate to the building
  const eastApron = new THREE.Mesh(box(12.2, 0.26, 12.6), stoneMat);
  eastApron.position.set(octX - 0.8, 0.0, 0);
  eastApron.receiveShadow = true;
  scene.add(eastApron);

  // Octagonal stone base plinth
  const octPlinth = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.72, 0.26, 8), stoneMat);
  octPlinth.position.set(0, 0.13, 0);
  octPlinth.rotation.y = Math.PI / 8;
  octPlinth.receiveShadow = true;
  octGroup.add(octPlinth);

  // 1st floor: Baños Públicos (white stucco + blue colonial wainscot)
  const f1Body = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.85, 2.86, 8), stuccoMat);
  f1Body.position.set(0, 1.56, 0);
  f1Body.rotation.y = Math.PI / 8;
  f1Body.castShadow = true;
  f1Body.receiveShadow = true;
  octGroup.add(f1Body);
  mesh(new THREE.CylinderGeometry(3.93, 3.93, 0.92, 8), 0x265fa8, 0, 0.62, 0, octGroup).rotation.y = Math.PI / 8;
  mesh(new THREE.CylinderGeometry(3.96, 3.96, 0.14, 8), 0xf4eee0, 0, 1.12, 0, octGroup).rotation.y = Math.PI / 8;

  // Separate Damas / Caballeros wooden doors facing the plaza (-X side)
  for (const dz of [-1.05, 1.05]) {
    mesh(box(0.16, 1.92, 0.96), 0x5c3620, -3.55, 1.18, dz, octGroup);
    mesh(box(0.2, 0.16, 1.12), 0x1c4882, -3.56, 2.18, dz, octGroup);
    const sconce = new THREE.Mesh(ball(0.11, 6, 5), lampGlassMat);
    sconce.position.set(-3.76, 2.02, dz + Math.sign(dz) * 0.62);
    octGroup.add(sconce);
  }
  const banosTex = makeSignTex('BAÑOS PÚBLICOS', '#1c4882', '#fff8e6', '#d9a73e');
  const banosMat = new THREE.MeshBasicMaterial({ map: banosTex });
  customMatsToDispose.push(banosMat);
  const banosSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.62), banosMat);
  banosSign.position.set(-3.72, 2.62, 0);
  banosSign.rotation.y = -Math.PI / 2;
  octGroup.add(banosSign);

  // 2nd floor wrap-around octagonal wooden balcony deck (topY = 3.05, climbable!)
  const f2Deck = new THREE.Mesh(new THREE.CylinderGeometry(4.85, 4.72, 0.24, 8), woodMat);
  f2Deck.position.set(0, 2.93, 0);
  f2Deck.rotation.y = Math.PI / 8;
  f2Deck.castShadow = true;
  f2Deck.receiveShadow = true;
  octGroup.add(f2Deck);
  platforms.push({ minX: octX - 4.45, maxX: octX + 4.45, minZ: octZ - 4.45, maxZ: octZ + 4.45, topY: 3.05 });

  // Balcony wooden railings & corner posts (leaving south stair gap open)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx = Math.sin(a) * 4.55;
    const rz = Math.cos(a) * 4.55;
    mesh(box(0.18, 0.92, 0.18), 0x6b4226, rx, 3.51, rz, octGroup);
    if (i !== 0) {
      const aNext = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const mx = (rx + Math.sin(aNext) * 4.55) / 2;
      const mz = (rz + Math.cos(aNext) * 4.55) / 2;
      const rail = mesh(box(3.45, 0.11, 0.11), 0x7c4f2d, mx, 3.88, mz, octGroup);
      rail.rotation.y = Math.atan2(Math.sin(aNext) * 4.55 - rx, Math.cos(aNext) * 4.55 - rz) + Math.PI / 2;
      const midRail = mesh(box(3.45, 0.08, 0.08), 0x5c3620, mx, 3.45, mz, octGroup);
      midRail.rotation.y = rail.rotation.y;
    }
    // Warm balcony lantern on alternating posts
    if (i % 2 === 0) {
      const bulb = new THREE.Mesh(ball(0.12, 6, 5), lampGlassMat);
      bulb.position.set(rx, 4.06, rz);
      octGroup.add(bulb);
    }
  }

  // Climbable exterior wooden staircase wrapping up South-West edge to 2nd floor!
  for (let i = 0; i < 10; i++) {
    const sy = 0.3 * (i + 1);
    const sx = octX - 4.2 + i * 0.48;
    const sz = octZ + 5.15;
    mesh(box(0.56, 0.18, 1.48), 0x8b5a34, sx, sy - 0.09, sz);
    mesh(box(0.12, sy, 0.12), 0x5c3a21, sx, sy / 2, sz + 0.62);
    platforms.push({ minX: sx - 0.3, maxX: sx + 0.3, minZ: sz - 0.78, maxZ: sz + 0.78, topY: sy });
  }
  platforms.push({ minX: octX - 0.3, maxX: octX + 1.8, minZ: octZ + 3.9, maxZ: octZ + 5.9, topY: 3.05 });

  // 2nd floor: Artesanía Shop (warm wood-framed adobe + glowing windows + colorful woven awnings!)
  const f2Body = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 2.72, 8), stuccoMat);
  f2Body.position.set(0, 4.41, 0);
  f2Body.rotation.y = Math.PI / 8;
  f2Body.castShadow = true;
  f2Body.receiveShadow = true;
  octGroup.add(f2Body);
  mesh(new THREE.CylinderGeometry(3.52, 3.52, 0.28, 8), 0x7c4324, 0, 5.7, 0, octGroup).rotation.y = Math.PI / 8;

  const awningCols = [0xd94e3b, 0x2a9d8f, 0xe9a32c, 0x9b4d96, 0xd94e3b, 0x2a9d8f, 0xe9a32c, 0x9b4d96];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const wx = Math.sin(a) * 3.24;
    const wz = Math.cos(a) * 3.24;
    const win = new THREE.Mesh(box(1.12, 1.08, 0.14), litWinMat);
    win.position.set(wx, 4.42, wz);
    win.rotation.y = a;
    octGroup.add(win);
    const frame = mesh(box(1.26, 0.14, 0.22), 0x5c3620, wx, 5.02, wz, octGroup);
    frame.rotation.y = a;
    // Colorful artisan awning projecting over each window
    const awn = mesh(box(1.58, 0.1, 0.88), awningCols[i], Math.sin(a) * 3.68, 5.18, Math.cos(a) * 3.68, octGroup);
    awn.rotation.y = a;
    awn.rotation.x = 0.28;
    // Tiny ceramic crafts displayed on balcony sill
    if (i % 2 === 1) {
      mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.34, 7), awningCols[(i + 2) % 8], Math.sin(a) * 3.9, 3.22, Math.cos(a) * 3.9, octGroup);
    }
  }

  const artTex = makeSignTex('ARTESANÍA', '#b85028', '#fff8e6', '#ffd23f');
  const artMat = new THREE.MeshBasicMaterial({ map: artTex });
  customMatsToDispose.push(artMat);
  const artSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.68), artMat);
  artSign.position.set(-3.55, 5.72, 0);
  artSign.rotation.y = -Math.PI / 2;
  octGroup.add(artSign);

  // Warm light illuminating the Artesanía & Baños plaza front
  const octLight = new THREE.PointLight(0xffcf88, 3.2, 18, 1.45);
  octLight.position.set(octX - 5.2, 5.2, octZ);
  scene.add(octLight);

  // Octagonal terracotta tiled roof (where decorative pigeons live!)
  const octRoofEave = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.95, 0.36, 8), tileMat);
  octRoofEave.position.set(0, 5.95, 0);
  octRoofEave.rotation.y = Math.PI / 8;
  octRoofEave.castShadow = true;
  octGroup.add(octRoofEave);
  const octRoofCone = new THREE.Mesh(new THREE.ConeGeometry(4.45, 2.35, 8), tileMat);
  octRoofCone.position.set(0, 7.26, 0);
  octRoofCone.rotation.y = Math.PI / 8;
  octRoofCone.castShadow = true;
  octGroup.add(octRoofCone);
  mesh(ball(0.24, 7, 5), 0xd9a73e, 0, 8.56, 0, octGroup);
  platforms.push({ minX: octX - 3.9, maxX: octX + 3.9, minZ: octZ - 3.9, maxZ: octZ + 3.9, topY: 6.13 });

  // --- 1B) CASETAS DE ARTESANÍA SOUTH OF BAÑOS PÚBLICOS (East right edge + narrow walkway + separating garden) ---
  // Narrow stone walkway (pequeño pasillo) running South from the Baños apron
  const craftWalk = new THREE.Mesh(box(3.2, 0.14, 17.6), tileMat);
  craftWalk.position.set(27.6, 0.04, 14.2);
  craftWalk.receiveShadow = true;
  scene.add(craftWalk);
  for (const sx of [26.0, 29.2]) {
    mesh(box(0.2, 0.16, 17.6), 0xe6dcc8, sx, 0.05, 14.2);
  }
  // SE corner connector walkway linking the craft-stalls walkway straight into the square outer walkway (z = 21.0)!
  const seCornerLink = new THREE.Mesh(box(7.8, 0.14, 2.7), tileMat);
  seCornerLink.position.set(24.9, 0.048, 21.0);
  seCornerLink.receiveShadow = true;
  scene.add(seCornerLink);
  mesh(box(7.8, 0.16, 0.2), 0xe6dcc8, 24.9, 0.055, 19.65);
  mesh(box(7.8, 0.16, 0.2), 0xe6dcc8, 24.9, 0.055, 22.35);

  // Lush garden strip BETWEEN the plaza outer wall (x = 22.6) and the craft-stall walkway (x = 26.0)
  const craftSepLawn = new THREE.Mesh(box(3.4, 0.08, 13.4), grassMat);
  craftSepLawn.position.set(24.3, 0.02, 13.0);
  craftSepLawn.receiveShadow = true;
  scene.add(craftSepLawn);
  for (const gz of [8.0, 11.2, 14.4, 17.6]) {
    buildFlowerBed(24.3, gz, Math.PI / 2, 2.4, Math.round(gz * 3));
  }
  // 4 colonial Artisan Craft Stalls (casetas) aligned along x = 30.8 facing West (-X)
  const stallAwningCols = [0xd94e3b, 0x2a9d8f, 0xe9a32c, 0x9b4d96];
  [8.4, 12.0, 15.6, 19.2].forEach((sz, idx) => {
    const sg = new THREE.Group();
    sg.position.set(30.8, 0.04, sz);
    scene.add(sg);
    // White stucco back & side walls
    const back = new THREE.Mesh(box(0.26, 2.65, 3.1), stuccoMat);
    back.position.set(1.22, 1.325, 0);
    back.castShadow = true;
    back.receiveShadow = true;
    sg.add(back);
    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(box(2.5, 2.65, 0.2), stuccoMat);
      sw.position.set(0.08, 1.325, side * 1.45);
      sw.castShadow = true;
      sg.add(sw);
    }
    // Timber front counter facing West
    mesh(box(0.65, 0.92, 2.75), 0x8d5b34, -1.02, 0.46, 0, sg);
    mesh(box(0.76, 0.08, 2.86), 0x6b4226, -1.02, 0.95, 0, sg);
    // Crafts on counter (ceramic pots & woven cloth)
    mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.34, 7), stallAwningCols[(idx + 1) % 4], -1.0, 1.15, -0.7, sg);
    mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.28, 7), stallAwningCols[(idx + 2) % 4], -1.0, 1.12, 0.0, sg);
    mesh(box(0.45, 0.08, 0.72), stallAwningCols[idx], -1.0, 1.03, 0.75, sg);
    // Sloped colorful woven awning roof (standable!)
    const roof = mesh(box(3.35, 0.16, 3.32), stallAwningCols[idx], -0.1, 2.76, 0, sg);
    roof.rotation.z = 0.12;
    roof.castShadow = true;
    // Warm hanging lantern inside each stall
    const bulb = new THREE.Mesh(ball(0.11, 6, 5), lampGlassMat);
    bulb.position.set(-0.6, 2.38, 0);
    sg.add(bulb);
    platforms.push({ minX: 29.1, maxX: 32.5, minZ: sz - 1.65, maxZ: sz + 1.65, topY: 2.88 });
  });
  const casetasSignTex = makeSignTex('CASETAS DE ARTESANÍA', '#2a7568', '#fff8e6', '#ffd23f');
  const casetasMat = new THREE.MeshBasicMaterial({ map: casetasSignTex });
  customMatsToDispose.push(casetasMat);
  const casetasSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.62), casetasMat);
  casetasSign.position.set(29.3, 3.3, 13.8);
  casetasSign.rotation.y = -Math.PI / 2;
  scene.add(casetasSign);
  const craftLight = new THREE.PointLight(0xffcf88, 2.4, 16, 1.5);
  craftLight.position.set(27.8, 3.8, 13.8);
  scene.add(craftLight);

  // --- 2) SOUTH: STAIRS DOWN TO STREET SIDEWALK (VEREDA CALLE) ---
  // Landing apron after the South gate
  const southLanding = new THREE.Mesh(box(10.8, 0.26, 2.2), stoneMat);
  southLanding.position.set(0, 0.0, 24.4);
  southLanding.receiveShadow = true;
  scene.add(southLanding);
  // 6 broad descending stone steps (z: 25.5 -> 29.1, y: 0.13 -> -1.07)
  for (let i = 0; i < 6; i++) {
    const stepTop = 0.13 - (i + 1) * 0.2;
    mesh(box(7.8, 1.35 + stepTop, 0.6), i % 2 ? 0xd9cfc0 : 0xc2b7a5, 0, (stepTop - 1.35) / 2, 25.8 + i * 0.6);
  }
  // Flanking stone balustrades on the descending South stairs
  for (const sx of [-4.2, 4.2]) {
    mesh(box(0.55, 1.6, 3.9), 0xb8ad9c, sx, -0.05, 27.3);
    mesh(box(0.7, 0.18, 4.05), 0x265fa8, sx, 0.8, 27.3);
  }
  // Wide tiled street sidewalk (vereda) & street (calle) along the South end!
  const southVereda = new THREE.Mesh(box(82, 0.3, 4.4), stoneMat);
  southVereda.position.set(0, -1.22, 31.3);
  southVereda.receiveShadow = true;
  scene.add(southVereda);
  // Curb edge
  mesh(box(82, 0.34, 0.26), 0xa8a298, 0, -1.2, 33.48);
  // Asphalt street surface (calle)
  const southStreet = mesh(box(86, 0.16, 8.2), 0x262a33, 0, -1.32, 37.6);
  southStreet.receiveShadow = true;
  for (let dx = -36; dx <= 36; dx += 6.5) {
    mesh(box(3.0, 0.04, 0.22), 0xe6c86a, dx, -1.22, 37.6);
  }
  // Sidewalk bollards & streetlights marking the South zone end
  for (let bx = -14; bx <= 14; bx += 4.6) {
    mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.72, 7), 0x2c3442, bx, -0.71, 33.15);
    mesh(ball(0.11, 6, 5), 0xd9a73e, bx, -0.32, 33.15);
  }
  makeStreetLamp(-8.2, 29.8, -1.07, 1.0, true);
  makeStreetLamp(8.2, 29.8, -1.07, 1.0, true);

  // --- 3) WEST: TIMBER/STONE PASARELA -> STREET SIDEWALK (VEREDA DE LA CALLE) ---
  // Pasarela walkway extending from West gate (x=-23.5) to West sidewalk (x=-32.2)
  const westPasarela = new THREE.Mesh(box(9.2, 0.28, 4.8), woodMat);
  westPasarela.position.set(-27.8, -0.01, 0);
  westPasarela.castShadow = true;
  westPasarela.receiveShadow = true;
  scene.add(westPasarela);
  // Pasarela side railings & warm lanterns
  for (const rz of [-2.38, 2.38]) {
    mesh(box(9.0, 0.12, 0.14), 0x6b4226, -27.8, 0.92, rz);
    mesh(box(9.0, 0.08, 0.1), 0x4b2f1c, -27.8, 0.48, rz);
    for (let px = -31.8; px <= -23.8; px += 2.66) {
      mesh(box(0.18, 0.98, 0.18), 0x5c3620, px, 0.52, rz);
    }
  }
  makeStreetLamp(-31.2, -2.55, 0.08, 0.95, true);
  makeStreetLamp(-31.2, 2.55, 0.08, 0.95, false);

  // West street sidewalk (vereda) & cobblestone/asphalt street (calle)
  const westVereda = new THREE.Mesh(box(4.2, 0.22, 76), stoneMat);
  westVereda.position.set(-34.2, -0.03, -4);
  westVereda.receiveShadow = true;
  scene.add(westVereda);
  mesh(box(0.28, 0.28, 76), 0xa8a298, -36.32, -0.02, -4);
  const westStreet = mesh(box(7.8, 0.16, 80), 0x262a33, -40.2, -0.14, -4);
  westStreet.receiveShadow = true;
  for (let dz = -36; dz <= 28; dz += 6.5) {
    mesh(box(0.22, 0.04, 3.0), 0xe6c86a, -40.2, -0.04, dz);
  }
  for (let bz = -24; bz <= 24; bz += 6.0) {
    if (Math.abs(bz) < 2.8 || (bz > -30 && bz < -25.2)) continue;
    mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.72, 7), 0x2c3442, -35.95, 0.44, bz);
    mesh(ball(0.11, 6, 5), 0xd9a73e, -35.95, 0.83, bz);
  }

  // --- 4) CHURCH ELEVATED SIDE WALKWAYS (y = 3.0) ---
  // LEFT (West): Church terrace (-9.2) straight out to West street sidewalk (-32.2) + stairs down!
  const chWestWalk = new THREE.Mesh(box(23.0, 3.0, 4.4), stoneMat);
  chWestWalk.position.set(-20.7, 1.5, -27.8);
  chWestWalk.castShadow = true;
  chWestWalk.receiveShadow = true;
  scene.add(chWestWalk);
  // White & blue colonial balustrades flanking West elevated church walkway
  for (const rz of [-25.72, -29.88]) {
    mesh(box(22.8, 0.62, 0.22), CH_WHITE, -20.7, 3.31, rz);
    mesh(box(22.9, 0.12, 0.3), CH_BLUE, -20.7, 3.65, rz);
  }
  makeStreetLamp(-16.0, -25.9, 3.0, 0.92, false);
  makeStreetLamp(-26.0, -25.9, 3.0, 0.92, true);
  // Descending stone stairs connecting the West church walkway down to the West street sidewalk!
  for (let i = 0; i < 10; i++) {
    const sy = 3.0 - (i + 1) * 0.292;
    const sx = -32.4 - i * 0.4;
    mesh(box(0.42, Math.max(0.12, sy), 3.6), i % 2 ? 0xe5ddce : 0xcfc4b2, sx, sy / 2, -27.8);
  }
  for (const sz of [-25.85, -29.75]) {
    mesh(box(4.2, 0.9, 0.26), CH_WHITE, -34.2, 1.9, sz);
    mesh(box(4.25, 0.12, 0.32), CH_BLUE, -34.2, 2.4, sz);
  }

  // RIGHT (East): Church terrace (9.2) to Neighboring Property Boundary Wall (x = 20.5)
  const chEastWalk = new THREE.Mesh(box(11.3, 3.0, 4.4), stoneMat);
  chEastWalk.position.set(14.85, 1.5, -27.8);
  chEastWalk.castShadow = true;
  chEastWalk.receiveShadow = true;
  scene.add(chEastWalk);
  for (const rz of [-25.72, -29.88]) {
    mesh(box(11.2, 0.62, 0.22), CH_WHITE, 14.85, 3.31, rz);
    mesh(box(11.3, 0.12, 0.3), CH_BLUE, 14.85, 3.65, rz);
  }
  makeStreetLamp(15.2, -25.9, 3.0, 0.92, true);
  // Neighboring property boundary wall (Muro vecino — playable limit on East church side!)
  const neighborWall = new THREE.Mesh(box(0.95, 5.8, 12.6), stuccoMat);
  neighborWall.position.set(20.9, 2.9, -29.8);
  neighborWall.castShadow = true;
  neighborWall.receiveShadow = true;
  scene.add(neighborWall);
  mesh(box(1.18, 0.26, 12.9), 0xb86d4c, 20.9, 5.88, -29.8);
  // Bougainvillea draping over the neighbor boundary wall
  for (let vi = 0; vi < 6; vi++) {
    const vz = -25.4 - vi * 1.7;
    mesh(new THREE.IcosahedronGeometry(0.45, 0), 0x356e32, 20.32, 5.2 - (vi % 2) * 0.4, vz);
    mesh(new THREE.IcosahedronGeometry(0.28, 0), vi % 2 ? 0xd9387a : 0xec6194, 20.18, 5.0 - (vi % 2) * 0.5, vz + 0.2);
  }

  // =========================================================================
  // ADOBE HOUSES (LIT NIGHT WINDOWS), DISTILLERY & ANDES SILHOUETTES
  // =========================================================================
  function casa(x: number, z: number, w: number, d: number, c: number) {
    const faceSign = -Math.sign(x);
    mesh(box(w, 2.75, d), c, x, 1.375, z);
    // Stone plinth & timber roof beams
    mesh(box(w + 0.18, 0.36, d + 0.18), 0x6f685e, x, 0.18, z);
    mesh(box(w + 0.72, 0.34, d + 0.72), 0x7c3f2a, x, 2.9, z);
    mesh(box(w + 0.36, 0.24, d + 0.36), 0x633120, x, 3.16, z);
    // Recessed wooden door + warm porch sconce
    mesh(box(0.12, 1.65, 0.96), 0x4b2b18, x + faceSign * (w / 2 + 0.04), 0.82, z);
    const doorLamp = new THREE.Mesh(ball(0.12, 6, 5), lampGlassMat);
    doorLamp.position.set(x + faceSign * (w / 2 + 0.16), 1.88, z);
    scene.add(doorLamp);
    // Warm glowing night windows!
    for (const wzOff of [-d * 0.28, d * 0.28]) {
      mesh(box(0.1, 0.86, 0.82), 0x3b2618, x + faceSign * (w / 2 + 0.04), 1.55, z + wzOff);
      const win = new THREE.Mesh(box(0.12, 0.66, 0.62), litWinMat);
      win.position.set(x + faceSign * (w / 2 + 0.06), 1.55, z + wzOff);
      scene.add(win);
    }
  }
  casa(-46.8, -8, 4.8, 5.8, 0xd9a37a);
  casa(-46.5, 14, 4.8, 5.8, 0x9fb8c4);
  casa(41.5, -11, 4.8, 5.8, 0xe8d3a8);
  casa(41.5, 12, 6.8, 9.8, 0xb5563c);

  // Layered moonlit Andes mountain silhouette ring around Valle del Elqui
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2;
    const h = 19 + ((i * 7) % 18);
    mesh(cone(17, h, 6), i % 2 ? 0x2d3652 : 0x252d45, Math.cos(a) * 76, h / 2 - 1.5, Math.sin(a) * 76);
  }
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) / 20) * Math.PI * 2;
    const h = 34 + ((i * 11) % 20);
    mesh(cone(26, h, 5), 0x1b233a, Math.cos(a) * 98, h / 2 - 2, Math.sin(a) * 98);
  }

  // Building ledge perches for the 20 free-flying pigeons!
  const buildingPerches: Array<[number, number, number]> = [
    // Widened plaza gate pillars
    [-3.45, 2.02, 22.5],
    [3.45, 2.02, 22.5],
    [22.5, 2.02, -3.45],
    [-22.5, 2.02, 3.45],
    // Fountain rim
    [1.92, 0.84, 0],
    [-1.92, 0.84, 0],
    // Church terrace wall ledges
    [-6.2, 3.82, STAIR_END_Z - 0.1],
    [6.2, 3.82, STAIR_END_Z - 0.1],
    [-4.05, 5.12, STAIR_END_Z - 0.92],
    [4.05, 5.12, STAIR_END_Z - 0.92],
    // Church roof & tower ledges
    [-4.9, 8.98, -32.2],
    [4.9, 8.98, -32.2],
    [-2.1, 9.88, -26.8],
    [2.1, 9.88, -26.8],
    // Octagonal Artesanía building roof eaves
    [octX - 3.6, 6.24, octZ - 1.5],
    [octX + 3.6, 6.24, octZ + 1.5],
    [octX, 6.24, octZ - 3.9],
    [octX, 6.24, octZ + 3.9],
    // Adobe house eaves
    [-44.4, 3.12, -8.0],
    [-44.1, 3.12, 14.0],
    [39.1, 3.12, -11.0],
    [38.1, 3.12, 12.0],
  ];
  for (const [px, py, pz] of buildingPerches) {
    perches.push({ id: perches.length, kind: 'building', treeId: null, x: px, y: py, z: pz });
  }

  // =========================================================================
  // 20 FREE-FLYING PIGEONS (PALOMAS — avoid claimed trees!)
  // =========================================================================
  const pigeons: PigeonEntity[] = [];
  const pBodyGeo = ball(0.19, 7, 5);
  const pNeckGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.13, 6);
  const pHeadGeo = ball(0.1, 6, 5);
  const pBeakGeo = cone(0.028, 0.1, 4);
  const pTailGeo = box(0.18, 0.03, 0.24);
  const pWingGeo = box(0.28, 0.04, 0.19);
  const pBarGeo = box(0.18, 0.045, 0.04);
  const pEyeGeo = ball(0.018, 4, 4);

  // Decorative resident pigeons living on the Octagonal Artesanía roof!
  const roofPigeons: Array<{ group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh; phase: number }> = [];
  for (let ri = 0; ri < 8; ri++) {
    const a = (ri / 8) * Math.PI * 2 + 0.18;
    const rad = ri % 2 === 0 ? 3.1 : 1.9;
    const py = ri % 2 === 0 ? 6.56 : 7.36;
    const g = new THREE.Group();
    g.position.set(octX + Math.sin(a) * rad, py, octZ + Math.cos(a) * rad);
    g.rotation.y = a + Math.PI;
    scene.add(g);
    mesh(pBodyGeo, ri % 3 === 0 ? 0xa3b3c4 : 0x8ea0b2, 0, 0.13, 0, g).scale.set(0.86, 0.78, 1.32);
    mesh(pNeckGeo, 0x4f948e, 0, 0.22, 0.16, g);
    mesh(pHeadGeo, 0x6f8091, 0, 0.31, 0.2, g);
    mesh(pBeakGeo, 0x3b3532, 0, 0.3, 0.32, g).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) mesh(pEyeGeo, 0x151210, s * 0.06, 0.33, 0.26, g);
    mesh(pTailGeo, 0x526270, 0, 0.14, -0.26, g).rotation.x = 0.22;
    const lw = mesh(pWingGeo, 0x738494, -0.2, 0.18, -0.02, g);
    const rw = mesh(pWingGeo, 0x738494, 0.2, 0.18, -0.02, g);
    roofPigeons.push({ group: g, leftWing: lw, rightWing: rw, phase: ri * 0.9 });
  }

  const PIGEON_COUNT = 20;
  for (let i = 0; i < PIGEON_COUNT; i++) {
    const startPerch = perches[(i * 3) % perches.length];
    const g = new THREE.Group();
    g.position.set(startPerch.x, startPerch.y, startPerch.z);
    scene.add(g);

    mesh(pBodyGeo, 0x8ea0b2, 0, 0.13, 0, g).scale.set(0.86, 0.78, 1.32);
    mesh(pNeckGeo, 0x4f948e, 0, 0.22, 0.16, g);
    mesh(pHeadGeo, 0x6f8091, 0, 0.31, 0.2, g);
    mesh(pBeakGeo, 0x3b3532, 0, 0.3, 0.32, g).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) mesh(pEyeGeo, 0x151210, s * 0.06, 0.33, 0.26, g);
    mesh(pTailGeo, 0x526270, 0, 0.14, -0.26, g).rotation.x = 0.22;
    const lw = mesh(pWingGeo, 0x738494, -0.2, 0.18, -0.02, g);
    const rw = mesh(pWingGeo, 0x738494, 0.2, 0.18, -0.02, g);
    mesh(pBarGeo, 0xf2f4f7, 0, 0.015, -0.03, lw);
    mesh(pBarGeo, 0xf2f4f7, 0, 0.015, -0.03, rw);

    pigeons.push({
      id: i,
      group: g,
      leftWing: lw,
      rightWing: rw,
      perchId: startPerch.id,
      x: startPerch.x,
      y: startPerch.y,
      z: startPerch.z,
      startX: startPerch.x,
      startY: startPerch.y,
      startZ: startPerch.z,
      targetX: startPerch.x,
      targetY: startPerch.y,
      targetZ: startPerch.z,
      flying: false,
      flyT: 0,
      restTimer: 2.0 + (i % 5) * 0.9,
      caught: false,
    });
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
  // 20 VARIABLE-SIZED TRASH CANS (4 inner + 8 mid r=14.0 + 8 widest walkway r=19.4!)
  // =========================================================================
  const canDefs: Array<{ x: number; z: number; zone: TrashZone; size: TrashSize }> = [
    { x: -5.4, z: 4.9, zone: 'inner', size: 'small' },
    { x: 5.4, z: 4.9, zone: 'inner', size: 'medium' },
    { x: -5.4, z: -4.9, zone: 'inner', size: 'large' },
    { x: 5.4, z: -4.9, zone: 'inner', size: 'medium' },
  ];
  const outerSizes: TrashSize[] = ['large', 'small', 'medium', 'large', 'small', 'large', 'medium', 'small'];
  // 8 trash cans around the CIRCULAR outer walkway (r = 15.9)
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    canDefs.push({
      x: Math.sin(a) * 15.9,
      z: Math.cos(a) * 15.9,
      zone: 'outer',
      size: outerSizes[i],
    });
  }
  const outerSizes2: TrashSize[] = ['medium', 'large', 'small', 'medium', 'large', 'small', 'medium', 'large'];
  // 8 trash cans along the SQUARE perimeter walkway (±21.0)
  const outerSqPts: Array<[number, number]> = [
    [-11.0, -21.0],
    [11.0, -21.0],
    [-11.0, 21.0],
    [11.0, 21.0],
    [-21.0, -11.0],
    [-21.0, 11.0],
    [21.0, -11.0],
    [21.0, 11.0],
  ];
  for (let i = 0; i < 8; i++) {
    canDefs.push({
      x: outerSqPts[i][0],
      z: outerSqPts[i][1],
      zone: 'outer',
      size: outerSizes2[i],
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

    const chRingGeo = new THREE.RingGeometry(0.95 * cfg.scale, 1.24 * cfg.scale, 18);
    extraGeosToDispose.push(chRingGeo);
    const chRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    customMatsToDispose.push(chRingMat);
    const challengeRing = new THREE.Mesh(chRingGeo, chRingMat);
    challengeRing.rotation.x = -Math.PI / 2;
    challengeRing.position.y = 0.045;
    challengeRing.visible = false;
    group.add(challengeRing);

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
      challengeRing,
      challengeOwner: 'none',
      tipAngle: 0,
      knocked: false,
      restoreProgress: 0,
      cooldown: 0,
    };
  });

  // =========================================================================
  // 2 GROUND-BLANKET ARTISANS (AMBIENT, SHUFFLEABLE CRAFTS ON THE WALKWAYS!)
  // =========================================================================
  const makeBlanketTex = (baseHex: string, s1: string, s2: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 192;
    const g = c.getContext('2d')!;
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 192);
    for (let y = 16; y < 192; y += 32) {
      g.fillStyle = y % 64 === 16 ? s1 : s2;
      g.fillRect(0, y, 256, 12);
      g.fillStyle = '#fff3d6';
      for (let x = 10; x < 256; x += 28) {
        g.fillRect(x, y + 3, 12, 6);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.max(1, maxAnisotropy);
    texturesToDispose.push(tex);
    return tex;
  };

  const artisanDefs = [
    {
      name: 'Doña Rosa',
      x: -11.2,
      z: 11.2,
      rotY: Math.PI * 0.25,
      blanketColors: ['#a62c2b', '#e6a532', '#26615c'] as [string, string, string],
      ponchoCol: 0x9b3b6e,
      hatCol: 0x5c3c24,
    },
    {
      name: 'Don Mateo',
      x: 7.4,
      z: 21.0,
      rotY: Math.PI,
      blanketColors: ['#1e5673', '#d97236', '#e8c44d'] as [string, string, string],
      ponchoCol: 0x2f6d5a,
      hatCol: 0xd9c29c,
    },
  ];

  const artisans: ArtisanEntity[] = artisanDefs.map((cfg, idx) => {
    const ag = new THREE.Group();
    ag.position.set(cfg.x, 0.08, cfg.z);
    ag.rotation.y = cfg.rotY;
    scene.add(ag);

    // Woven Andean blanket laid flat across the walkway
    const bTex = makeBlanketTex(...cfg.blanketColors);
    const bMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.92, metalness: 0.02 });
    customMatsToDispose.push(bMat);
    const blanket = new THREE.Mesh(box(2.35, 0.04, 1.55), bMat);
    blanket.position.set(0, 0.02, 0.1);
    blanket.receiveShadow = true;
    ag.add(blanket);

    // Seated artisan behind the blanket facing forward (+Z)
    const pGroup = new THREE.Group();
    pGroup.position.set(0, 0.04, -0.78);
    ag.add(pGroup);
    // Folded legs on small cushion
    mesh(box(0.56, 0.18, 0.42), 0x3b4859, 0, 0.11, 0.08, pGroup);
    // Poncho torso
    mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.68, 7), cfg.ponchoCol, 0, 0.52, 0, pGroup);
    mesh(box(0.58, 0.12, 0.32), 0xf2dfb8, 0, 0.44, 0.12, pGroup);
    // Head & hat
    const head = new THREE.Group();
    head.position.set(0, 0.98, 0.04);
    pGroup.add(head);
    mesh(ball(0.18, 7, 6), 0xdcb08e, 0, 0, 0, head);
    mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.14, 8), cfg.hatCol, 0, 0.16, 0, head);
    mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 10), cfg.hatCol, 0, 0.1, 0, head);
    for (const s of [-1, 1]) {
      mesh(ball(0.025, 5, 4), 0x1b1411, s * 0.065, 0.02, 0.16, head);
    }
    // Warm miniature lantern right next to the blanket corner
    const lantern = new THREE.Mesh(ball(0.095, 6, 5), lampGlassMat);
    lantern.position.set(-1.12, 0.14, 0.72);
    ag.add(lantern);

    // 7 colorful handmade crafts laid neatly across the woven blanket
    const craftColors = [0xd94e3b, 0x2a9d8f, 0xe9a32c, 0x9b4d96, 0xb85e3c, 0x3b80d6, 0xf2dfb8];
    const craftPositions: Array<[number, number, number]> = [
      [-0.78, -0.18, 0],
      [-0.38, -0.22, 1],
      [0.08, -0.2, 2],
      [0.58, -0.18, 0],
      [-0.6, 0.34, 2],
      [-0.08, 0.36, 1],
      [0.48, 0.32, 0],
    ];
    const items: ArtisanCraftItem[] = craftPositions.map(([ix, iz, kind], ci) => {
      const col = craftColors[(ci + idx * 2) % craftColors.length];
      let cm: THREE.Mesh;
      let hy = 0.12;
      if (kind === 0) {
        cm = mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.24, 7), col, ix, 0.16, iz, ag);
        hy = 0.16;
      } else if (kind === 1) {
        cm = mesh(box(0.24, 0.07, 0.32), col, ix, 0.08, iz, ag);
        hy = 0.08;
      } else {
        cm = mesh(new THREE.DodecahedronGeometry(0.12, 0), col, ix, 0.14, iz, ag);
        hy = 0.14;
      }
      const rotY = (ci - 3) * 0.22;
      cm.rotation.y = rotY;
      return {
        mesh: cm,
        homeX: ix,
        homeY: hy,
        homeZ: iz,
        homeRotY: rotY,
        messX: Math.sin(ci * 2.1 + idx) * 0.34,
        messZ: Math.cos(ci * 1.9 + idx) * 0.26,
        messRotX: (ci % 2 === 0 ? 1 : -1) * 0.48,
        messRotZ: (ci % 3 === 0 ? -1 : 1) * 0.55,
      };
    });

    return {
      id: idx,
      name: cfg.name,
      x: cfg.x,
      y: 0.08,
      z: cfg.z,
      rotY: cfg.rotY,
      radius: 1.45,
      group: ag,
      blanket,
      head,
      items,
      mess: 0,
      calmTimer: 0,
      toastCooldown: 0,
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
    // 2 EXTRA caretakers who jump into action during Fiona's trash-can duel!
    (() => {
      const c = makeCaretaker(2, 0xc2592c, 0x4b2f1c, [
        [19.2, 0],
        [0, 19.2],
        [-19.2, 0],
        [0, -19.2],
      ]);
      c.challengeOnly = true;
      c.group.visible = false;
      return c;
    })(),
    (() => {
      const c = makeCaretaker(3, 0x8f4d91, 0x2e2336, [
        [-13.5, 13.5],
        [13.5, 13.5],
        [13.5, -13.5],
        [-13.5, -13.5],
      ]);
      c.challengeOnly = true;
      c.group.visible = false;
      return c;
    })(),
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
    name: string,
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

    const dBody = new THREE.Group();
    dBody.position.y = 0.85;
    g.add(dBody);
    mesh(box(0.68, 0.58, 1.18), coatColor, 0, 0, 0, dBody);
    mesh(box(0.7, 0.22, 0.55), accentColor, 0, -0.13, 0.24, dBody);
    mesh(box(0.56, 0.14, 0.18), 0x8f2828, 0, 0.2, 0.52, dBody);
    const dHead = new THREE.Group();
    dHead.position.set(0, 0.39, 0.68);
    dBody.add(dHead);
    mesh(box(0.52, 0.44, 0.48), coatColor, 0, 0, 0, dHead);
    mesh(box(0.3, 0.24, 0.36), accentColor, 0, -0.08, 0.34, dHead);
    mesh(ball(0.085, 6, 5), 0x171412, 0, -0.02, 0.52, dHead);
    for (const s of [-1, 1]) {
      mesh(ball(0.048, 5, 4), 0x171412, s * 0.15, 0.08, 0.26, dHead);
      const ear = mesh(cone(0.11, 0.28, 4), coatColor, s * 0.19, 0.28, -0.04, dHead);
      ear.rotation.z = s * -0.18;
    }
    const tail = new THREE.Group();
    tail.position.set(0, 0.19, -0.62);
    dBody.add(tail);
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

    const familyHex = familyId === 0 ? '#e85a5a' : familyId === 1 ? '#4b9bf5' : '#a86ee0';
    const nameSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeNameTagTexture(name, familyHex),
        transparent: true,
        depthTest: false,
      }),
    );
    nameSprite.position.set(0, 2.08, 0);
    nameSprite.scale.set(1.85, 0.55, 1);
    nameSprite.renderOrder = 20;
    g.add(nameSprite);

    const x = centerX + Math.cos(angle) * orbitRadius;
    const z = centerZ + Math.sin(angle) * orbitRadius;
    g.position.set(x, 0.04, z);
    return {
      id,
      name,
      familyId,
      group: g,
      body: dBody,
      head: dHead,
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
      nameSprite,
      pushCooldown: 0,
      lungeTimer: 0,
      distractedByAllyId: null,
      playX: x,
      playZ: z,
    };
  };

  const guardDogs: GuardDogEntity[] = [];
  const dogColors: Array<[number, number]> = [
    [0x4d3726, 0xa87c4b],
    [0x2b2624, 0x8f5b32],
  ];
  const dogNames = [
    ['Rocco', 'Toby'],
    ['Bruno', 'Max'],
    ['Rex', 'Zeus'],
  ];
  families.forEach((f, idx) => {
    for (let d = 0; d < 2; d++) {
      const [c1, c2] = dogColors[d];
      guardDogs.push(
        makeBigGuardDog(
          idx * 2 + d,
          dogNames[idx][d],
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
  // NEUTRAL RECRUITABLE SAINT BERNARD: "FIONA" (barrel collar & classic markings!)
  // =========================================================================
  const grGroup = new THREE.Group();
  grGroup.scale.setScalar(0.95);
  const grStartX = -5.5;
  const grStartZ = 15.2;
  grGroup.position.set(grStartX, 0.06, grStartZ);
  scene.add(grGroup);

  const SB_WHITE = 0xf8f3eb;
  const SB_MAHOGANY = 0x8f4324;
  const SB_DARK = 0x3b2319;
  const SB_TAN = 0xb8663a;
  const grBody = new THREE.Group();
  grBody.position.y = 0.84;
  grGroup.add(grBody);
  // Broad sturdy white torso + mahogany saddle mantle
  mesh(box(0.7, 0.6, 1.2), SB_WHITE, 0, 0, 0, grBody);
  mesh(box(0.72, 0.34, 0.84), SB_MAHOGANY, 0, 0.16, -0.06, grBody);
  mesh(new THREE.IcosahedronGeometry(0.4, 0), SB_WHITE, 0, -0.04, 0.48, grBody).scale.set(1.06, 0.96, 0.92);
  mesh(new THREE.IcosahedronGeometry(0.36, 0), SB_WHITE, 0, -0.03, -0.5, grBody).scale.set(1.08, 0.92, 0.86);
  mesh(new THREE.IcosahedronGeometry(0.28, 0), SB_MAHOGANY, 0, 0.14, -0.44, grBody).scale.set(1.12, 0.8, 0.9);
  // Classic burgundy leather collar + iconic rescue barrel under chin!
  mesh(new THREE.TorusGeometry(0.34, 0.062, 6, 12), 0x8c2323, 0, 0.16, 0.5, grBody).rotation.x = Math.PI / 2 - 0.25;
  const barrel = new THREE.Group();
  barrel.position.set(0, -0.14, 0.72);
  barrel.rotation.z = Math.PI / 2;
  grBody.add(barrel);
  mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.26, 9), 0x9c6533, 0, 0, 0, barrel);
  for (const by of [-0.09, 0.09]) {
    mesh(new THREE.CylinderGeometry(0.123, 0.123, 0.03, 9), 0xd9a73e, 0, by, 0, barrel);
  }
  mesh(box(0.03, 0.1, 0.02), 0xffffff, 0.118, 0, 0, barrel);
  mesh(box(0.03, 0.02, 0.1), 0xffffff, 0.118, 0, 0, barrel);

  const grHead = new THREE.Group();
  grHead.position.set(0, 0.44, 0.74);
  grBody.add(grHead);
  mesh(new THREE.IcosahedronGeometry(0.34, 1), SB_WHITE, 0, 0, 0, grHead).scale.set(1.12, 0.96, 1.02);
  // Broad white muzzle + dark Saint Bernard eye-mask patches & mahogany crown
  mesh(box(0.32, 0.24, 0.36), SB_WHITE, 0, -0.09, 0.29, grHead);
  mesh(box(0.34, 0.07, 0.1), 0x5c3626, 0, -0.17, 0.42, grHead);
  mesh(ball(0.085, 6, 5), 0x1b1614, 0, -0.02, 0.48, grHead);
  const grTongue = mesh(box(0.11, 0.04, 0.18), 0xe66a84, 0, -0.19, 0.46, grHead);
  grTongue.rotation.x = 0.55;
  grTongue.visible = false;
  for (const s of [-1, 1]) {
    // Classic dark mahogany eye masks leaving a crisp white blaze down the middle
    mesh(ball(0.16, 7, 6), SB_MAHOGANY, s * 0.18, 0.12, 0.08, grHead).scale.set(1.0, 0.9, 1.12);
    mesh(ball(0.11, 6, 5), SB_DARK, s * 0.16, 0.07, 0.2, grHead);
    mesh(ball(0.048, 6, 5), 0x14100e, s * 0.14, 0.08, 0.28, grHead);
    mesh(ball(0.014, 5, 4), 0xffffff, s * 0.13, 0.095, 0.322, grHead);
    // Floppy dark mahogany ears
    const ear = mesh(box(0.15, 0.36, 0.22), SB_DARK, s * 0.31, -0.02, -0.02, grHead);
    ear.rotation.z = s * 0.3;
    ear.rotation.x = 0.1;
  }
  // Fluffy white-tipped tail
  const grTail = new THREE.Group();
  grTail.position.set(0, 0.16, -0.62);
  grBody.add(grTail);
  mesh(box(0.17, 0.18, 0.56), SB_TAN, 0, 0.1, -0.24, grTail).rotation.x = 0.45;
  mesh(cone(0.15, 0.32, 5), SB_WHITE, 0, 0.22, -0.48, grTail).rotation.x = -Math.PI * 0.36;

  const grLegs: THREE.Group[] = [];
  for (const [lx, lz] of [
    [-0.25, 0.44],
    [0.25, 0.44],
    [-0.25, -0.44],
    [0.25, -0.44],
  ]) {
    const lp = new THREE.Group();
    lp.position.set(lx, 0.56, lz);
    grGroup.add(lp);
    mesh(box(0.2, 0.5, 0.2), SB_WHITE, 0, -0.25, 0, lp);
    mesh(box(0.21, 0.18, 0.21), SB_TAN, 0, -0.06, 0, lp);
    mesh(box(0.23, 0.11, 0.26), SB_WHITE, 0, -0.5, 0.04, lp);
    grLegs.push(lp);
  }

  const grBadge = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeBadgeTexture('#9e2b25', 'F'), transparent: true }),
  );
  grBadge.position.set(grStartX, 2.05, grStartZ);
  grBadge.scale.set(0.6, 0.6, 1);
  scene.add(grBadge);

  const grNameSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeNameTagTexture('Fiona', '#d99a3a'),
      transparent: true,
      depthTest: false,
    }),
  );
  grNameSprite.position.set(0, 2.15, 0);
  grNameSprite.scale.set(1.75, 0.52, 1);
  grNameSprite.renderOrder = 20;
  grGroup.add(grNameSprite);

  const grZs = [0, 1, 2].map(() => {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, opacity: 0 }));
    p.visible = false;
    scene.add(p);
    return p;
  });

  const fionaAlly: AllyDogRig = {
    id: 'fiona',
    name: 'Fiona',
    breed: 'San Bernardo',
    challengeType: 'trash',
    accentHex: '#d99a3a',
    badgeColor: '#9e2b25',
    group: grGroup,
    body: grBody,
    head: grHead,
    legs: grLegs,
    legRestPositions: [
      [-0.25, 0.56, 0.44],
      [0.25, 0.56, 0.44],
      [-0.25, 0.56, -0.44],
      [0.25, 0.56, -0.44],
    ],
    bodyRestY: 0.84,
    tail: grTail,
    tongue: grTongue,
    badgeSprite: grBadge,
    nameSprite: grNameSprite,
    zs: grZs,
    x: grStartX,
    z: grStartZ,
    homeX: grStartX,
    homeZ: grStartZ,
    yaw: 0,
    wanderAngle: 1.8,
    state: 'neutral',
    recruited: false,
    targetDogId: null,
    playX: grStartX,
    playZ: grStartZ,
    sitBlend: 0,
    sleepBlend: 0,
    targetCanId: null,
    targetTreeId: null,
    challengeActionTimer: 0,
    baseScale: 0.95,
  };

  // =========================================================================
  // NEUTRAL RECRUITABLE BLACK & WHITE GREAT DANE: "RÚSTICO"
  // =========================================================================
  const rdGroup = new THREE.Group();
  const rdBaseScale = 1.08;
  rdGroup.scale.setScalar(rdBaseScale);
  const rdStartX = 8.4;
  const rdStartZ = 14.2;
  rdGroup.position.set(rdStartX, 0.06, rdStartZ);
  scene.add(rdGroup);

  const GD_BLACK = 0x1b1d22;
  const GD_WHITE = 0xf7f5f0;
  const GD_TEAL = 0x18b099;
  const rdBody = new THREE.Group();
  rdBody.position.y = 0.98;
  rdGroup.add(rdBody);
  // Sleek tall Great Dane barrel chest & tucked waist (black mantle + white chest/belly!)
  mesh(box(0.54, 0.54, 1.24), GD_BLACK, 0, 0.04, 0, rdBody);
  mesh(box(0.56, 0.3, 0.58), GD_WHITE, 0, -0.1, 0.36, rdBody);
  mesh(box(0.56, 0.2, 0.42), GD_WHITE, 0, -0.16, -0.12, rdBody);
  mesh(ball(0.32, 7, 6), GD_WHITE, 0, 0.02, 0.56, rdBody).scale.set(0.92, 1.06, 0.85);
  mesh(ball(0.28, 7, 6), GD_BLACK, 0, 0.06, -0.52, rdBody).scale.set(0.95, 0.92, 0.95);
  // Stylish white harlequin patches on flanks
  mesh(box(0.58, 0.22, 0.32), GD_WHITE, 0, 0.16, -0.18, rdBody);
  // Elegant teal leather collar + round silver tag
  mesh(new THREE.TorusGeometry(0.27, 0.048, 6, 12), GD_TEAL, 0, 0.25, 0.52, rdBody).rotation.x = Math.PI / 2 - 0.32;
  mesh(ball(0.055, 6, 5), 0xe2e8f0, 0, 0.12, 0.78, rdBody);

  // Tall proud Great Dane neck & sculpted head
  const rdHead = new THREE.Group();
  rdHead.position.set(0, 0.68, 0.66);
  rdBody.add(rdHead);
  mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.54, 7), GD_BLACK, 0, -0.24, -0.12, rdHead).rotation.x = 0.28;
  mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.42, 7), GD_WHITE, 0, -0.25, -0.02, rdHead).rotation.x = 0.28;
  mesh(box(0.32, 0.32, 0.42), GD_BLACK, 0, 0.08, 0.06, rdHead);
  // Classic white blaze & sleek square muzzle
  mesh(box(0.11, 0.33, 0.44), GD_WHITE, 0, 0.08, 0.07, rdHead);
  mesh(box(0.24, 0.2, 0.34), GD_WHITE, 0, -0.02, 0.34, rdHead);
  mesh(box(0.25, 0.08, 0.2), GD_BLACK, 0, -0.09, 0.42, rdHead);
  mesh(ball(0.065, 6, 5), 0x101114, 0, 0.02, 0.52, rdHead);
  const rdTongue = mesh(box(0.095, 0.036, 0.16), 0xe66a84, 0, -0.11, 0.48, rdHead);
  rdTongue.rotation.x = 0.55;
  rdTongue.visible = false;
  for (const s of [-1, 1]) {
    mesh(ball(0.042, 6, 5), 0x120f0d, s * 0.12, 0.11, 0.27, rdHead);
    mesh(ball(0.013, 5, 4), 0xffffff, s * 0.11, 0.125, 0.31, rdHead);
    // Tall semi-alert black ears
    const ear = mesh(cone(0.085, 0.32, 4), GD_BLACK, s * 0.14, 0.32, -0.06, rdHead);
    ear.rotation.z = s * -0.16;
    ear.rotation.x = 0.15;
  }

  // Long whip-like black tail with white tip
  const rdTail = new THREE.Group();
  rdTail.position.set(0, 0.24, -0.62);
  rdBody.add(rdTail);
  mesh(box(0.1, 0.1, 0.62), GD_BLACK, 0, 0.06, -0.28, rdTail).rotation.x = 0.32;
  mesh(cone(0.075, 0.24, 5), GD_WHITE, 0, 0.14, -0.58, rdTail).rotation.x = -Math.PI * 0.4;

  // Long slender Great Dane legs with crisp white socks/paws!
  const rdLegs: THREE.Group[] = [];
  const rdLegRest: Array<[number, number, number]> = [
    [-0.21, 0.72, 0.46],
    [0.21, 0.72, 0.46],
    [-0.21, 0.72, -0.46],
    [0.21, 0.72, -0.46],
  ];
  for (const [lx, ly, lz] of rdLegRest) {
    const lp = new THREE.Group();
    lp.position.set(lx, ly, lz);
    rdGroup.add(lp);
    mesh(box(0.15, 0.42, 0.15), GD_BLACK, 0, -0.18, 0, lp);
    mesh(box(0.155, 0.28, 0.155), GD_WHITE, 0, -0.52, 0, lp);
    mesh(box(0.18, 0.1, 0.23), GD_WHITE, 0, -0.67, 0.04, lp);
    rdLegs.push(lp);
  }

  const rdBadge = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeBadgeTexture('#0f766e', 'R'), transparent: true }),
  );
  rdBadge.position.set(rdStartX, 2.35, rdStartZ);
  rdBadge.scale.set(0.6, 0.6, 1);
  scene.add(rdBadge);

  const rdNameSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeNameTagTexture('Rústico', '#18b099'),
      transparent: true,
      depthTest: false,
    }),
  );
  rdNameSprite.position.set(0, 2.38, 0);
  rdNameSprite.scale.set(1.8, 0.54, 1);
  rdNameSprite.renderOrder = 20;
  rdGroup.add(rdNameSprite);

  const rdZs = [0, 1, 2].map(() => {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, opacity: 0 }));
    p.visible = false;
    scene.add(p);
    return p;
  });

  const rusticoAlly: AllyDogRig = {
    id: 'rustico',
    name: 'Rústico',
    breed: 'Gran Danés',
    challengeType: 'trees',
    accentHex: '#18b099',
    badgeColor: '#0f766e',
    group: rdGroup,
    body: rdBody,
    head: rdHead,
    legs: rdLegs,
    legRestPositions: rdLegRest,
    bodyRestY: 0.98,
    tail: rdTail,
    tongue: rdTongue,
    badgeSprite: rdBadge,
    nameSprite: rdNameSprite,
    zs: rdZs,
    x: rdStartX,
    z: rdStartZ,
    homeX: rdStartX,
    homeZ: rdStartZ,
    yaw: 0,
    wanderAngle: 4.2,
    state: 'neutral',
    recruited: false,
    targetDogId: null,
    playX: rdStartX,
    playZ: rdStartZ,
    sitBlend: 0,
    sleepBlend: 0,
    targetCanId: null,
    targetTreeId: null,
    challengeActionTimer: 0,
    baseScale: rdBaseScale,
  };

  const allies: AllyDogRig[] = [fionaAlly, rusticoAlly];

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
    makeBone('candy', 'Hueso de Bellota (3 Dulces)', 1.38, 13.95, -27.55),
    makeBone('kids', 'Hueso de los Niños', -3.2, 1.35, -3.2),
    makeBone('parkour_west', 'Hueso Tórtola Oeste (Mia)', wEnd.x, wEnd.topY + 1.15, wEnd.z),
    makeBone('parkour_east', 'Hueso Tórtola Este (Nina)', eEnd.x, eEnd.topY + 1.15, eEnd.z),
    makeBone('parkour_south', 'Hueso Tórtola Sur (Midna)', sEnd.x, sEnd.topY + 1.15, sEnd.z),
    makeBone('pigeons', 'Hueso de las Palomas (20)', 0, 1.35, -7.2),
  ];

  const cleanup = () => {
    texturesToDispose.forEach((t) => t.dispose());
    customMatsToDispose.forEach((m) => m.dispose());
    dropGeo.dispose();
    pBodyGeo.dispose();
    pNeckGeo.dispose();
    pHeadGeo.dispose();
    pBeakGeo.dispose();
    pTailGeo.dispose();
    pWingGeo.dispose();
    pBarGeo.dispose();
    pEyeGeo.dispose();
    extraGeosToDispose.forEach((g) => g.dispose());
    lampPoolGeo.dispose();
    lampPlinthGeo.dispose();
    lampBaseGeo.dispose();
    lampShaftGeo.dispose();
    lampCollarGeo.dispose();
    lampCupGeo.dispose();
    lampBulbGeo.dispose();
    lampRoofGeo.dispose();
    lampFinialGeo.dispose();
    starGeo.dispose();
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
    artisans,
    doves,
    cats,
    trees,
    perches,
    pigeons,
    roofPigeons,
    allies,
    claimedTexKopos: claimedTex,
    claimedTexRustico,
    bellota: {
      group: bellotaGroup,
      head: bHead,
      tail: bTail,
      badgeSprite: bellotaBadge,
      x: BELLOTA_POS.x,
      y: BELLOTA_POS.y,
      z: BELLOTA_POS.z,
    },
    heartTexture,
    zTexture: zt,
    stars,
    fountain: { waterSurface, ripples, droplets },
    playground: { swings, seesaw, extraKids },
    neva: { group: nevaGroup, chest, zs, infoSprite, x: NEVA_POS.x, z: NEVA_POS.z },
    cleanup,
  };
}
