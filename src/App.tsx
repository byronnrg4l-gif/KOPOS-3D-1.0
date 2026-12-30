import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Volume2,
  VolumeX,
  Bone,
  Trash2,
  Info,
  X,
  RotateCcw,
  Candy,
  Briefcase,
  Cat,
  Feather,
  Users,
  EyeOff,
  Trees,
  Bird,
  Heart,
  Dog,
  Eye,
  Flag,
  Timer,
  ChevronDown,
  ChevronUp,
  UserMinus,
  Swords,
} from 'lucide-react';
import { buildKopos } from './koposModel';
import {
  buildPiscoElquiWorld,
  OUTER_WALL_RADIUS,
  STAIR_END_Z,
  STAIR_START_Z,
  TERRACE_END_Z,
  TERRACE_HALF_W,
  type AllyDogRig,
  type AllyId,
  type CatId,
  type DoveEntity,
  type StealItem,
} from './worldBuilder';
import {
  playBagDrop,
  playBagGrab,
  playBigDogBark,
  playBushRustle,
  playCandyEat,
  playChallengeResult,
  playCountdownBeep,
  playDoveChirp,
  playGoldenBark,
  playHeartChime,
  playJump,
  playKick,
  playKidBounce,
  playKidTumble,
  playKoposBark,
  playMidnaPurr,
  playNevaGreet,
  playPeeSplash,
  playPigeonCatch,
  playShoo,
  playSniffPop,
  playStarFanfare,
  playTrashKnock,
  playTrashRestore,
  setAudioMuted,
  stopBackgroundMusic,
  unlockAudio,
} from './audio';

type NearbyAction =
  | { type: 'none' }
  | { type: 'drop_item'; label: string }
  | { type: 'deliver_candy'; label: string }
  | { type: 'grab_item'; familyId: number; itemId: number; label: string }
  | { type: 'candy'; familyId: number; label: string }
  | { type: 'ally'; id: AllyId; label: string }
  | { type: 'tree'; id: number; label: string }
  | { type: 'trash'; id: number; label: string }
  | { type: 'neva'; label: string }
  | { type: 'cat'; id: CatId; label: string };

interface DogRosterEntry {
  id: number;
  name: string;
  familyColor: string;
  distractedByAllyId: AllyId | null;
}

interface AllyHudEntry {
  id: AllyId;
  name: string;
  breed: string;
  challengeType: 'trash' | 'trees';
  accentHex: string;
  badgeColor: string;
  recruited: boolean;
  busy: boolean;
  playingDogName: string | null;
}

interface ChallengeHudState {
  phase: 'none' | 'countdown' | 'active';
  allyId: AllyId | null;
  allyName: string;
  label: string;
  timeLeft: number;
  koposScore: number;
  rivalScore: number;
  countdownText: string | null;
}

interface GameHudState {
  innerDown: number;
  innerTotal: number;
  innerWon: boolean;
  outerDown: number;
  outerTotal: number;
  outerWon: boolean;
  candiesDelivered: number;
  candyWon: boolean;
  kidsKnocked: number;
  kidsTotal: number;
  kidsWon: boolean;
  treesClaimed: number;
  treesTotal: number;
  pigeonsCaught: number;
  pigeonsTotal: number;
  pigeonsWon: boolean;
  dovesCaught: number;
  acceptedCats: Record<CatId, boolean>;
  allies: AllyHudEntry[];
  dogRoster: DogRosterEntry[];
  bonesCollected: number;
  bonesTotal: number;
  jumpsLeft: number;
  carriedLabel: string | null;
  carryingCandy: boolean;
  hiddenInBush: boolean;
  nearBellota: boolean;
  racePhase: 'none' | 'preview' | 'countdown' | 'racing';
  raceLabel: string | null;
  raceCountdownText: string | null;
  raceElapsed: number;
  challenge: ChallengeHudState;
  nearby: NearbyAction;
  alertText: string | null;
  toast: string | null;
  allDone: boolean;
}

const EMPTY_CHALLENGE: ChallengeHudState = {
  phase: 'none',
  allyId: null,
  allyName: '',
  label: '',
  timeLeft: 0,
  koposScore: 0,
  rivalScore: 0,
  countdownText: null,
};

const INITIAL_HUD: GameHudState = {
  innerDown: 0,
  innerTotal: 4,
  innerWon: false,
  outerDown: 0,
  outerTotal: 16,
  outerWon: false,
  candiesDelivered: 0,
  candyWon: false,
  kidsKnocked: 0,
  kidsTotal: 15,
  kidsWon: false,
  treesClaimed: 0,
  treesTotal: 28,
  pigeonsCaught: 0,
  pigeonsTotal: 20,
  pigeonsWon: false,
  dovesCaught: 0,
  acceptedCats: { midna: false, mia: false, nina: false },
  allies: [],
  dogRoster: [],
  bonesCollected: 0,
  bonesTotal: 8,
  jumpsLeft: 2,
  carriedLabel: null,
  carryingCandy: false,
  hiddenInBush: false,
  nearBellota: false,
  racePhase: 'none',
  raceLabel: null,
  raceCountdownText: null,
  raceElapsed: 0,
  challenge: EMPTY_CHALLENGE,
  nearby: { type: 'none' },
  alertText: null,
  toast: null,
  allDone: false,
};

const _camPosDesired = new THREE.Vector3();
const _camLookDesired = new THREE.Vector3();
const _camLookCurrent = new THREE.Vector3();

interface PuffParticle {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  vy: number;
  vx: number;
  vz: number;
  grow: number;
}

interface HeartParticle {
  sprite: THREE.Sprite;
  life: number;
  maxLife: number;
  vy: number;
  driftX: number;
  driftZ: number;
}

const CAT_INFO: Record<
  CatId,
  {
    name: string;
    subtitle: string;
    location: string;
    missionId: 'parkour_west' | 'parkour_east' | 'parkour_south';
    raceName: string;
    colorHex: string;
    lightBg: string;
    borderHex: string;
    quote: string;
  }
> = {
  midna: {
    name: 'Midna',
    subtitle: 'Gata Carey · Carrera Sur',
    location: 'En el jacarandá morado junto al pasillo sur',
    missionId: 'parkour_south',
    raceName: 'Tórtola del Parkour Sur',
    colorHex: '#6f3991',
    lightBg: '#f4ecf9',
    borderHex: '#b794d4',
    quote: '«Miau… Si aceptas mi carrera, la tórtola del parkour sur despertará y te guiará hasta su hueso delicioso.»',
  },
  mia: {
    name: 'Mia',
    subtitle: 'Gata Negra Peluda · Carrera Oeste',
    location: 'En la rama oeste cerca de la iglesia',
    missionId: 'parkour_west',
    raceName: 'Tórtola del Parkour Oeste',
    colorHex: '#1e293b',
    lightBg: '#e8eff5',
    borderHex: '#6ea8b8',
    quote: '«Purrr… ¿Te atreves a correr por los pilares del oeste? ¡Atrapa mi tórtola en la cima!»',
  },
  nina: {
    name: 'Nina',
    subtitle: 'Gata Calico Peluda · Carrera Este',
    location: 'Sobre la rama con flores rosadas tras los juegos',
    missionId: 'parkour_east',
    raceName: 'Tórtola del Parkour Este',
    colorHex: '#d96b2b',
    lightBg: '#fff1e6',
    borderHex: '#f0b17f',
    quote: '«¡Miau! La tórtola rápida del lado este solo sale cuando aceptas mi carrera. ¿Listo, Kopos?»',
  },
};

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const joyRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const jumpBtnRef = useRef<HTMLButtonElement>(null);
  const runBtnRef = useRef<HTMLButtonElement>(null);

  const [runningUi, setRunningUi] = useState(false);
  const [firstPerson, setFirstPerson] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hudTab, setHudTab] = useState<'misiones' | 'mundo'>('misiones');
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [nevaOpen, setNevaOpen] = useState(false);
  const [activeCat, setActiveCat] = useState<CatId | null>(null);
  const [activeAllyDialog, setActiveAllyDialog] = useState<AllyId | null>(null);
  const [allyMenuOpen, setAllyMenuOpen] = useState(false);
  const [selectedAllyForMenu, setSelectedAllyForMenu] = useState<AllyId>('fiona');
  const [hud, setHud] = useState<GameHudState>(INITIAL_HUD);

  const actionRef = useRef<() => void>(() => {});
  const barkRef = useRef<() => void>(() => {});
  const resetRef = useRef<() => void>(() => {});
  const acceptCatRef = useRef<(catId: CatId) => void>(() => {});
  const cancelRaceRef = useRef<() => void>(() => {});
  const startAllyChallengeRef = useRef<(allyId: AllyId) => void>(() => {});
  const cancelChallengeRef = useRef<() => void>(() => {});
  const dismissAllyRef = useRef<(allyId: AllyId) => void>(() => {});
  const distractDogRef = useRef<(allyId: AllyId, dogId: number) => void>(() => {});
  const stopDistractRef = useRef<(allyId: AllyId) => void>(() => {});
  const nevaOpenRef = useRef(false);
  const activeCatRef = useRef<CatId | null>(null);
  const activeAllyDialogRef = useRef<AllyId | null>(null);
  const firstPersonRef = useRef(false);

  useEffect(() => {
    nevaOpenRef.current = nevaOpen;
  }, [nevaOpen]);

  useEffect(() => {
    activeCatRef.current = activeCat;
  }, [activeCat]);

  useEffect(() => {
    activeAllyDialogRef.current = activeAllyDialog;
  }, [activeAllyDialog]);

  useEffect(() => {
    firstPersonRef.current = firstPerson;
  }, [firstPerson]);

  useEffect(() => {
    const mount = mountRef.current;
    const joy = joyRef.current;
    const knob = knobRef.current;
    const jumpBtn = jumpBtnRef.current;
    const runBtn = runBtnRef.current;
    if (!mount || !joy || !knob || !jumpBtn || !runBtn) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x091326);
    scene.fog = new THREE.Fog(0x091326, 48, 152);

    const cam = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 280);
    const ren = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    ren.outputColorSpace = THREE.SRGBColorSpace;
    ren.toneMapping = THREE.ACESFilmicToneMapping;
    ren.toneMappingExposure = 1.15;
    ren.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    ren.setSize(window.innerWidth, window.innerHeight);
    ren.shadowMap.enabled = !isSoftwareGl;
    ren.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(ren.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(ren);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.28;

    const onResize = () => {
      cam.aspect = window.innerWidth / window.innerHeight;
      cam.updateProjectionMatrix();
      ren.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    scene.add(new THREE.HemisphereLight(0x6e95d8, 0x3b3328, 0.72));
    const moon = new THREE.DirectionalLight(0xb2ceff, 0.92);
    moon.position.set(22, 36, -24);
    moon.castShadow = true;
    moon.shadow.bias = -0.0005;
    moon.shadow.normalBias = 0.02;
    Object.assign(moon.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52 });
    moon.shadow.mapSize.set(1024, 1024);
    scene.add(moon);

    const warmRim = new THREE.DirectionalLight(0xffcf94, 0.3);
    warmRim.position.set(-18, 16, 28);
    scene.add(warmRim);

    const world = buildPiscoElquiWorld(scene, ren.capabilities.getMaxAnisotropy());
    const { kopos, body, head, tail, tongue, legs } = buildKopos(scene);

    const KOPOS_SCALE = 0.58;
    kopos.scale.setScalar(KOPOS_SCALE);

    const SPAWN = { x: 0, z: 8.8 };
    kopos.position.set(SPAWN.x, 0.13, SPAWN.z);
    kopos.rotation.y = Math.PI;

    const totalKids = world.families.length + world.playground.extraKids.length;
    const totalBones = world.stars.length;
    const totalTrees = world.trees.length;
    const totalPigeons = world.pigeons.length;

    const puffs: PuffParticle[] = [];
    const puffGeo = new THREE.IcosahedronGeometry(0.14, 0);
    const spawnBurst = (
      x: number,
      y: number,
      z: number,
      color: number,
      count: number,
      speed = 1.6,
      life = 0.45,
      grow = 1.3,
    ) => {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
        const m = new THREE.Mesh(puffGeo, mat);
        m.position.set(x, y, z);
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const spd = speed * (0.65 + Math.random() * 0.65);
        scene.add(m);
        puffs.push({
          mesh: m,
          life: 0,
          maxLife: life * (0.85 + Math.random() * 0.3),
          vx: Math.cos(a) * spd,
          vz: Math.sin(a) * spd,
          vy: 1.2 + Math.random() * 1.9,
          grow,
        });
      }
    };

    const hearts: HeartParticle[] = [];
    const spawnHeart = (x: number, y: number, z: number, scale = 0.42) => {
      const mat = new THREE.SpriteMaterial({ map: world.heartTexture, transparent: true, opacity: 1 });
      const sp = new THREE.Sprite(mat);
      sp.position.set(x, y, z);
      sp.scale.set(scale, scale, 1);
      scene.add(sp);
      hearts.push({
        sprite: sp,
        life: 0,
        maxLife: 1.15 + Math.random() * 0.45,
        vy: 0.95 + Math.random() * 0.55,
        driftX: (Math.random() - 0.5) * 0.7,
        driftZ: (Math.random() - 0.5) * 0.7,
      });
    };

    let yaw = 0;
    let pitch = 0.46;
    let fpPitch = 0.04;
    let vy = 0;
    let knockVX = 0;
    let knockVZ = 0;
    let air = false;
    let jumpsLeft = 2;
    let doubleJumpSpin = 0;
    let running = false;
    let phase = 0;
    let camInitialized = false;

    // Kopos idle sitting / rhythmic front-paw rocking / sleeping like Neva
    let idleTime = 0;
    let sitBlend = 0;
    let sleepBlend = 0;
    const koposZs = [0, 1, 2].map(() => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: world.zTexture, transparent: true, opacity: 0 }),
      );
      sp.visible = false;
      scene.add(sp);
      return sp;
    });

    // Parkour race state machine (route preview -> goal camera -> 3-2-1-YA -> timed race!)
    let racePhase: 'none' | 'preview' | 'countdown' | 'racing' = 'none';
    let activeRaceDoveId: DoveEntity['id'] | null = null;
    let racePhaseTimer = 0;
    let raceElapsed = 0;
    let lastCountdownBeep = -1;
    let raceGoFlash = 0;

    // Recruit Mini-Game state machine (Fiona: 30s trash cans | Rústico: 30s trees)
    let challengePhase: 'none' | 'countdown' | 'active' = 'none';
    let challengeAllyId: AllyId | null = null;
    let challengeTimer = 0;
    let challengeCountdownLast = -1;
    let challengeEndLast = -1;
    let challengeGoFlash = 0;
    let neutralPlayTimer = 0;
    let neutralPlayingTogether = false;
    let barkAnimTimer = 0;
    const barkRingGeo = new THREE.RingGeometry(0.42, 0.58, 24);
    const barkRings: Array<{ mesh: THREE.Mesh; life: number; maxLife: number }> = [];

    let innerWon = false;
    let outerWon = false;
    let candyWon = false;
    let kidsWon = false;
    let pigeonsWon = false;
    const acceptedCats: Record<CatId, boolean> = { midna: false, mia: false, nina: false };
    let trashAngerTimer = 0;
    let rearUpTimer = 0;
    let peeTimer = 0;
    let peeingTreeId: number | null = null;
    let peeDropCooldown = 0;
    let sniffTimer = 0;
    let sniffSwapPlayed = false;
    let sniffAllyId: AllyId | null = null;
    let heartCooldown = 0;
    let heartChimeCooldown = 0;
    let carriedItem: { familyId: number; itemId: number } | null = null;
    let carriedCandyFamilyId: number | null = null;
    let hiddenInBush = false;
    let lastHiddenBushId: number | null = null;
    let hideToastCooldown = 0;
    let kickInvuln = 0;
    let kidTumbleToastCooldown = 0;
    let dogPushToastCooldown = 0;
    let candyHintCooldown = 0;
    let doveHintCooldown = 0;
    let anyDogChasing = false;

    let toastMsg: string | null = null;
    let toastTimer = 0;
    const showToast = (msg: string, duration = 3.0) => {
      toastMsg = msg;
      toastTimer = duration;
    };

    const getCarriedStealItem = (): StealItem | null => {
      if (!carriedItem) return null;
      const f = world.families[carriedItem.familyId];
      return f ? f.items[carriedItem.itemId] ?? null : null;
    };

    const getKnockedKidsCount = () =>
      world.families.filter((f) => f.kidKnockedOnce).length +
      world.playground.extraKids.filter((ek) => ek.knockedOnce).length;

    const unlockBoneById = (id: (typeof world.stars)[number]['id']) => {
      const st = world.stars.find((s) => s.id === id);
      if (st && !st.collected) {
        st.unlocked = true;
        st.group.visible = true;
        spawnBurst(st.x, st.baseY, st.z, 0xffd23f, 20, 3.2, 0.9, 1.3);
      }
    };

    const registerKidKnock = (alreadyCounted: boolean): boolean => {
      if (alreadyCounted) return false;
      const knocked = getKnockedKidsCount();
      if (!kidsWon && knocked >= totalKids) {
        kidsWon = true;
        unlockBoneById('kids');
        playStarFanfare();
        showToast(`¡Botaste a TODOS los niños (${knocked}/${totalKids})! ¡Hueso delicioso desbloqueado!`, 4.6);
        return true;
      }
      showToast(`¡Botaste a un niño! (${knocked}/${totalKids})`, 2.0);
      return true;
    };

    // Juicy physical fall-and-bounce curve for kids!
    const computeKidBounce = (
      age: number,
      duration: number,
      baseY: number,
      x: number,
      z: number,
      bouncePlayed: boolean,
    ): { y: number; rotX: number; rotZ: number; hitBounce: boolean } => {
      const TOTAL_RISE = 0.25;
      if (age < 0.26) {
        // Pop backward off feet!
        const k = age / 0.26;
        return {
          y: baseY + Math.sin(k * Math.PI) * 0.62,
          rotX: -k * (Math.PI * 0.56),
          rotZ: Math.sin(k * Math.PI) * 0.28,
          hitBounce: false,
        };
      }
      const bAge = age - 0.26;
      const hitBounce = !bouncePlayed && bAge >= 0.02;
      if (bAge < 0.02) {
        return { y: baseY + 0.12, rotX: -Math.PI * 0.52, rotZ: 0.2, hitBounce: false };
      }
      if (duration < TOTAL_RISE) {
        // Springy push-up back to standing
        const up = Math.max(0, duration / TOTAL_RISE);
        return {
          y: baseY + 0.14 * up + Math.sin((1 - up) * Math.PI) * 0.18,
          rotX: -up * (Math.PI * 0.48),
          rotZ: Math.sin(up * Math.PI) * 0.14,
          hitBounce,
        };
      }
      // Two crisp damped bounces on the ground!
      const bounceH = Math.abs(Math.sin(bAge * 9.5)) * Math.exp(-bAge * 3.1) * 0.58;
      const wobble = Math.sin(bAge * 13.0) * Math.exp(-bAge * 3.2) * 0.22;
      return {
        y: baseY + 0.15 + bounceH,
        rotX: -Math.PI * 0.49 + wobble * 0.5,
        rotZ: wobble,
        hitBounce,
      };
    };

    const groundAt = (x: number, z: number, currentY: number): number => {
      // South descending stairs & sunken street sidewalk (vereda calle)
      if (Math.abs(x) < 4.0 && z >= 25.5 && z <= 29.1) {
        const stairT = (z - 25.5) / 3.6;
        return 0.13 - stairT * 1.2;
      }
      if (z > 29.1 && z <= 33.8) {
        let sh = -1.07;
        for (const pl of world.platforms) {
          if (x >= pl.minX - 0.25 && x <= pl.maxX + 0.25 && z >= pl.minZ - 0.25 && z <= pl.maxZ + 0.25) {
            if (currentY >= pl.topY - 0.55) sh = Math.max(sh, pl.topY);
          }
        }
        return sh;
      }

      let h = 0;
      if (Math.abs(x) < TERRACE_HALF_W && z <= STAIR_END_Z && z > TERRACE_END_Z) h = Math.max(h, 3);
      else if (Math.abs(x) < 3.2 && z <= STAIR_START_Z && z > STAIR_END_Z) {
        h = Math.max(h, 0.3 * Math.min(10, Math.floor((STAIR_START_Z - z) / 0.4) + 1));
      }

      // Church elevated side walkways (West -> street stairs | East -> neighbor wall)
      if (z >= -30.0 && z <= -25.6) {
        if (x >= -32.2 && x <= -9.2 && currentY >= 2.2) h = Math.max(h, 3.0);
        if (x > -36.2 && x < -32.2) {
          const wt = (-32.2 - x) / 4.0;
          const stairY = 3.0 - wt * 2.92;
          if (currentY >= stairY - 0.6) h = Math.max(h, stairY);
        }
        if (x >= 9.2 && x <= 20.5 && currentY >= 2.2) h = Math.max(h, 3.0);
      }

      // East octagonal Artesanía plaza apron
      if (x >= 22.8 && x <= 35.0 && z >= -6.5 && z <= 6.5) h = Math.max(h, 0.13);
      // Craft stalls narrow walkway & separating garden south of Baños Públicos
      if (x >= 22.6 && x <= 29.4 && z >= 5.6 && z <= 23.0) h = Math.max(h, 0.08);
      // South gate landing apron
      if (Math.abs(x) < 5.4 && z >= 23.0 && z < 25.5) h = Math.max(h, 0.13);
      // West pasarela & street sidewalk
      if (x >= -32.4 && x <= -23.0 && Math.abs(z) <= 2.4) h = Math.max(h, 0.13);
      if (x >= -36.3 && x < -32.1 && z >= -42 && z <= 33.4) h = Math.max(h, 0.08);

      const r = Math.hypot(x, z);
      const maxAbs = Math.max(Math.abs(x), Math.abs(z));
      if (maxAbs < 22.7) h = Math.max(h, 0.04);
      if (r < 9.45) h = Math.max(h, 0.09);
      if (Math.abs(x) < 2.48 && Math.abs(z) < 23.7) h = Math.max(h, 0.13);
      if (Math.abs(z) < 2.48 && Math.abs(x) < 23.7) h = Math.max(h, 0.13);
      const inSquareWallGate =
        (Math.abs(x) < 3.6 && Math.abs(z) > OUTER_WALL_RADIUS - 1.0) ||
        (Math.abs(z) < 3.6 && Math.abs(x) > OUTER_WALL_RADIUS - 1.0) ||
        (x > OUTER_WALL_RADIUS - 1.0 && z > 19.3 && z < 22.6);
      if (
        currentY >= 0.32 &&
        maxAbs > OUTER_WALL_RADIUS - 0.5 &&
        maxAbs < OUTER_WALL_RADIUS + 0.5 &&
        !inSquareWallGate
      ) {
        h = Math.max(h, 0.78);
      }
      if (r < 2.05) h = Math.max(h, 0.66);
      for (const pl of world.platforms) {
        if (x >= pl.minX - 0.25 && x <= pl.maxX + 0.25 && z >= pl.minZ - 0.25 && z <= pl.maxZ + 0.25) {
          if (currentY >= pl.topY - 0.55) {
            h = Math.max(h, pl.topY);
          }
        }
      }
      return h;
    };

    const isFree = (a: number, b: number, py: number): boolean => {
      const r = Math.hypot(a, b);
      if (r > 58) return false;
      // Street boundary limits (South street edge, West street edge, Neighboring property wall East of church)
      if (b > 33.1 && py < 0.8) return false;
      if (a < -36.0 && py < 1.2) return false;
      if (a > 20.1 && b < -24.0 && b > -36.2 && py < 6.0) return false;
      // East octagonal 2-story Baños / Artesanía building core
      const dOct = Math.hypot(a - 29.2, b);
      if (dOct < 4.05 && py < 2.85) return false;
      if (dOct < 3.65 && py >= 2.85 && py < 5.9) return false;
      // Artisan Craft Stalls (casetas) south of Baños Públicos
      if (a > 29.2 && a < 32.5 && b > 6.7 && b < 21.0 && py < 2.75) return false;
      // Enlarged white & blue church main nave (only block below eave y=8.4)
      if (Math.abs(a) < 5.15 && b < -29.25 && b > -39.15 && py < 8.4) return false;
      // Grand front bell tower (only block below tower deck y=9.35)
      if (Math.abs(a) < 2.25 && b < -26.55 && b > -30.25 && py < 9.35) return false;
      // Upper octagonal belfry drum
      if (Math.hypot(a, b + 28.4) < 1.6 && py >= 9.65 && py < 12.6) return false;
      // Two large greda tinajas flanking the top of the church staircase!
      if (py >= 2.5 && py < 5.0) {
        const tz = STAIR_END_Z - 0.92;
        if (Math.hypot(a + 4.05, b - tz) < 0.85) return false;
        if (Math.hypot(a - 4.05, b - tz) < 0.85) return false;
      }
      // Enlarged terrace side walls unless climbing stairs, on church side walkways, or above
      const onChurchSideWalk = py >= 2.55 && b >= -30.0 && b <= -25.6 && a >= -36.2 && a <= 20.4;
      if (
        !onChurchSideWalk &&
        Math.abs(a) < TERRACE_HALF_W + 0.25 &&
        b < STAIR_END_Z + 0.25 &&
        b > TERRACE_END_Z - 0.2 &&
        py < 2.55
      ) {
        const onStairs = Math.abs(a) < 3.1 && b > STAIR_END_Z - 0.3;
        if (!onStairs) return false;
      }
      if (Math.abs(a) < 3.2 && b <= STAIR_START_Z && b > STAIR_END_Z) {
        const stairY = 0.3 * Math.min(10, Math.floor((STAIR_START_Z - b) / 0.4) + 1);
        if (stairY - py > 0.55) return false;
      }
      // West pasarela railings (keep player on bridge deck when near x ∈ [-32, -23.5])
      if (a >= -32.2 && a <= -23.6 && Math.abs(b) > 2.15 && Math.abs(b) < 2.75 && py < 0.95) {
        return false;
      }
      // Low SQUARE perimeter stone wall (jumpable!)
      const maxAbsWall = Math.max(Math.abs(a), Math.abs(b));
      const inSquareGate =
        (Math.abs(a) < 3.55 && Math.abs(b) > OUTER_WALL_RADIUS - 1.0) ||
        (Math.abs(b) < 3.55 && Math.abs(a) > OUTER_WALL_RADIUS - 1.0) ||
        (a > OUTER_WALL_RADIUS - 1.0 && b > 19.3 && b < 22.6);
      if (
        py < 0.55 &&
        maxAbsWall > OUTER_WALL_RADIUS - 0.48 &&
        maxAbsWall < OUTER_WALL_RADIUS + 0.48 &&
        !inSquareGate
      ) {
        return false;
      }
      // Fountain basin
      if (r < 2.4 && py < 0.62) return false;
      // Neva resting rug
      if (Math.hypot(a - world.neva.x, b - world.neva.z) < 0.98) return false;
      return true;
    };

    const applyKnockback = (fromX: number, fromZ: number, strength: number, lift: number) => {
      let dx = kopos.position.x - fromX;
      let dz = kopos.position.z - fromZ;
      const d = Math.hypot(dx, dz) || 1;
      dx /= d;
      dz /= d;
      knockVX = dx * strength;
      knockVZ = dz * strength;
      vy = Math.max(vy, lift);
      air = true;
      jumpsLeft = 1;
    };

    const resetDoveToStart = (dove: DoveEntity) => {
      const [sx, sy, sz] = dove.waypoints[0];
      dove.stepIndex = 0;
      dove.x = sx;
      dove.y = sy;
      dove.z = sz;
      dove.startX = sx;
      dove.startY = sy;
      dove.startZ = sz;
      dove.targetX = sx;
      dove.targetY = sy;
      dove.targetZ = sz;
      dove.flying = false;
      dove.flyT = 0;
      dove.group.position.set(sx, sy, sz);
    };

    const cancelActiveRace = (silent = false) => {
      if (activeRaceDoveId) {
        const dove = world.doves.find((d) => d.id === activeRaceDoveId);
        if (dove) {
          dove.routeGroup.visible = false;
          dove.altRouteGroup.visible = false;
          if (!dove.caught) {
            dove.beaconBeam.visible = false;
            dove.badgeSprite.visible = false;
            dove.ring.visible = false;
            resetDoveToStart(dove);
          }
        }
      }
      racePhase = 'none';
      activeRaceDoveId = null;
      racePhaseTimer = 0;
      raceElapsed = 0;
      lastCountdownBeep = -1;
      raceGoFlash = 0;
      if (!silent) showToast('Carrera cancelada', 1.8);
    };
    cancelRaceRef.current = () => cancelActiveRace(false);

    const setTreeOwnerVisual = (tree: (typeof world.trees)[number], owner: 'none' | 'kopos' | 'rustico') => {
      tree.owner = owner;
      tree.claimed = owner === 'kopos';
      if (owner === 'none') {
        tree.claimRing.visible = false;
        tree.puddle.visible = false;
        tree.markerSprite.visible = false;
      } else if (owner === 'kopos') {
        tree.claimRing.visible = true;
        tree.puddle.visible = true;
        tree.markerSprite.visible = true;
        (tree.claimRing.material as THREE.MeshBasicMaterial).color.setHex(0xffd23f);
        (tree.puddle.material as THREE.MeshBasicMaterial).color.setHex(0xf4d24f);
        (tree.markerSprite.material as THREE.SpriteMaterial).map = world.claimedTexKopos;
        (tree.markerSprite.material as THREE.SpriteMaterial).needsUpdate = true;
      } else {
        tree.claimRing.visible = true;
        tree.puddle.visible = true;
        tree.markerSprite.visible = true;
        (tree.claimRing.material as THREE.MeshBasicMaterial).color.setHex(0x18b099);
        (tree.puddle.material as THREE.MeshBasicMaterial).color.setHex(0x14b8a6);
        (tree.markerSprite.material as THREE.SpriteMaterial).map = world.claimedTexRustico;
        (tree.markerSprite.material as THREE.SpriteMaterial).needsUpdate = true;
      }
    };

    const setTrashOwnerVisual = (can: (typeof world.trashCans)[number], owner: 'none' | 'kopos' | 'fiona') => {
      can.challengeOwner = owner;
      if (owner === 'none') {
        can.challengeRing.visible = false;
      } else {
        can.challengeRing.visible = true;
        (can.challengeRing.material as THREE.MeshBasicMaterial).color.setHex(
          owner === 'kopos' ? 0x38bdf8 : 0xf97316,
        );
      }
    };

    const finishOrCancelChallenge = (cancelled: boolean) => {
      if (challengePhase === 'none' || !challengeAllyId) return;
      const ally = world.allies.find((a) => a.id === challengeAllyId);
      const isTrash = ally?.challengeType === 'trash';

      if (!cancelled && ally) {
        const koposScore = isTrash
          ? world.trashCans.filter((c) => c.knocked && c.challengeOwner === 'kopos').length
          : world.trees.filter((tr) => tr.owner === 'kopos').length;
        const rivalScore = isTrash
          ? world.trashCans.filter((c) => c.knocked && c.challengeOwner === 'fiona').length
          : world.trees.filter((tr) => tr.owner === 'rustico').length;

        if (koposScore > rivalScore) {
          ally.recruited = true;
          ally.state = 'following';
          ally.targetCanId = null;
          ally.targetTreeId = null;
          playChallengeResult(true);
          spawnHeart(ally.x, 1.85, ally.z, 0.52);
          spawnBurst(ally.x, 1.1, ally.z, 0xffd23f, 18, 3.0, 0.75, 1.2);
          showToast(
            `¡GANASTE ${koposScore}–${rivalScore}! ¡${ally.name} ahora es tu compañero!`,
            4.8,
          );
        } else {
          ally.state = 'neutral';
          ally.targetCanId = null;
          ally.targetTreeId = null;
          playChallengeResult(false);
          showToast(
            koposScore === rivalScore
              ? `¡Empate ${koposScore}–${rivalScore}! Vuelve a retar a ${ally.name}.`
              : `${ally.name} ganó ${rivalScore}–${koposScore}. ¡Inténtalo de nuevo!`,
            4.2,
          );
        }
      } else if (ally) {
        ally.state = 'neutral';
        ally.targetCanId = null;
        ally.targetTreeId = null;
        showToast('Reto cancelado', 1.8);
      }

      // Clear temporary challenge rings & Rústico temporary marks cleanly
      for (const can of world.trashCans) setTrashOwnerVisual(can, 'none');
      for (const tr of world.trees) {
        if (tr.owner === 'rustico') setTreeOwnerVisual(tr, 'none');
      }

      challengePhase = 'none';
      challengeAllyId = null;
      challengeTimer = 0;
      challengeCountdownLast = -1;
      challengeEndLast = -1;
      challengeGoFlash = 0;
    };
    cancelChallengeRef.current = () => finishOrCancelChallenge(true);

    const startAllyChallenge = (allyId: AllyId) => {
      unlockAudio();
      const ally = world.allies.find((a) => a.id === allyId);
      if (!ally || ally.recruited) return;
      if (racePhase !== 'none') cancelActiveRace(true);
      if (challengePhase !== 'none') finishOrCancelChallenge(true);

      setActiveAllyDialog(null);
      setNevaOpen(false);
      setActiveCat(null);
      setAllyMenuOpen(false);
      neutralPlayingTogether = false;

      // Reset board cleanly for the competitive mini-game
      if (ally.challengeType === 'trash') {
        for (const can of world.trashCans) {
          can.knocked = false;
          can.tipAngle = 0;
          can.restoreProgress = 0;
          can.cooldown = 0;
          can.canBody.rotation.x = 0;
          can.lid.position.set(0, 1.02, 0);
          can.lid.rotation.set(0, 0, 0);
          can.litterGroup.visible = false;
          can.progressRing.visible = false;
          setTrashOwnerVisual(can, 'none');
        }
        challengeTimer = 3.0;
        showToast('¡Reto de Fiona: deja más tarros botados en 30s!', 2.6);
      } else {
        for (const tr of world.trees) {
          setTreeOwnerVisual(tr, 'none');
        }
        challengeTimer = 3.0;
        showToast('¡Reto de Rústico: marca más árboles en 30s! Puedes reorinar los suyos.', 2.8);
      }

      challengeAllyId = allyId;
      challengePhase = 'countdown';
      challengeCountdownLast = 4;
      challengeEndLast = 6;
      challengeGoFlash = 0;
      ally.state = 'challenging';
      ally.targetCanId = null;
      ally.targetTreeId = null;
      ally.challengeActionTimer = 0;

      // Position rival facing Kopos briefly for dramatic start
      const d = Math.hypot(ally.x - kopos.position.x, ally.z - kopos.position.z);
      if (d > 4.5) {
        ally.x = kopos.position.x + Math.cos(kopos.rotation.y) * 2.4;
        ally.z = kopos.position.z + Math.sin(kopos.rotation.y) * 2.4;
      }
      ally.yaw = Math.atan2(kopos.position.x - ally.x, kopos.position.z - ally.z);
      idleTime = 0;
      sitBlend = 0;
      sleepBlend = 0;
    };
    startAllyChallengeRef.current = startAllyChallenge;

    const triggerBark = () => {
      unlockAudio();
      if (racePhase === 'preview' || racePhase === 'countdown') return;
      idleTime = 0;
      barkAnimTimer = 0.42;
      playKoposBark();

      // Expanding golden sound-wave ring around Kopos
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const rm = new THREE.Mesh(barkRingGeo, ringMat);
      rm.rotation.x = -Math.PI / 2;
      rm.position.set(kopos.position.x, kopos.position.y + 0.35, kopos.position.z);
      scene.add(rm);
      barkRings.push({ mesh: rm, life: 0, maxLife: 0.65 });
      spawnBurst(
        kopos.position.x + Math.sin(kopos.rotation.y) * 0.45,
        kopos.position.y + 0.62,
        kopos.position.z + Math.cos(kopos.rotation.y) * 0.45,
        0xfff3b0,
        6,
        1.5,
        0.32,
        0.8,
      );

      // Call over ALL unrecruited dogs roaming/playing in the plaza!
      let luredCount = 0;
      for (const ally of world.allies) {
        if (!ally.recruited && (ally.state === 'neutral' || ally.state === 'neutral_playing')) {
          ally.state = 'approaching_bark';
          luredCount += 1;
        }
      }
      if (luredCount > 0) {
        neutralPlayingTogether = false;
        showToast(
          luredCount === 2 ? '¡Guau! ¡Fiona y Rústico vienen hacia ti!' : '¡Guau! Un perro escuchó tu ladrido y se acerca.',
          2.2,
        );
      }
    };
    barkRef.current = triggerBark;

    const acceptCatMission = (catId: CatId) => {
      unlockAudio();
      if (challengePhase !== 'none') finishOrCancelChallenge(true);
      const cat = world.cats.find((c) => c.id === catId);
      if (!cat) return;
      const dove = world.doves.find((d) => d.id === cat.missionId);
      if (!dove || dove.caught) {
        setActiveCat(null);
        showToast(`¡Ya completaste la carrera de ${cat.name}!`, 2.4);
        return;
      }

      for (const d of world.doves) {
        d.routeGroup.visible = false;
        d.altRouteGroup.visible = false;
        d.beaconBeam.visible = false;
        d.badgeSprite.visible = false;
        d.ring.visible = false;
      }

      acceptedCats[catId] = true;
      activeRaceDoveId = dove.id;
      racePhase = 'preview';
      racePhaseTimer = 2.8;
      raceElapsed = 0;
      lastCountdownBeep = -1;
      raceGoFlash = 0;
      idleTime = 0;
      sitBlend = 0;
      sleepBlend = 0;

      resetDoveToStart(dove);
      dove.ring.visible = true;
      dove.beaconBeam.visible = true;
      dove.badgeSprite.visible = true;
      dove.routeGroup.visible = true;
      dove.altRouteGroup.visible = true;
      dove.routeRibbonMat.opacity = 0.85;

      kopos.position.set(dove.startPos.x, dove.startPos.y, dove.startPos.z);
      vy = 0;
      knockVX = 0;
      knockVZ = 0;
      air = false;
      jumpsLeft = 2;
      const goalYaw = Math.atan2(dove.goalPos.x - dove.startPos.x, dove.goalPos.z - dove.startPos.z);
      kopos.rotation.y = goalYaw;
      yaw = Math.atan2(dove.startPos.x - dove.goalPos.x, dove.startPos.z - dove.goalPos.z);
      pitch = 0.36;
      fpPitch = 0.06;

      playMidnaPurr();
      spawnBurst(cat.x, cat.y + 0.5, cat.z, 0xc792ea, 12, 2.0, 0.55, 1.0);
      showToast(`¡${cat.name} te muestra las rutas hacia la meta!`, 2.6);
      setActiveCat(null);
      setNevaOpen(false);
    };
    acceptCatRef.current = acceptCatMission;

    const getValidPerches = () =>
      world.perches.filter((pr) => pr.kind === 'building' || (pr.treeId !== null && !world.trees[pr.treeId].claimed));

    const sendPigeonToNewPerch = (pgn: (typeof world.pigeons)[number], avoidTreeId: number | null = null) => {
      const candidates = getValidPerches().filter((pr) =>
        avoidTreeId !== null ? pr.treeId !== avoidTreeId : pr.id !== pgn.perchId,
      );
      const pool = candidates.length > 0 ? candidates : getValidPerches();
      if (pool.length === 0) return;

      const occupied = new Set(world.pigeons.filter((o) => !o.caught && o.id !== pgn.id).map((o) => o.perchId));
      const freePool = pool.filter((pr) => !occupied.has(pr.id));
      const finalPool = freePool.length > 0 ? freePool : pool;
      const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
      pgn.startX = pgn.x;
      pgn.startY = pgn.y;
      pgn.startZ = pgn.z;
      pgn.targetX = pick.x;
      pgn.targetY = pick.y;
      pgn.targetZ = pick.z;
      pgn.perchId = pick.id;
      pgn.flying = true;
      pgn.flyT = 0;
    };

    const startClaimTree = (treeId: number) => {
      const tr = world.trees[treeId];
      if (!tr || peeTimer > 0 || rearUpTimer > 0 || sniffTimer > 0) return;
      const inRusticoDuel = challengePhase === 'active' && challengeAllyId === 'rustico';
      // Outside duel, skip already Kopos-claimed trees; during duel, allow re-peeing Rústico's trees!
      if (!inRusticoDuel && tr.claimed) return;
      if (inRusticoDuel && tr.owner === 'kopos') return;
      peeingTreeId = treeId;
      peeTimer = inRusticoDuel ? 0.65 : 1.05;
      peeDropCooldown = 0;
      const toTreeYaw = Math.atan2(tr.x - kopos.position.x, tr.z - kopos.position.z);
      kopos.rotation.y = toTreeYaw - Math.PI / 2;
      playPeeSplash();
      showToast(tr.owner === 'rustico' ? '¡Re-marcando árbol de Rústico!' : 'Marcando árbol...', 1.3);
    };

    const commandAllyDistract = (allyId: AllyId, dogId: number) => {
      unlockAudio();
      const ally = world.allies.find((a) => a.id === allyId);
      const dog = world.guardDogs.find((d) => d.id === dogId);
      if (!ally || !ally.recruited || !dog) return;
      // Release any dog previously distracted by this ally
      for (const d of world.guardDogs) {
        if (d.distractedByAllyId === allyId) d.distractedByAllyId = null;
      }
      // If another ally was distracting this dog, free them
      for (const other of world.allies) {
        if (other.id !== allyId && other.targetDogId === dogId) {
          other.targetDogId = null;
          other.state = 'following';
        }
      }
      ally.targetDogId = dog.id;
      ally.state = 'going_to_dog';
      setAllyMenuOpen(false);
      playGoldenBark();
      showToast(`¡${ally.name} fue a jugar con ${dog.name}!`, 2.6);
    };
    distractDogRef.current = commandAllyDistract;

    const stopAllyDistract = (allyId: AllyId) => {
      unlockAudio();
      const ally = world.allies.find((a) => a.id === allyId);
      for (const d of world.guardDogs) {
        if (d.distractedByAllyId === allyId) d.distractedByAllyId = null;
      }
      if (ally) {
        ally.targetDogId = null;
        if (ally.recruited) ally.state = 'following';
        playGoldenBark();
        showToast(`¡${ally.name} volvió contigo!`, 2.0);
      }
    };
    stopDistractRef.current = stopAllyDistract;

    const dismissAlly = (allyId: AllyId) => {
      unlockAudio();
      const ally = world.allies.find((a) => a.id === allyId);
      if (!ally || !ally.recruited) return;
      for (const d of world.guardDogs) {
        if (d.distractedByAllyId === allyId) d.distractedByAllyId = null;
      }
      ally.recruited = false;
      ally.targetDogId = null;
      ally.state = 'neutral';
      ally.sitBlend = 0;
      ally.sleepBlend = 0;
      ally.zs.forEach((z) => {
        z.visible = false;
      });
      setAllyMenuOpen(false);
      playGoldenBark();
      showToast(`Desreclutaste a ${ally.name}. Ahora juega libre en la plaza.`, 2.8);
    };
    dismissAllyRef.current = dismissAlly;

    const knockTrashCan = (canId: number) => {
      const can = world.trashCans[canId];
      if (!can || can.knocked) return;
      can.knocked = true;
      can.restoreProgress = 0;
      can.cooldown = 0.8;
      can.litterGroup.visible = true;
      can.progressRing.visible = false;
      trashAngerTimer = 5.5;
      if (challengePhase === 'active' && challengeAllyId === 'fiona') {
        setTrashOwnerVisual(can, 'kopos');
      }
      kopos.rotation.y = Math.atan2(can.x - kopos.position.x, can.z - kopos.position.z);
      rearUpTimer = 0.62;
      playTrashKnock();
      spawnBurst(can.x, 0.7 * can.scale, can.z, 0xfff0b8, can.size === 'large' ? 12 : 8, 2.2, 0.45, 0.9);

      if (challengePhase === 'active' && challengeAllyId === 'fiona') {
        const kCnt = world.trashCans.filter((c) => c.knocked && c.challengeOwner === 'kopos').length;
        const fCnt = world.trashCans.filter((c) => c.knocked && c.challengeOwner === 'fiona').length;
        showToast(`¡Bote para Kopos! (${kCnt} vs ${fCnt})`, 1.4);
        return;
      }

      const innerCans = world.trashCans.filter((c) => c.zone === 'inner');
      const outerCans = world.trashCans.filter((c) => c.zone === 'outer');
      const innerDown = innerCans.filter((c) => c.knocked).length;
      const outerDown = outerCans.filter((c) => c.knocked).length;

      if (!innerWon && innerDown >= innerCans.length) {
        innerWon = true;
        unlockBoneById('trash_inner');
        playStarFanfare();
        showToast(`¡Botaste los ${innerCans.length} botes de la plaza! ¡Hueso delicioso desbloqueado!`, 4.2);
      } else if (!outerWon && outerDown >= outerCans.length) {
        outerWon = true;
        unlockBoneById('trash_outer');
        playStarFanfare();
        showToast(`¡Botaste los ${outerCans.length} botes del jardín! ¡Hueso delicioso desbloqueado!`, 4.2);
      } else if (can.size === 'large') {
        showToast(
          `¡Bote GRANDE volcado! El cuidador tardará más (${can.zone === 'inner' ? `${innerDown}/${innerCans.length}` : `${outerDown}/${outerCans.length}`})`,
          2.2,
        );
      } else if (can.zone === 'inner' && !innerWon) {
        showToast(`¡Bote plaza ${innerDown}/${innerCans.length}!`, 1.7);
      } else if (can.zone === 'outer' && !outerWon) {
        showToast(`¡Bote jardín ${outerDown}/${outerCans.length}!`, 1.7);
      }
    };

    const grabItem = (familyId: number, itemId: number) => {
      if (carriedItem !== null || carriedCandyFamilyId !== null) return;
      const f = world.families[familyId];
      const item = f?.items[itemId];
      if (!f || !item || item.cooldown > 0) return;
      if (item.state !== 'bench' && item.state !== 'ground') return;

      const other = f.items[itemId === 0 ? 1 : 0];
      if (other && other.state === 'parent') {
        other.state = 'ground';
        other.x = f.parentX;
        other.z = f.parentZ;
        other.cooldown = 1.2;
        other.mesh.position.set(other.x, groundAt(other.x, other.z, 0.1) + 0.02, other.z);
        other.mesh.rotation.set(0, f.parentYaw, 0.25);
      }

      item.state = 'kopos';
      carriedItem = { familyId: f.id, itemId: item.id };
      f.targetItemId = item.id;
      f.parentState = 'chasing';
      f.alertSprite.visible = true;
      playBagGrab();

      const allOffBench = f.items.every((it) => it.state !== 'bench');
      if (allOffBench) {
        showToast(`¡Robaste ${item.label} (2/2)! ¡Escóndete en un arbusto si te siguen los perros!`, 3.2);
      } else {
        showToast(`¡Robaste ${item.label} (1/2)! ¡Corre de los perros y suéltalo (F)!`, 3.2);
      }
    };

    const dropCarriedItem = () => {
      if (carriedItem === null) return;
      const f = world.families[carriedItem.familyId];
      const item = f?.items[carriedItem.itemId];
      carriedItem = null;
      if (!f || !item) return;

      const fx = Math.sin(kopos.rotation.y);
      const fz = Math.cos(kopos.rotation.y);
      item.x = kopos.position.x + fx * 0.72;
      item.z = kopos.position.z + fz * 0.72;
      const dropY = groundAt(item.x, item.z, kopos.position.y);
      item.state = 'ground';
      item.cooldown = 1.6;
      item.mesh.position.set(item.x, dropY + 0.02, item.z);
      item.mesh.rotation.set(0, kopos.rotation.y, 0.25);
      f.targetItemId = item.id;
      f.parentState = 'fetching';
      playBagDrop();

      const remaining = f.items.find((it) => it.state === 'bench');
      if (remaining) {
        showToast(`¡Soltaste ${item.label}! Ahora roba ${remaining.label} de la banca`, 2.8);
      } else {
        showToast(`¡Las 2 cosas fuera! ¡Corre por el dulce y llévaselo a Neva!`, 2.8);
      }
    };

    const takeCandy = (familyId: number) => {
      const f = world.families[familyId];
      if (!f || f.candyTaken || f.parentState === 'guarding') return;
      if (carriedCandyFamilyId !== null) {
        if (candyHintCooldown <= 0) {
          candyHintCooldown = 2.0;
          showToast('¡Primero lleva este dulce a Bellota en lo más alto de la iglesia!', 2.8);
        }
        return;
      }
      if (carriedItem !== null) {
        if (candyHintCooldown <= 0) {
          candyHintCooldown = 2.0;
          showToast('¡Primero suelta el objeto que llevas (F) para agarrar el dulce!', 2.6);
        }
        return;
      }
      const missing = f.items.find((it) => it.state === 'bench');
      if (missing) {
        if (candyHintCooldown <= 0) {
          candyHintCooldown = 2.0;
          showToast(`¡Primero roba las 2 cosas de la banca (te falta ${missing.label})!`, 2.6);
        }
        return;
      }

      carriedCandyFamilyId = f.id;
      f.lollipop.visible = false;
      f.carriedLollipop.visible = true;
      f.kidTumbleTimer = 2.6;
      f.kidTumbleAge = 0;
      f.kidBouncePlayed = false;
      f.kidRollDir = Math.random() > 0.5 ? 1 : -1;
      const wasCounted = f.kidKnockedOnce;
      f.kidKnockedOnce = true;
      playBagGrab();
      playKidTumble();
      spawnBurst(f.kidX, 0.9, f.kidZ, 0xff7ad9, 12, 2.4, 0.55, 1.1);
      if (!wasCounted && !kidsWon && getKnockedKidsCount() >= totalKids) {
        registerKidKnock(false);
      } else {
        showToast('¡Tienes el dulce! ¡Llévaselo a Bellota en lo alto de la iglesia!', 3.8);
      }
    };

    const deliverCandyToBellota = () => {
      if (carriedCandyFamilyId === null) return;
      const f = world.families[carriedCandyFamilyId];
      carriedCandyFamilyId = null;
      if (!f) return;

      f.carriedLollipop.visible = false;
      f.candyTaken = true;
      playCandyEat();
      playHeartChime();
      for (let i = 0; i < 6; i++) {
        spawnHeart(
          world.bellota.x + (Math.random() - 0.5) * 0.9,
          world.bellota.y + 0.9 + Math.random() * 0.4,
          world.bellota.z + (Math.random() - 0.5) * 0.9,
          0.48,
        );
      }

      const delivered = world.families.filter((fam) => fam.candyTaken).length;
      if (!candyWon && delivered >= world.families.length) {
        candyWon = true;
        unlockBoneById('candy');
        playStarFanfare();
        showToast('¡Bellota feliz con los 3 dulces! ¡Hueso delicioso junto a ella!', 4.6);
      } else {
        showToast(
          `¡Bellota recibió el dulce (${delivered}/${world.families.length})! ♥ ¡Por el siguiente!`,
          3.2,
        );
      }
    };

    const triggerNearbyAction = () => {
      unlockAudio();
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      if (
        carriedCandyFamilyId !== null &&
        Math.hypot(px - world.bellota.x, pz - world.bellota.z) < 3.4 &&
        Math.abs(py - world.bellota.y) < 2.2
      ) {
        deliverCandyToBellota();
        return;
      }
      if (carriedItem !== null) {
        dropCarriedItem();
        return;
      }
      if (challengePhase === 'none' && racePhase === 'none') {
        for (const ally of world.allies) {
          if (
            !ally.recruited &&
            (ally.state === 'neutral' || ally.state === 'neutral_playing' || ally.state === 'approaching_bark') &&
            Math.hypot(px - ally.x, pz - ally.z) < 3.9
          ) {
            const next = activeAllyDialogRef.current === ally.id ? null : ally.id;
            setActiveAllyDialog(next);
            setActiveCat(null);
            setNevaOpen(false);
            if (next) playGoldenBark();
            return;
          }
        }
      }
      for (const cat of world.cats) {
        if (Math.hypot(px - cat.x, pz - cat.z) < 3.4) {
          const next = activeCatRef.current === cat.id ? null : cat.id;
          setActiveCat(next);
          setActiveAllyDialog(null);
          setNevaOpen(false);
          if (next) playMidnaPurr();
          return;
        }
      }
      if (Math.hypot(px - world.neva.x, pz - world.neva.z) < 2.8) {
        const nextOpen = !nevaOpenRef.current;
        setNevaOpen(nextOpen);
        setActiveCat(null);
        setActiveAllyDialog(null);
        if (nextOpen) playNevaGreet();
        return;
      }
      if (carriedCandyFamilyId === null) {
        for (const f of world.families) {
          for (const item of f.items) {
            if ((item.state === 'bench' || item.state === 'ground') && item.cooldown <= 0) {
              if (Math.hypot(px - item.x, pz - item.z) < 2.35) {
                grabItem(f.id, item.id);
                return;
              }
            }
          }
        }
      }
      for (const f of world.families) {
        if (!f.candyTaken && f.parentState !== 'guarding') {
          if (Math.hypot(px - f.kidX, pz - f.kidZ) < 2.15) {
            takeCandy(f.id);
            return;
          }
        }
      }
      if (py < 1.2) {
        let bestTree: { id: number; d: number } | null = null;
        const inRusticoDuel = challengePhase === 'active' && challengeAllyId === 'rustico';
        for (const tr of world.trees) {
          const canMark = inRusticoDuel ? tr.owner !== 'kopos' : !tr.claimed;
          if (canMark) {
            const d = Math.hypot(px - tr.x, pz - tr.z);
            if (d < 2.5 && (!bestTree || d < bestTree.d)) bestTree = { id: tr.id, d };
          }
        }
        if (bestTree) {
          startClaimTree(bestTree.id);
          return;
        }
      }
      let best: { id: number; d: number } | null = null;
      for (const can of world.trashCans) {
        if (!can.knocked && py < 1.2) {
          const d = Math.hypot(px - can.x, pz - can.z);
          if (d < 2.15 && (!best || d < best.d)) best = { id: can.id, d };
        }
      }
      if (best) knockTrashCan(best.id);
    };
    actionRef.current = triggerNearbyAction;

    const resetGame = () => {
      kopos.position.set(SPAWN.x, 0.13, SPAWN.z);
      kopos.rotation.y = Math.PI;
      kopos.scale.setScalar(KOPOS_SCALE);
      yaw = 0;
      pitch = 0.46;
      fpPitch = 0.04;
      vy = 0;
      knockVX = 0;
      knockVZ = 0;
      air = false;
      jumpsLeft = 2;
      doubleJumpSpin = 0;
      idleTime = 0;
      sitBlend = 0;
      sleepBlend = 0;
      koposZs.forEach((z) => {
        z.visible = false;
      });
      cancelActiveRace(true);
      finishOrCancelChallenge(true);
      innerWon = false;
      outerWon = false;
      candyWon = false;
      kidsWon = false;
      pigeonsWon = false;
      acceptedCats.midna = false;
      acceptedCats.mia = false;
      acceptedCats.nina = false;
      trashAngerTimer = 0;
      rearUpTimer = 0;
      peeTimer = 0;
      peeingTreeId = null;
      peeDropCooldown = 0;
      sniffTimer = 0;
      sniffSwapPlayed = false;
      sniffAllyId = null;
      barkAnimTimer = 0;
      neutralPlayTimer = 0;
      neutralPlayingTogether = false;
      heartCooldown = 0;
      heartChimeCooldown = 0;
      carriedItem = null;
      carriedCandyFamilyId = null;
      hiddenInBush = false;
      lastHiddenBushId = null;
      hideToastCooldown = 0;
      kickInvuln = 0;
      kidTumbleToastCooldown = 0;
      dogPushToastCooldown = 0;
      candyHintCooldown = 0;
      doveHintCooldown = 0;
      anyDogChasing = false;
      setNevaOpen(false);
      setActiveCat(null);
      setActiveAllyDialog(null);
      setAllyMenuOpen(false);

      for (const can of world.trashCans) {
        can.knocked = false;
        can.tipAngle = 0;
        can.restoreProgress = 0;
        can.cooldown = 0;
        can.canBody.rotation.x = 0;
        can.lid.position.set(0, 1.02, 0);
        can.lid.rotation.set(0, 0, 0);
        can.litterGroup.visible = false;
        can.progressRing.visible = false;
        setTrashOwnerVisual(can, 'none');
      }
      for (const art of world.artisans) {
        art.mess = 0;
        art.calmTimer = 0;
        art.blanket.rotation.set(0, 0, 0);
        art.head.rotation.y = 0;
        for (const it of art.items) {
          it.mesh.position.set(it.homeX, it.homeY, it.homeZ);
          it.mesh.rotation.set(0, it.homeRotY, 0);
        }
      }
      for (const b of world.hidingBushes) {
        b.rustle = 0;
        b.group.scale.set(1, 1, 1);
        b.group.rotation.z = 0;
      }
      for (const ct of world.caretakers) {
        ct.x = ct.patrolPoints[0][0];
        ct.z = ct.patrolPoints[0][1];
        ct.group.position.set(ct.x, 0.08, ct.z);
        ct.targetCanId = null;
        ct.sweeping = false;
        ct.chasingKopos = false;
        ct.shooCooldown = 0;
      }
      for (const f of world.families) {
        f.candyTaken = false;
        f.lollipop.visible = true;
        f.carriedLollipop.visible = false;
        f.kidTumbleTimer = 0;
        f.kidTumbleAge = 0;
        f.kidTumbleAngle = 0;
        f.kidBouncePlayed = false;
        f.kidKnockedOnce = false;
        f.kidGroup.rotation.set(0, Math.atan2(f.parentHomeX - f.kidX, f.parentHomeZ - f.kidZ), 0);
        f.parentX = f.parentHomeX;
        f.parentZ = f.parentHomeZ;
        f.parentState = 'guarding';
        f.targetItemId = null;
        f.kickTimer = 0;
        for (const item of f.items) {
          item.state = 'bench';
          item.x = item.homeX;
          item.z = item.homeZ;
          item.cooldown = 0;
          item.mesh.position.set(item.homeX, item.homeY, item.homeZ);
          item.mesh.rotation.set(0, 0, 0);
        }
        f.alertSprite.visible = false;
      }
      for (const dog of world.guardDogs) {
        dog.pushCooldown = 0;
        dog.lungeTimer = 0;
        dog.distractedByAllyId = null;
        dog.x = dog.centerX + Math.cos(dog.angle) * dog.orbitRadius;
        dog.z = dog.centerZ + Math.sin(dog.angle) * dog.orbitRadius;
        dog.group.position.set(dog.x, 0.04, dog.z);
        dog.body.rotation.set(0, 0, 0);
      }
      for (const ally of world.allies) {
        ally.recruited = false;
        ally.state = 'neutral';
        ally.targetDogId = null;
        ally.targetCanId = null;
        ally.targetTreeId = null;
        ally.sitBlend = 0;
        ally.sleepBlend = 0;
        ally.x = ally.homeX;
        ally.z = ally.homeZ;
        ally.group.position.set(ally.homeX, 0.06, ally.homeZ);
        ally.body.rotation.set(0, 0, 0);
        ally.head.rotation.set(0, 0, 0);
        ally.zs.forEach((z) => {
          z.visible = false;
        });
      }
      for (const tr of world.trees) {
        setTreeOwnerVisual(tr, 'none');
      }
      world.pigeons.forEach((pgn, i) => {
        const sp = world.perches[(i * 3) % world.perches.length];
        pgn.caught = false;
        pgn.flying = false;
        pgn.flyT = 0;
        pgn.perchId = sp.id;
        pgn.x = sp.x;
        pgn.y = sp.y;
        pgn.z = sp.z;
        pgn.group.visible = true;
        pgn.group.position.set(sp.x, sp.y, sp.z);
      });
      for (const dove of world.doves) {
        resetDoveToStart(dove);
        dove.caught = false;
        dove.group.visible = true;
        dove.ring.visible = false;
        dove.beaconBeam.visible = false;
        dove.badgeSprite.visible = false;
        dove.routeGroup.visible = false;
        dove.altRouteGroup.visible = false;
      }
      for (const ek of world.playground.extraKids) {
        ek.tumbleTimer = 0;
        ek.tumbleAge = 0;
        ek.tumbleAngle = 0;
        ek.bouncePlayed = false;
        ek.knockedOnce = false;
        ek.group.rotation.set(0, 0, 0);
      }
      for (const st of world.stars) {
        st.collected = false;
        st.unlocked = false;
        st.group.visible = false;
      }
      showToast(`¡Partida reiniciada! ¡A juntar los ${totalBones} huesos deliciosos!`, 2.8);
    };
    resetRef.current = resetGame;

    const keys: Record<string, number> = {};
    const jumpNow = () => {
      unlockAudio();
      if (racePhase === 'preview' || racePhase === 'countdown' || challengePhase === 'countdown') return;
      idleTime = 0;
      if (!air || jumpsLeft > 0) {
        const isDouble = air && jumpsLeft === 1;
        vy = isDouble ? 7.1 : 7.5;
        air = true;
        jumpsLeft = isDouble ? 0 : 1;
        if (isDouble) {
          doubleJumpSpin = Math.PI * 2;
          spawnBurst(kopos.position.x, kopos.position.y + 0.12, kopos.position.z, 0xfff3b0, 9, 1.8, 0.4, 0.9);
        } else {
          spawnBurst(kopos.position.x, kopos.position.y + 0.06, kopos.position.z, 0xf4eee0, 5, 1.1, 0.32, 0.95);
        }
        playJump(isDouble);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      unlockAudio();
      const key = e.key.toLowerCase();
      keys[key] = 1;
      if (e.key.startsWith('Arrow')) e.preventDefault();
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) jumpNow();
      }
      if ((e.code === 'KeyF' || key === 'f') && !e.repeat && racePhase !== 'preview' && racePhase !== 'countdown' && challengePhase !== 'countdown') {
        triggerNearbyAction();
      }
      if ((key === 'b' || key === 'l') && !e.repeat) {
        triggerBark();
      }
      if (key === 'v' && !e.repeat) {
        setFirstPerson((prev) => {
          const next = !prev;
          firstPersonRef.current = next;
          return next;
        });
      }
      if (key === 'escape') {
        setNevaOpen(false);
        setActiveCat(null);
        setActiveAllyDialog(null);
        setAllyMenuOpen(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = 0;
    };
    const onBlur = () => {
      for (const k in keys) keys[k] = 0;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    let jx = 0;
    let jz = 0;
    let pid: number | null = null;
    const drag = (e: PointerEvent) => {
      const r = joy.getBoundingClientRect();
      let x = (e.clientX - r.left - 60) / 45;
      let y = (e.clientY - r.top - 60) / 45;
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      jx = x;
      jz = y;
      knob.style.transform = `translate(${x * 35}px,${y * 35}px)`;
    };
    const onJoyDown = (e: PointerEvent) => {
      unlockAudio();
      pid = e.pointerId;
      joy.setPointerCapture(pid);
      drag(e);
    };
    const onJoyMove = (e: PointerEvent) => {
      if (e.pointerId === pid) drag(e);
    };
    const onJoyUp = () => {
      pid = null;
      jx = 0;
      jz = 0;
      knob.style.transform = '';
    };
    joy.addEventListener('pointerdown', onJoyDown);
    joy.addEventListener('pointermove', onJoyMove);
    joy.addEventListener('pointerup', onJoyUp);
    joy.addEventListener('pointercancel', onJoyUp);

    let cid: number | null = null;
    let lx = 0;
    let ly = 0;
    const cv = ren.domElement;
    const onCvDown = (e: PointerEvent) => {
      unlockAudio();
      cid = e.pointerId;
      lx = e.clientX;
      ly = e.clientY;
      cv.setPointerCapture(cid);
    };
    const onCvMove = (e: PointerEvent) => {
      if (e.pointerId !== cid) return;
      yaw -= (e.clientX - lx) * 0.008;
      if (firstPersonRef.current) {
        fpPitch = Math.max(-0.62, Math.min(0.88, fpPitch - (e.clientY - ly) * 0.0055));
      } else {
        pitch = Math.max(0.14, Math.min(1.22, pitch + (e.clientY - ly) * 0.005));
      }
      lx = e.clientX;
      ly = e.clientY;
    };
    const onCvUp = () => {
      cid = null;
    };
    cv.addEventListener('pointerdown', onCvDown);
    cv.addEventListener('pointermove', onCvMove);
    cv.addEventListener('pointerup', onCvUp);
    cv.addEventListener('pointercancel', onCvUp);

    const onRunDown = () => {
      unlockAudio();
      running = !running;
      setRunningUi(running);
    };
    jumpBtn.addEventListener('pointerdown', jumpNow);
    runBtn.addEventListener('pointerdown', onRunDown);

    const clock = new THREE.Clock();
    let frameId = 0;
    let hudTimer = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = ren.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateHidingBushes(dt: number, t: number) {
      if (hideToastCooldown > 0) hideToastCooldown -= dt;
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      let insideId: number | null = null;
      for (const b of world.hidingBushes) {
        if (Math.abs(py - b.y) < 1.25 && Math.hypot(px - b.x, pz - b.z) < b.radius) {
          insideId = b.id;
        }
        if (b.rustle > 0) {
          b.rustle = Math.max(0, b.rustle - dt * 2.2);
          b.group.rotation.z = Math.sin(t * 28 + b.id) * 0.08 * b.rustle;
          const sc = 1 + Math.sin(t * 22) * 0.04 * b.rustle;
          b.group.scale.set(sc, 1 / sc, sc);
        } else {
          b.group.rotation.z = 0;
          b.group.scale.set(1, 1, 1);
        }
      }

      const wasHidden = hiddenInBush;
      hiddenInBush = insideId !== null;
      if (insideId !== null && insideId !== lastHiddenBushId) {
        const b = world.hidingBushes[insideId];
        if (b) {
          b.rustle = 1.0;
          spawnBurst(px, py + 0.45, pz, 0x4ca64a, 7, 1.5, 0.4, 0.85);
          playBushRustle();
        }
        if (!wasHidden && hideToastCooldown <= 0) {
          hideToastCooldown = 2.8;
          showToast('¡Escondido en el arbusto! Los perros no te ven', 2.2);
        }
      } else if (!hiddenInBush && lastHiddenBushId !== null) {
        const b = world.hidingBushes[lastHiddenBushId];
        if (b) {
          b.rustle = 0.7;
          playBushRustle();
        }
      }
      lastHiddenBushId = insideId;

      const targetScale = hiddenInBush ? KOPOS_SCALE * 0.76 : KOPOS_SCALE;
      const curScale = kopos.scale.x;
      kopos.scale.setScalar(curScale + (targetScale - curScale) * Math.min(1, dt * 10));
    }

    function updateArtisans(dt: number, t: number) {
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      for (const art of world.artisans) {
        if (art.toastCooldown > 0) art.toastCooldown -= dt;
        const d = Math.hypot(px - art.x, pz - art.z);
        const onBlanket = py < 0.7 && d < art.radius;

        if (onBlanket) {
          if (art.mess < 0.25 && art.toastCooldown <= 0) {
            art.toastCooldown = 6.5;
            spawnBurst(px, 0.22, pz, 0xf2dfb8, 6, 1.3, 0.25, 0.65);
            showToast(`¡Ups! Desordenaste un poco la manta de ${art.name}.`, 2.2);
          }
          art.mess = Math.min(1, art.mess + dt * 4.5);
          art.calmTimer = 4.5;
          art.head.rotation.y = Math.sin(t * 7.2 + art.id) * 0.26;
        } else {
          if (art.calmTimer > 0) {
            art.calmTimer -= dt;
          } else if (art.mess > 0) {
            art.mess = Math.max(0, art.mess - dt * 0.65);
          }
          art.head.rotation.y = Math.sin(t * 0.9 + art.id * 1.7) * 0.14;
        }

        const m = art.mess;
        art.blanket.rotation.set(m * 0.025, m * (art.id === 0 ? 0.08 : -0.08), m * 0.02);
        art.blanket.position.y = 0.02 + m * 0.012;
        for (const it of art.items) {
          it.mesh.position.set(
            it.homeX + it.messX * m,
            it.homeY,
            it.homeZ + it.messZ * m,
          );
          it.mesh.rotation.set(
            it.messRotX * m,
            it.homeRotY + m * 0.65,
            it.messRotZ * m,
          );
        }
      }
    }

    function updateCaretakers(dt: number, t: number) {
      if (trashAngerTimer > 0) trashAngerTimer -= dt;
      const claimedIds = new Set<number>();

      const inFionaChallenge = challengePhase === 'active' && challengeAllyId === 'fiona';
      const allActive = !innerWon || !outerWon || inFionaChallenge;
      for (const ct of world.caretakers) {
        ct.group.visible = !ct.challengeOnly || inFionaChallenge;
        ct.targetCanId = null;
        if (ct.challengeOnly && !inFionaChallenge) continue;
        if (!allActive) continue;
        let bestId: number | null = null;
        let bestDist = Infinity;
        for (const can of world.trashCans) {
          if (!can.knocked) continue;
          if (!inFionaChallenge) {
            if (can.zone === 'inner' && innerWon) continue;
            if (can.zone === 'outer' && outerWon) continue;
          }
          if (claimedIds.has(can.id)) continue;
          const d = Math.hypot(ct.x - can.x, ct.z - can.z);
          if (d < bestDist) {
            bestDist = d;
            bestId = can.id;
          }
        }
        if (bestId !== null) {
          ct.targetCanId = bestId;
          claimedIds.add(bestId);
        }
      }

      const px = kopos.position.x;
      const pz = kopos.position.z;

      for (const ct of world.caretakers) {
        if (ct.challengeOnly && !inFionaChallenge) continue;
        if (ct.shooCooldown > 0) ct.shooCooldown -= dt;
        const dKopos = Math.hypot(px - ct.x, pz - ct.z);
        ct.chasingKopos = false;
        ct.sweeping = false;

        let targetX = ct.patrolPoints[ct.patrolIndex][0];
        let targetZ = ct.patrolPoints[ct.patrolIndex][1];
        let speed = inFionaChallenge ? 3.8 : 2.1;

        const canChase =
          !inFionaChallenge &&
          !hiddenInBush &&
          trashAngerTimer > 0 &&
          kopos.position.y < 1.25 &&
          dKopos < 8.5 &&
          ct.shooCooldown <= 0;

        if (canChase && (ct.targetCanId === null || dKopos < 3.8)) {
          ct.chasingKopos = true;
          targetX = px;
          targetZ = pz;
          speed = 3.55;
          if (dKopos < 1.15) {
            ct.shooCooldown = 1.75;
            applyKnockback(ct.x, ct.z, 6.8, 3.6);
            spawnBurst(px, kopos.position.y + 0.5, pz, 0xffffff, 6, 1.6, 0.35, 0.9);
            playShoo();
            showToast('¡El cuidador te espantó!', 1.5);
          }
        } else if (ct.targetCanId !== null) {
          const can = world.trashCans[ct.targetCanId];
          targetX = can.x;
          targetZ = can.z;
          speed = inFionaChallenge ? 5.4 : 3.0;
          const dCan = Math.hypot(ct.x - can.x, ct.z - can.z);
          if (dCan < 1.05 + can.scale * 0.25) {
            ct.sweeping = true;
            speed = 0;
            can.restoreProgress += (inFionaChallenge ? dt * 2.15 : dt) / can.restoreDuration;
            can.progressRing.visible = true;
            can.progressRing.scale.setScalar(1.15 - can.restoreProgress * 0.45);
            const lookYaw = Math.atan2(can.x - ct.x, can.z - ct.z);
            let dy = lookYaw - ct.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            ct.yaw += dy * Math.min(1, dt * 9);

            if (can.restoreProgress >= 1) {
              const prevOwner = can.challengeOwner;
              can.knocked = false;
              can.restoreProgress = 0;
              can.progressRing.visible = false;
              can.litterGroup.visible = false;
              setTrashOwnerVisual(can, 'none');
              ct.targetCanId = null;
              playTrashRestore();
              if (inFionaChallenge && prevOwner !== 'none') {
                showToast(
                  prevOwner === 'kopos'
                    ? '¡El cuidador levantó uno de tus tarros (-1)!'
                    : '¡El cuidador levantó un tarro de Fiona (-1)!',
                  1.7,
                );
              } else {
                showToast('¡Un cuidador levantó un bote!', 1.7);
              }
            }
          }
        }

        if (speed > 0) {
          let dx = targetX - ct.x;
          let dz = targetZ - ct.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.45 && ct.targetCanId === null && !ct.chasingKopos) {
            ct.patrolIndex = (ct.patrolIndex + 1) % ct.patrolPoints.length;
          } else if (dist > 0.05) {
            dx /= dist;
            dz /= dist;
            let nx = ct.x + dx * speed * dt;
            let nz = ct.z + dz * speed * dt;
            const fDist = Math.hypot(nx, nz);
            if (fDist < 3.05 && fDist > 0.01) {
              const push = (3.05 - fDist) * 1.1;
              nx += (nx / fDist) * push;
              nz += (nz / fDist) * push;
            }
            ct.x = nx;
            ct.z = nz;
            const moveYaw = Math.atan2(dx, dz);
            let dy = moveYaw - ct.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            ct.yaw += dy * Math.min(1, dt * 8);
          }
        }

        ct.group.position.set(ct.x, 0.08, ct.z);
        ct.group.rotation.y = ct.yaw;

        if (ct.sweeping) {
          ct.leftLeg.rotation.x = 0.25;
          ct.rightLeg.rotation.x = -0.15;
          ct.rightArm.rotation.x = -0.65 + Math.sin(t * 16) * 0.44;
          ct.rightArm.rotation.z = Math.sin(t * 8) * 0.28;
          ct.leftArm.rotation.x = -0.45;
          ct.head.rotation.x = 0.35;
        } else {
          const freq = ct.chasingKopos ? 12.5 : ct.targetCanId !== null ? 10.5 : 7.5;
          const stride = Math.sin(t * freq);
          ct.leftLeg.rotation.x = stride * 0.6;
          ct.rightLeg.rotation.x = -stride * 0.6;
          ct.leftArm.rotation.x = -stride * 0.48;
          ct.rightArm.rotation.x = ct.chasingKopos ? -0.95 + stride * 0.25 : stride * 0.22 - 0.15;
          ct.rightArm.rotation.z = 0;
          ct.head.rotation.x = 0;
        }
      }
    }

    function updateFamilies(dt: number, t: number) {
      if (kickInvuln > 0) kickInvuln -= dt;
      if (kidTumbleToastCooldown > 0) kidTumbleToastCooldown -= dt;
      if (candyHintCooldown > 0) candyHintCooldown -= dt;
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      for (const f of world.families) {
        if (f.kickTimer > 0) f.kickTimer -= dt;
        for (const item of f.items) {
          if (item.cooldown > 0) item.cooldown -= dt;
        }

        // Juicy fall-and-bounce animation for family kids!
        if (f.kidTumbleTimer > 0) {
          f.kidTumbleTimer -= dt;
          f.kidTumbleAge += dt;
          const b = computeKidBounce(f.kidTumbleAge, f.kidTumbleTimer, 0.08, f.kidX, f.kidZ, f.kidBouncePlayed);
          if (b.hitBounce) {
            f.kidBouncePlayed = true;
            playKidBounce();
            spawnBurst(f.kidX, 0.2, f.kidZ, 0xe8d9be, 6, 1.5, 0.35, 0.85);
          }
          f.kidGroup.position.y = b.y;
          f.kidGroup.rotation.x = b.rotX;
          f.kidGroup.rotation.z = b.rotZ * f.kidRollDir;
        } else {
          f.kidGroup.rotation.x += (0 - f.kidGroup.rotation.x) * Math.min(1, dt * 10);
          f.kidGroup.rotation.z += (0 - f.kidGroup.rotation.z) * Math.min(1, dt * 10);
          f.kidGroup.position.y = 0.08 + Math.abs(Math.sin(t * 2.5 + f.id)) * 0.06;
        }

        // Auto-grab uncarried bench/ground item on close contact
        if (carriedItem === null && carriedCandyFamilyId === null && py < 1.1) {
          for (const item of f.items) {
            if (
              item.cooldown <= 0 &&
              (item.state === 'bench' || item.state === 'ground') &&
              Math.hypot(px - item.x, pz - item.z) < 1.25
            ) {
              grabItem(f.id, item.id);
              break;
            }
          }
        }

        // Held item in Kopos's mouth
        for (const item of f.items) {
          if (item.state === 'kopos') {
            const fx = Math.sin(kopos.rotation.y);
            const fz = Math.cos(kopos.rotation.y);
            item.x = px + fx * 0.64;
            item.z = pz + fz * 0.64;
            item.mesh.position.set(item.x, py + 0.5 + Math.abs(Math.sin(phase)) * 0.06, item.z);
            item.mesh.rotation.set(0.15, kopos.rotation.y, 0);
          }
        }

        // Carried lollipop in Kopos's mouth
        if (carriedCandyFamilyId === f.id) {
          const fx = Math.sin(kopos.rotation.y);
          const fz = Math.cos(kopos.rotation.y);
          f.carriedLollipop.visible = true;
          f.carriedLollipop.position.set(
            px + fx * 0.56,
            py + 0.52 + Math.abs(Math.sin(phase)) * 0.06,
            pz + fz * 0.56,
          );
          f.carriedLollipop.rotation.set(0.12, kopos.rotation.y, 0);
        } else {
          f.carriedLollipop.visible = false;
        }

        const activeItem =
          f.targetItemId !== null ? f.items[f.targetItemId] : f.items.find((it) => it.state !== 'bench') ?? null;

        let moveTargetX = f.parentHomeX;
        let moveTargetZ = f.parentHomeZ;
        let speed = 0;

        if (f.parentState === 'guarding') {
          f.alertSprite.visible = false;
          const dKid = Math.hypot(px - f.kidX, pz - f.kidZ);
          const dPar = Math.hypot(px - f.parentX, pz - f.parentZ);
          if (!hiddenInBush && dKid < 6) {
            const look = Math.atan2(px - f.parentX, pz - f.parentZ);
            let dy = look - f.parentYaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            f.parentYaw += dy * Math.min(1, dt * 7);
          }
          if (!hiddenInBush && !f.candyTaken && py < 1.3 && kickInvuln <= 0 && (dKid < 2.55 || dPar < 1.85)) {
            kickInvuln = 0.75;
            f.kickTimer = 0.45;
            applyKnockback(f.kidX, f.kidZ, 9.6, 5.0);
            spawnBurst(px, py + 0.45, pz, 0xffe4b5, 8, 2.0, 0.4, 0.9);
            playKick();
            showToast(`¡El papá te pateó! ¡Quítale las 2 cosas (${f.colorName}) de la banca!`, 2.9);
          }
        } else if (f.parentState === 'chasing') {
          if (hiddenInBush) {
            f.alertSprite.visible = false;
            moveTargetX = f.parentHomeX;
            moveTargetZ = f.parentHomeZ;
            speed = 2.0;
          } else {
            f.alertSprite.visible = true;
            moveTargetX = px;
            moveTargetZ = pz;
            speed = 4.6;
            if (Math.hypot(px - f.parentX, pz - f.parentZ) < 1.25) {
              const target = activeItem && activeItem.state === 'kopos' ? activeItem : getCarriedStealItem();
              if (target && target.familyId === f.id) {
                if (carriedItem?.familyId === f.id && carriedItem?.itemId === target.id) {
                  carriedItem = null;
                }
                target.state = 'parent';
                f.targetItemId = target.id;
                playBagDrop();
                showToast(`¡El papá recuperó ${target.label}! Vuelve a la banca.`, 2.4);
              }
              f.parentState = 'returning';
            }
          }
        } else if (f.parentState === 'fetching') {
          f.alertSprite.visible = true;
          const groundTarget =
            activeItem && activeItem.state === 'ground'
              ? activeItem
              : f.items.find((it) => it.state === 'ground') ?? null;
          if (!groundTarget) {
            f.parentState = 'returning';
          } else {
            f.targetItemId = groundTarget.id;
            moveTargetX = groundTarget.x;
            moveTargetZ = groundTarget.z;
            speed = 4.8;
            if (Math.hypot(groundTarget.x - f.parentX, groundTarget.z - f.parentZ) < 1.05) {
              groundTarget.state = 'parent';
              f.parentState = 'returning';
              showToast(`¡El papá recogió ${groundTarget.label} y camina a la banca!`, 2.0);
            }
          }
        } else if (f.parentState === 'returning') {
          f.alertSprite.visible = false;
          speed = 2.4;
          const heldByParent = f.items.find((it) => it.state === 'parent') ?? null;
          if (heldByParent) {
            moveTargetX = heldByParent.homeX;
            moveTargetZ = heldByParent.homeZ;
            if (Math.hypot(heldByParent.homeX - f.parentX, heldByParent.homeZ - f.parentZ) < 1.15) {
              heldByParent.state = 'bench';
              heldByParent.x = heldByParent.homeX;
              heldByParent.z = heldByParent.homeZ;
              heldByParent.mesh.position.set(heldByParent.homeX, heldByParent.homeY, heldByParent.homeZ);
              heldByParent.mesh.rotation.set(0, 0, 0);
              heldByParent.cooldown = 0.6;
              f.targetItemId = null;
            }
          } else {
            const otherKopos = f.items.find((it) => it.state === 'kopos');
            const otherGround = f.items.find((it) => it.state === 'ground');
            if (otherKopos) {
              f.targetItemId = otherKopos.id;
              f.parentState = 'chasing';
            } else if (otherGround) {
              f.targetItemId = otherGround.id;
              f.parentState = 'fetching';
            } else {
              moveTargetX = f.parentHomeX;
              moveTargetZ = f.parentHomeZ;
              if (Math.hypot(f.parentHomeX - f.parentX, f.parentHomeZ - f.parentZ) < 0.75) {
                f.parentState = 'guarding';
              }
            }
          }
        }

        // Bump family kid to knock them down
        if (f.parentState !== 'guarding' && py < 1.3 && Math.hypot(px - f.kidX, pz - f.kidZ) < 1.45) {
          if (!f.candyTaken && carriedCandyFamilyId !== f.id) {
            takeCandy(f.id);
          } else if (f.kidTumbleTimer <= 0) {
            f.kidTumbleTimer = 2.6;
            f.kidTumbleAge = 0;
            f.kidBouncePlayed = false;
            f.kidRollDir = Math.random() > 0.5 ? 1 : -1;
            const wasCounted = f.kidKnockedOnce;
            f.kidKnockedOnce = true;
            playKidTumble();
            spawnBurst(f.kidX, 0.5, f.kidZ, 0xfff0b8, 7, 1.8, 0.35, 0.9);
            if (!wasCounted) {
              registerKidKnock(false);
            } else if (kidTumbleToastCooldown <= 0) {
              kidTumbleToastCooldown = 2.0;
              showToast('¡Ups! ¡Botaste a un niño!', 1.5);
            }
          }
        }

        if (speed > 0) {
          let dx = moveTargetX - f.parentX;
          let dz = moveTargetZ - f.parentZ;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.08) {
            dx /= dist;
            dz /= dist;
            let nx = f.parentX + dx * speed * dt;
            let nz = f.parentZ + dz * speed * dt;
            const fDist = Math.hypot(nx, nz);
            if (fDist < 3.0 && fDist > 0.01) {
              const push = (3.0 - fDist) * 1.1;
              nx += (nx / fDist) * push;
              nz += (nz / fDist) * push;
            }
            f.parentX = nx;
            f.parentZ = nz;
            const moveYaw = Math.atan2(dx, dz);
            let dy = moveYaw - f.parentYaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            f.parentYaw += dy * Math.min(1, dt * 8);
          }
        }

        f.parentGroup.position.set(f.parentX, 0.08, f.parentZ);
        f.parentGroup.rotation.y = f.parentYaw;

        const held = f.items.find((it) => it.state === 'parent');
        if (held) {
          const fx = Math.sin(f.parentYaw);
          const fz = Math.cos(f.parentYaw);
          held.mesh.position.set(f.parentX + fx * 0.45, 0.92, f.parentZ + fz * 0.45);
          held.mesh.rotation.set(0, f.parentYaw, 0);
        }

        if (f.kickTimer > 0) {
          f.parentRightLeg.rotation.x = -1.35 * Math.sin((f.kickTimer / 0.45) * Math.PI);
          f.parentLeftLeg.rotation.x = 0.2;
          f.parentRightArm.rotation.x = -0.7;
          f.parentLeftArm.rotation.x = 0.5;
        } else if (speed > 0.1) {
          const stride = Math.sin(t * (speed > 3.5 ? 12.5 : 7.2));
          f.parentLeftLeg.rotation.x = stride * 0.6;
          f.parentRightLeg.rotation.x = -stride * 0.6;
          f.parentLeftArm.rotation.x = -stride * 0.5;
          f.parentRightArm.rotation.x = held ? -0.9 : stride * 0.5;
        } else {
          f.parentLeftLeg.rotation.x = 0;
          f.parentRightLeg.rotation.x = 0;
          f.parentLeftArm.rotation.x = 0;
          f.parentRightArm.rotation.x = 0;
        }
      }

      if (
        carriedCandyFamilyId !== null &&
        Math.hypot(px - world.bellota.x, pz - world.bellota.z) < 2.9 &&
        Math.abs(py - world.bellota.y) < 1.9
      ) {
        deliverCandyToBellota();
      }
    }

    function updateGuardDogs(dt: number, t: number) {
      if (dogPushToastCooldown > 0) dogPushToastCooldown -= dt;
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;
      anyDogChasing = false;

      for (const dog of world.guardDogs) {
        if (dog.pushCooldown > 0) dog.pushCooldown -= dt;
        if (dog.lungeTimer > 0) dog.lungeTimer -= dt;

        // Play happily in place with the recruited ally (Fiona or Rústico)!
        if (dog.distractedByAllyId !== null) {
          const ally = world.allies.find((a) => a.id === dog.distractedByAllyId);
          if (!ally) {
            dog.distractedByAllyId = null;
          } else {
            const ang = t * 2.8 + Math.PI;
            dog.x = dog.playX + Math.cos(ang) * 0.72;
            dog.z = dog.playZ + Math.sin(ang) * 0.72;
            dog.yaw = Math.atan2(ally.x - dog.x, ally.z - dog.z);
            const hop = Math.abs(Math.sin(t * 9.5)) * 0.24;
            dog.group.position.set(dog.x, 0.04 + hop, dog.z);
            dog.group.rotation.y = dog.yaw;
            // Play-bow pose!
            dog.body.rotation.x = 0.28 + Math.sin(t * 10) * 0.1;
            dog.tail.rotation.y = Math.sin(t * 20 + dog.id) * 0.65;
            const stride = Math.sin(t * 14);
            dog.legs.forEach((leg, i) => {
              leg.rotation.x = stride * (i < 2 ? 0.55 : -0.35);
            });
            continue;
          }
        }
        dog.body.rotation.x += (0 - dog.body.rotation.x) * Math.min(1, dt * 8);

        // If Kopos is hidden inside a bush OR high up on the church stairs/roof, dogs can't reach him!
        const koposSafeOnChurch = py > 2.2 && pz < STAIR_END_Z + 1.0;
        const chasingForCandy = !hiddenInBush && carriedCandyFamilyId !== null;
        const chasingForItem = !hiddenInBush && carriedItem !== null && carriedItem.familyId === dog.familyId;
        const chasing = chasingForCandy || chasingForItem;

        if (chasing) {
          anyDogChasing = true;
          const speed = chasingForCandy
            ? carriedCandyFamilyId === dog.familyId
              ? 5.75
              : 5.3
            : 5.6;
          // Dogs stop barking at the foot of the church stairs if Kopos climbs up to Bellota
          const targetX = koposSafeOnChurch ? Math.max(-2.6, Math.min(2.6, px)) : px;
          const targetZ = koposSafeOnChurch ? STAIR_START_Z + 1.2 : pz;
          let dx = targetX - dog.x;
          let dz = targetZ - dog.z;
          const dist = Math.hypot(dx, dz) || 1;
          if (dist > 0.45) {
            dx /= dist;
            dz /= dist;
            let nx = dog.x + dx * speed * dt;
            let nz = dog.z + dz * speed * dt;
            const fDist = Math.hypot(nx, nz);
            if (fDist < 3.05 && fDist > 0.01) {
              const push = (3.05 - fDist) * 1.1;
              nx += (nx / fDist) * push;
              nz += (nz / fDist) * push;
            }
            dog.x = nx;
            dog.z = nz;
            const moveYaw = Math.atan2(dx, dz);
            let dy = moveYaw - dog.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            dog.yaw += dy * Math.min(1, dt * 10);
          }

          if (!koposSafeOnChurch && dog.pushCooldown <= 0 && py < 1.25 && dist < 1.45) {
            dog.pushCooldown = 1.6;
            dog.lungeTimer = 0.38;
            applyKnockback(dog.x, dog.z, 7.6, 2.5);
            playBigDogBark();

            if (chasingForCandy && carriedCandyFamilyId !== null) {
              const f = world.families[carriedCandyFamilyId];
              carriedCandyFamilyId = null;
              if (f) {
                f.carriedLollipop.visible = false;
                f.lollipop.visible = true;
              }
              spawnBurst(px, py + 0.5, pz, 0xff7ad9, 10, 2.2, 0.45, 1.0);
              showToast('¡Guau! ¡Un perro te quitó el dulce! Vuelve con el niño', 2.8);
            } else if (chasingForItem && carriedItem !== null) {
              const f = world.families[carriedItem.familyId];
              const item = f?.items[carriedItem.itemId];
              carriedItem = null;
              if (f && item) {
                const fx = Math.sin(kopos.rotation.y);
                const fz = Math.cos(kopos.rotation.y);
                item.x = px + fx * 0.65;
                item.z = pz + fz * 0.65;
                const dropY = groundAt(item.x, item.z, py);
                item.state = 'ground';
                item.cooldown = 1.6;
                item.mesh.position.set(item.x, dropY + 0.02, item.z);
                item.mesh.rotation.set(0, kopos.rotation.y, 0.35);
                f.targetItemId = item.id;
                f.parentState = 'fetching';
                f.alertSprite.visible = true;
                spawnBurst(item.x, dropY + 0.3, item.z, 0xffe4b5, 10, 2.1, 0.45, 1.0);
                showToast(`¡El perro te botó ${item.label}! ¡Su dueño va a buscarlo ahí!`, 3.0);
              }
            }
          }
        } else {
          dog.angle += dog.orbitSpeed * dt;
          const targetX = dog.centerX + Math.cos(dog.angle) * dog.orbitRadius;
          const targetZ = dog.centerZ + Math.sin(dog.angle) * dog.orbitRadius;
          const dx = targetX - dog.x;
          const dz = targetZ - dog.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.35) {
            const retSpeed = 3.8;
            dog.x += (dx / dist) * Math.min(dist, retSpeed * dt);
            dog.z += (dz / dist) * Math.min(dist, retSpeed * dt);
          } else {
            dog.x = targetX;
            dog.z = targetZ;
          }

          const dKopos = Math.hypot(px - dog.x, pz - dog.z);
          if (!hiddenInBush && dKopos < 3.6 && py < 1.35) {
            const look = Math.atan2(px - dog.x, pz - dog.z);
            let dy = look - dog.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            dog.yaw += dy * Math.min(1, dt * 10);
          } else if (dist > 0.01) {
            const moveYaw = Math.atan2(dx, dz);
            let dy = moveYaw - dog.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            dog.yaw += dy * Math.min(1, dt * 8);
          }

          if (!hiddenInBush && dog.pushCooldown <= 0 && py < 1.25 && dKopos < 1.85) {
            dog.pushCooldown = 1.45;
            dog.lungeTimer = 0.35;
            applyKnockback(dog.x, dog.z, 8.2, 2.2);
            spawnBurst(px, py + 0.35, pz, 0xe8d9be, 7, 1.8, 0.35, 0.9);
            playBigDogBark();
            if (dogPushToastCooldown <= 0) {
              dogPushToastCooldown = 1.8;
              showToast('¡Guau! Un perro guardián te empujó', 1.7);
            }
          }
        }

        const hop = dog.lungeTimer > 0 ? Math.sin((dog.lungeTimer / 0.35) * Math.PI) * 0.28 : 0;
        dog.group.position.set(dog.x, 0.04 + hop, dog.z);
        dog.group.rotation.y = dog.yaw;
        dog.tail.rotation.y = Math.sin(t * (chasing ? 15 : 9) + dog.id) * 0.45;

        const stride = Math.sin(t * (chasing ? 14 : 8.5) + dog.id * 1.4);
        dog.legs.forEach((leg, i) => {
          leg.rotation.x = stride * (i === 0 || i === 3 ? 0.65 : -0.65);
        });
      }
    }

    const _allySocketVec = new THREE.Vector3();
    function positionAllyLegsAttached(ally: AllyDogRig, groundLock = false) {
      if (groundLock) {
        let minPawY = Infinity;
        for (let i = 0; i < ally.legs.length; i++) {
          const [lx, ly, lz] = ally.legRestPositions[i];
          _allySocketVec.set(lx, ly - ally.bodyRestY, lz).applyEuler(ally.body.rotation);
          const legLen = ly * 0.85;
          const pawR = ly * 0.15;
          const reachY =
            -legLen * Math.cos(ally.legs[i].rotation.x) * Math.cos(ally.legs[i].rotation.z) - pawR;
          const pawY = ally.body.position.y + _allySocketVec.y + reachY;
          if (pawY < minPawY) minPawY = pawY;
        }
        if (Number.isFinite(minPawY)) {
          ally.body.position.y -= minPawY;
        }
      }
      for (let i = 0; i < ally.legs.length; i++) {
        const [lx, ly, lz] = ally.legRestPositions[i];
        _allySocketVec.set(lx, ly - ally.bodyRestY, lz).applyEuler(ally.body.rotation);
        ally.legs[i].position.set(
          ally.body.position.x + _allySocketVec.x,
          ally.body.position.y + _allySocketVec.y,
          ally.body.position.z + _allySocketVec.z,
        );
      }
    }

    function updateAlliesAndChallenge(
      dt: number,
      t: number,
      koposRunning: boolean,
      koposSitBlend: number,
      koposSleepBlend: number,
    ) {
      if (challengeGoFlash > 0) challengeGoFlash = Math.max(0, challengeGoFlash - dt);

      // Advance recruit mini-game state machine (countdown -> active -> result)
      if (challengePhase === 'countdown' && challengeAllyId) {
        challengeTimer -= dt;
        const sec = Math.max(1, Math.ceil(challengeTimer));
        if (sec < challengeCountdownLast && sec >= 1 && sec <= 3) {
          challengeCountdownLast = sec;
          playCountdownBeep(false);
        }
        if (challengeTimer <= 0) {
          challengePhase = 'active';
          challengeTimer = 30.0;
          challengeGoFlash = 0.9;
          challengeEndLast = 6;
          playCountdownBeep(true);
        }
      } else if (challengePhase === 'active' && challengeAllyId) {
        challengeTimer -= dt;
        const sec = Math.max(1, Math.ceil(challengeTimer));
        if (sec <= 5 && sec >= 1 && sec < challengeEndLast) {
          challengeEndLast = sec;
          playCountdownBeep(false);
        }
        if (challengeTimer <= 0) {
          finishOrCancelChallenge(false);
        }
      }

      // Periodically let unrecruited dogs meet up and play happily together!
      const unrecruitedFree = world.allies.filter(
        (a) => !a.recruited && (a.state === 'neutral' || a.state === 'neutral_playing'),
      );
      if (unrecruitedFree.length === 2 && challengePhase === 'none') {
        neutralPlayTimer += dt;
        const cycle = neutralPlayTimer % 20;
        const shouldPlay = cycle > 4.5 && cycle < 14.5;
        if (shouldPlay && !neutralPlayingTogether) {
          neutralPlayingTogether = true;
          const midX = (unrecruitedFree[0].x + unrecruitedFree[1].x) * 0.5;
          const midZ = (unrecruitedFree[0].z + unrecruitedFree[1].z) * 0.5;
          const fD = Math.hypot(midX, midZ);
          const safeScale = fD < 7.0 && fD > 0.1 ? 11.0 / fD : 1.0;
          for (const u of unrecruitedFree) {
            u.state = 'neutral_playing';
            u.playX = Math.max(-22, Math.min(22, midX * safeScale));
            u.playZ = Math.max(-22, Math.min(22, midZ * safeScale));
          }
        } else if (!shouldPlay && neutralPlayingTogether) {
          neutralPlayingTogether = false;
          for (const u of unrecruitedFree) u.state = 'neutral';
        }
      } else if (neutralPlayingTogether) {
        neutralPlayingTogether = false;
      }

      const px = kopos.position.x;
      const pz = kopos.position.z;

      for (let ai = 0; ai < world.allies.length; ai++) {
        const g = world.allies[ai];
        const otherUnrecruited = world.allies.find((o) => o.id !== g.id) ?? null;

        g.badgeSprite.visible = !g.recruited && challengePhase === 'none';
        g.nameSprite.visible = g.recruited || (challengePhase !== 'none' && challengeAllyId === g.id);
        g.badgeSprite.position.set(g.x, (g.id === 'rustico' ? 2.45 : 2.15) + Math.sin(t * 2.6 + ai) * 0.08, g.z);
        g.nameSprite.position.set(g.x, g.id === 'rustico' ? 2.42 : 2.12, g.z);

        let movingSpeed = 0;
        let hop = 0;
        let isPlaying = false;
        let rearActive = false;
        let peeActive = false;
        let wantSit = 0;
        let wantSleep = 0;

        if (g.state === 'neutral') {
          g.wanderAngle += dt * (ai === 0 ? 0.24 : -0.2);
          const rad = ai === 0 ? 14.5 : 17.0;
          const tx = Math.sin(g.wanderAngle) * rad;
          const tz = Math.cos(g.wanderAngle) * rad;
          const dx = tx - g.x;
          const dz = tz - g.z;
          const dist = Math.hypot(dx, dz) || 1;
          movingSpeed = 2.2;
          if (dist > 0.25) {
            let nx = g.x + (dx / dist) * movingSpeed * dt;
            let nz = g.z + (dz / dist) * movingSpeed * dt;
            const fDist = Math.hypot(nx, nz);
            if (fDist < 3.4 && fDist > 0.01) {
              nx += (nx / fDist) * (3.4 - fDist);
              nz += (nz / fDist) * (3.4 - fDist);
            }
            g.x = nx;
            g.z = nz;
            const look = Math.atan2(dx, dz);
            let dy = look - g.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            g.yaw += dy * Math.min(1, dt * 6);
          }
        } else if (g.state === 'neutral_playing') {
          const dPlay = Math.hypot(g.playX - g.x, g.playZ - g.z);
          if (dPlay > 2.4) {
            movingSpeed = 5.4;
            const dx = (g.playX - g.x) / dPlay;
            const dz = (g.playZ - g.z) / dPlay;
            g.x += dx * movingSpeed * dt;
            g.z += dz * movingSpeed * dt;
            const look = Math.atan2(dx, dz);
            let dy = look - g.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            g.yaw += dy * Math.min(1, dt * 9);
          } else {
            isPlaying = true;
            const ang = t * 2.7 + (ai === 0 ? 0 : Math.PI);
            g.x = g.playX + Math.cos(ang) * 0.9;
            g.z = g.playZ + Math.sin(ang) * 0.9;
            const lookX = otherUnrecruited ? otherUnrecruited.x - g.x : g.playX - g.x;
            const lookZ = otherUnrecruited ? otherUnrecruited.z - g.z : g.playZ - g.z;
            g.yaw = Math.atan2(lookX, lookZ);
            hop = Math.abs(Math.sin(t * 9.0 + ai * 1.4)) * 0.24;
          }
        } else if (g.state === 'approaching_bark') {
          // Fan out to separate left/right spots around Kopos so called dogs never overlap!
          const slotAngle = ai === 0 ? -0.9 : 0.9;
          const slotX = px + Math.sin(kopos.rotation.y + slotAngle) * 2.55;
          const slotZ = pz + Math.cos(kopos.rotation.y + slotAngle) * 2.55;
          const dSlot = Math.hypot(slotX - g.x, slotZ - g.z);
          if (dSlot > 0.65) {
            movingSpeed = 6.2;
            const dx = (slotX - g.x) / dSlot;
            const dz = (slotZ - g.z) / dSlot;
            let nx = g.x + dx * movingSpeed * dt;
            let nz = g.z + dz * movingSpeed * dt;
            const fDist = Math.hypot(nx, nz);
            if (fDist < 3.2 && fDist > 0.01) {
              nx += (nx / fDist) * (3.2 - fDist);
              nz += (nz / fDist) * (3.2 - fDist);
            }
            g.x = nx;
            g.z = nz;
            const look = Math.atan2(dx, dz);
            let dy = look - g.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            g.yaw += dy * Math.min(1, dt * 10);
          } else {
            g.yaw = Math.atan2(px - g.x, pz - g.z);
            g.challengeActionTimer += dt;
            hop = Math.abs(Math.sin(t * 7.5 + ai)) * 0.08;
            if (g.challengeActionTimer > 4.5) {
              g.challengeActionTimer = 0;
              g.state = 'neutral';
            }
          }
        } else if (g.state === 'challenging') {
          if (challengePhase === 'countdown') {
            g.yaw = Math.atan2(px - g.x, pz - g.z);
            hop = Math.abs(Math.sin(t * 10 + ai)) * 0.09;
          } else if (challengePhase === 'active') {
            if (g.challengeType === 'trash') {
              // Fiona sprints to standing trash cans and knocks them down!
              let targetCan =
                g.targetCanId !== null ? world.trashCans[g.targetCanId] : null;
              if (!targetCan || targetCan.knocked) {
                let best: (typeof world.trashCans)[number] | null = null;
                let bestD = Infinity;
                for (const c of world.trashCans) {
                  if (c.knocked) continue;
                  const d = Math.hypot(c.x - g.x, c.z - g.z);
                  if (d < bestD) {
                    bestD = d;
                    best = c;
                  }
                }
                g.targetCanId = best ? best.id : null;
                targetCan = best;
              }
              if (targetCan) {
                const dx = targetCan.x - g.x;
                const dz = targetCan.z - g.z;
                const dist = Math.hypot(dx, dz) || 1;
                if (dist > 1.35) {
                  movingSpeed = 6.2;
                  let nx = g.x + (dx / dist) * movingSpeed * dt;
                  let nz = g.z + (dz / dist) * movingSpeed * dt;
                  const fDist = Math.hypot(nx, nz);
                  if (fDist < 3.1 && fDist > 0.01) {
                    nx += (nx / fDist) * (3.1 - fDist);
                    nz += (nz / fDist) * (3.1 - fDist);
                  }
                  g.x = nx;
                  g.z = nz;
                  const look = Math.atan2(dx, dz);
                  let dy = look - g.yaw;
                  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
                  g.yaw += dy * Math.min(1, dt * 10);
                } else {
                  rearActive = true;
                  g.yaw = Math.atan2(dx, dz);
                  g.challengeActionTimer += dt;
                  if (g.challengeActionTimer > 0.45) {
                    g.challengeActionTimer = 0;
                    targetCan.knocked = true;
                    targetCan.restoreProgress = 0;
                    targetCan.litterGroup.visible = true;
                    targetCan.cooldown = 1.0;
                    setTrashOwnerVisual(targetCan, 'fiona');
                    playTrashKnock();
                    spawnBurst(targetCan.x, 0.7, targetCan.z, 0xf97316, 10, 2.2, 0.45, 1.0);
                    g.targetCanId = null;
                  }
                }
              }
            } else {
              // Rústico sprints to trees not owned by him and re-pees them!
              let targetTree =
                g.targetTreeId !== null ? world.trees[g.targetTreeId] : null;
              if (!targetTree || targetTree.owner === 'rustico') {
                let best: (typeof world.trees)[number] | null = null;
                let bestD = Infinity;
                for (const tr of world.trees) {
                  if (tr.owner === 'rustico') continue;
                  const d = Math.hypot(tr.x - g.x, tr.z - g.z);
                  const score = d + (tr.owner === 'kopos' ? -2.2 : 0);
                  if (score < bestD) {
                    bestD = score;
                    best = tr;
                  }
                }
                g.targetTreeId = best ? best.id : null;
                targetTree = best;
              }
              if (targetTree) {
                const dx = targetTree.x - g.x;
                const dz = targetTree.z - g.z;
                const dist = Math.hypot(dx, dz) || 1;
                if (dist > 1.75) {
                  movingSpeed = 6.0;
                  let nx = g.x + (dx / dist) * movingSpeed * dt;
                  let nz = g.z + (dz / dist) * movingSpeed * dt;
                  const fDist = Math.hypot(nx, nz);
                  if (fDist < 3.1 && fDist > 0.01) {
                    nx += (nx / fDist) * (3.1 - fDist);
                    nz += (nz / fDist) * (3.1 - fDist);
                  }
                  g.x = nx;
                  g.z = nz;
                  const look = Math.atan2(dx, dz);
                  let dy = look - g.yaw;
                  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
                  g.yaw += dy * Math.min(1, dt * 10);
                } else {
                  peeActive = true;
                  g.yaw = Math.atan2(dx, dz) - Math.PI / 2;
                  g.challengeActionTimer += dt;
                  if (g.challengeActionTimer > 0.85) {
                    g.challengeActionTimer = 0;
                    const stole = targetTree.owner === 'kopos';
                    setTreeOwnerVisual(targetTree, 'rustico');
                    spawnBurst(targetTree.x, 0.45, targetTree.z, 0x18b099, 8, 1.8, 0.4, 0.9);
                    if (stole) {
                      showToast('¡Rústico te robó un árbol!', 1.5);
                    }
                    g.targetTreeId = null;
                  }
                }
              }
            }
          }
        } else if (g.state === 'following') {
          const offsetAngle = ai === 0 ? -1.35 : 1.35;
          const desiredX = px + Math.sin(kopos.rotation.y + Math.PI + offsetAngle) * 2.65;
          const desiredZ = pz + Math.cos(kopos.rotation.y + Math.PI + offsetAngle) * 2.65;
          const dDesired = Math.hypot(desiredX - g.x, desiredZ - g.z);
          const dKopos = Math.hypot(px - g.x, pz - g.z);

          if (dDesired > 0.95 && dKopos > 2.25 && kopos.position.y < 2.6) {
            movingSpeed = koposRunning || dKopos > 4.5 ? 9.8 : 4.5;
            const dx = (desiredX - g.x) / dDesired;
            const dz = (desiredZ - g.z) / dDesired;
            let nx = g.x + dx * movingSpeed * dt;
            let nz = g.z + dz * movingSpeed * dt;
            const fDist = Math.hypot(nx, nz);
            if (fDist < 3.1 && fDist > 0.01) {
              nx += (nx / fDist) * (3.1 - fDist);
              nz += (nz / fDist) * (3.1 - fDist);
            }
            g.x = nx;
            g.z = nz;
            const look = Math.atan2(dx, dz);
            let dy = look - g.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            g.yaw += dy * Math.min(1, dt * 10);
          } else if (dKopos < 4.5 && kopos.position.y < 2.2) {
            wantSit = koposSitBlend > 0.35 && koposSleepBlend < 0.35 ? 1 : 0;
            wantSleep = koposSleepBlend >= 0.35 ? 1 : 0;
          }
        } else if (g.state === 'going_to_dog' && g.targetDogId !== null) {
          const dog = world.guardDogs.find((d) => d.id === g.targetDogId);
          if (!dog) {
            g.state = 'following';
            g.targetDogId = null;
          } else {
            const dx = dog.x - g.x;
            const dz = dog.z - g.z;
            const dist = Math.hypot(dx, dz) || 1;
            movingSpeed = 6.9;
            if (dist > 1.65) {
              g.x += (dx / dist) * movingSpeed * dt;
              g.z += (dz / dist) * movingSpeed * dt;
              const look = Math.atan2(dx, dz);
              let dy = look - g.yaw;
              dy = Math.atan2(Math.sin(dy), Math.cos(dy));
              g.yaw += dy * Math.min(1, dt * 10);
            } else {
              g.state = 'playing';
              g.playX = (g.x + dog.x) * 0.5;
              g.playZ = (g.z + dog.z) * 0.5;
              dog.distractedByAllyId = g.id;
              dog.playX = g.playX;
              dog.playZ = g.playZ;
              playGoldenBark();
              spawnBurst(g.playX, 0.9, g.playZ, 0xfff0b2, 10, 2.0, 0.5, 1.0);
              showToast(`¡${dog.name} está jugando con ${g.name}! ¡Aprovecha!`, 3.0);
            }
          }
        } else if (g.state === 'playing' && g.targetDogId !== null) {
          const dog = world.guardDogs.find((d) => d.id === g.targetDogId);
          if (!dog) {
            g.state = 'following';
            g.targetDogId = null;
          } else {
            isPlaying = true;
            const ang = t * 2.8;
            g.x = g.playX + Math.cos(ang) * 0.78;
            g.z = g.playZ + Math.sin(ang) * 0.78;
            g.yaw = Math.atan2(dog.x - g.x, dog.z - g.z);
            hop = Math.abs(Math.sin(t * 9.5 + 1.0)) * 0.24;
          }
        }

        g.sitBlend = THREE.MathUtils.damp(g.sitBlend, wantSit, 5.0, dt);
        g.sleepBlend = THREE.MathUtils.damp(g.sleepBlend, wantSleep, 4.0, dt);

        g.group.position.set(g.x, groundAt(g.x, g.z, 0) + hop, g.z);
        g.group.rotation.y = g.yaw;
        g.body.position.set(0, g.bodyRestY, 0);
        g.body.rotation.set(0, 0, 0);
        g.body.scale.set(1, 1, 1);
        g.head.rotation.set(0, 0, 0);
        const allyHeadRestY = g.id === 'fiona' ? 0.44 : 0.68;
        const allyHeadRestZ = g.id === 'fiona' ? 0.74 : 0.66;
        g.head.position.set(0, allyHeadRestY, allyHeadRestZ);
        g.legs.forEach((leg, i) => {
          const [lx, ly, lz] = g.legRestPositions[i];
          leg.position.set(lx, ly, lz);
          leg.rotation.set(0, 0, 0);
        });

        let attachLegsToBody = true;
        if (isPlaying) {
          g.body.rotation.x = 0.26 + Math.sin(t * 10 + ai) * 0.09;
          g.head.rotation.x = -0.14;
          g.tail.rotation.y = Math.sin(t * 22 + ai) * 0.72;
          const stride = Math.sin(t * 14 + ai);
          g.legs.forEach((leg, i) => {
            leg.rotation.x = stride * (i < 2 ? 0.52 : -0.34);
          });
        } else if (rearActive) {
          const k = Math.sin(Math.min(1, g.challengeActionTimer / 0.45) * Math.PI);
          g.body.rotation.x = -k * 0.72;
          g.body.position.y = g.bodyRestY + k * 0.2;
          g.legs[0].rotation.x = -k * 1.15;
          g.legs[1].rotation.x = -k * 1.15;
          g.legs[2].rotation.x = k * 0.16;
          g.legs[3].rotation.x = k * 0.16;
        } else if (peeActive) {
          g.body.rotation.z = 0.14;
          g.legs[3].rotation.x = 0.28;
          g.legs[3].rotation.z = -1.1;
        } else if (g.sleepBlend > 0.02) {
          // Sleeping flat: belly on ground, stretched neck, CHIN TOUCHING y = 0!
          const sb = g.sleepBlend;
          const breath = Math.sin(t * 1.8 + ai) * 0.04;
          const sleepBodyY = g.id === 'fiona' ? 0.34 : 0.31;
          const sleepHeadY = g.id === 'fiona' ? -0.10 : -0.14;
          const sleepHeadZ = g.id === 'fiona' ? 0.82 : 0.78;
          g.body.position.y = THREE.MathUtils.lerp(g.bodyRestY, sleepBodyY, sb);
          g.body.rotation.x = sb * 0.04;
          g.body.rotation.z = sb * 0.03;
          g.body.scale.y = 1 + sb * breath;
          g.head.position.set(
            0,
            THREE.MathUtils.lerp(allyHeadRestY, sleepHeadY, sb),
            THREE.MathUtils.lerp(allyHeadRestZ, sleepHeadZ, sb),
          );
          g.head.rotation.x = sb * 0.16;
          g.head.rotation.z = sb * 0.08;
          attachLegsToBody = false;
          for (let i = 0; i < g.legs.length; i++) {
            const [lx, ly, lz] = g.legRestPositions[i];
            const isFront = i < 2;
            const flatY = 0.12;
            g.legs[i].position.set(
              lx,
              THREE.MathUtils.lerp(ly, flatY, sb),
              lz + (isFront ? sb * 0.14 : -sb * 0.12),
            );
            g.legs[i].rotation.x = sb * (isFront ? -1.48 : 1.44);
          }
        } else if (g.sitBlend > 0.02) {
          // Seated haunches flush on y = 0, subtle alternating front paw lift, upper half sways!
          const sb = g.sitBlend;
          const sway = Math.sin(t * 2.0 + ai);
          const sitRx = g.id === 'fiona' ? -0.44 : -0.5;
          const sitBodyY = g.id === 'fiona' ? 0.62 : 0.7;
          g.body.position.x = sb * sway * 0.05;
          g.body.position.y = THREE.MathUtils.lerp(g.bodyRestY, sitBodyY, sb);
          g.body.rotation.x = sb * sitRx;
          g.body.rotation.z = sb * sway * 0.14;
          g.head.rotation.x = sb * Math.abs(sitRx);
          g.head.rotation.z = -sb * sway * 0.1;
          attachLegsToBody = false;
          for (let i = 0; i < g.legs.length; i++) {
            const [lx, ly, lz] = g.legRestPositions[i];
            if (i < 2) {
              // Subtle alternating lift on the front paws while swaying!
              const pawLift = Math.max(0, i === 0 ? sway : -sway) * 0.16;
              g.legs[i].position.set(lx, ly + pawLift * sb * 0.42, lz);
              g.legs[i].rotation.set(-pawLift * sb * 1.15, 0, 0);
            } else {
              // Hind legs fold forward flat along y = 0 under seated haunches
              g.legs[i].position.set(
                lx,
                THREE.MathUtils.lerp(ly, 0.12, sb),
                lz + sb * 0.16,
              );
              g.legs[i].rotation.x = -sb * 1.48;
            }
          }
        } else {
          const stride = Math.sin(t * (movingSpeed > 5 ? 16 : movingSpeed > 0.1 ? 8 : 0));
          g.legs.forEach((leg, i) => {
            leg.rotation.x = movingSpeed > 0.1 ? stride * (i === 0 || i === 3 ? 0.58 : -0.58) : 0;
          });
        }
        if (attachLegsToBody) {
          positionAllyLegsAttached(g, rearActive);
        }

        g.tongue.visible = (g.sitBlend > 0.35 && g.sleepBlend < 0.25) || movingSpeed > 6.5;

        g.tail.rotation.y =
          g.sleepBlend > 0.5
            ? Math.sin(t * 1.1 + ai) * 0.1
            : isPlaying
              ? Math.sin(t * 22 + ai) * 0.72
              : Math.sin(t * (movingSpeed > 5 ? 15 : g.recruited ? 11 : 7) + ai) * 0.48;

        // Floating Z's when resting asleep beside Kopos
        g.zs.forEach((sp, zi) => {
          if (g.sleepBlend > 0.5) {
            sp.visible = true;
            const k = (t * 0.36 + zi / 3 + ai * 0.2) % 1;
            sp.position.set(g.x + 0.2 + k * 0.45, 0.78 + k * 0.9, g.z + 0.25);
            sp.scale.setScalar(0.2 + k * 0.24);
            sp.material.opacity = (1 - k) * g.sleepBlend;
          } else {
            sp.visible = false;
          }
        });
      }

      // Gentle dog-to-dog separation so Fiona & Rústico never overlap or clip into each other!
      if (world.allies.length >= 2) {
        for (let i = 0; i < world.allies.length; i++) {
          for (let j = i + 1; j < world.allies.length; j++) {
            const a = world.allies[i];
            const b = world.allies[j];
            if (a.state === 'challenging' || b.state === 'challenging') continue;
            if (a.state === 'playing' || b.state === 'playing') continue;
            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const dist = Math.hypot(dx, dz);
            const minSep = 2.0;
            if (dist < minSep) {
              const nx = dist > 0.001 ? dx / dist : 1;
              const nz = dist > 0.001 ? dz / dist : 0;
              const push = (minSep - dist) * 0.5;
              a.x -= nx * push;
              a.z -= nz * push;
              b.x += nx * push;
              b.z += nz * push;
              a.group.position.x = a.x;
              a.group.position.z = a.z;
              b.group.position.x = b.x;
              b.group.position.z = b.z;
            }
          }
        }
      }
    }

    function updateCatsAndDoves(dt: number, t: number) {
      if (doveHintCooldown > 0) doveHintCooldown -= dt;
      if (raceGoFlash > 0) raceGoFlash = Math.max(0, raceGoFlash - dt);

      // Advance race preview -> countdown -> racing state machine
      if (activeRaceDoveId) {
        const raceDove = world.doves.find((d) => d.id === activeRaceDoveId);
        if (!raceDove || raceDove.caught) {
          racePhase = 'none';
          activeRaceDoveId = null;
        } else if (racePhase === 'preview') {
          racePhaseTimer -= dt;
          raceDove.routeRibbonMat.opacity = 0.65 + Math.sin(t * 5) * 0.2;
          if (racePhaseTimer <= 0) {
            racePhase = 'countdown';
            racePhaseTimer = 3.0;
            lastCountdownBeep = 4;
            // Re-lock camera behind Kopos looking cleanly toward the finish goal
            yaw = Math.atan2(raceDove.startPos.x - raceDove.goalPos.x, raceDove.startPos.z - raceDove.goalPos.z);
            pitch = 0.36;
          }
        } else if (racePhase === 'countdown') {
          racePhaseTimer -= dt;
          const sec = Math.max(1, Math.ceil(racePhaseTimer));
          if (sec < lastCountdownBeep && sec >= 1 && sec <= 3) {
            lastCountdownBeep = sec;
            playCountdownBeep(false);
          }
          if (racePhaseTimer <= 0) {
            racePhase = 'racing';
            raceElapsed = 0;
            raceGoFlash = 1.0;
            lastCountdownBeep = 0;
            playCountdownBeep(true);
            raceDove.routeRibbonMat.opacity = 0.34;
            // Launch the tórtola off her starting post onto the first parkour platform!
            if (raceDove.stepIndex === 0 && !raceDove.flying) {
              raceDove.stepIndex = 1;
              const [tx, ty, tz] = raceDove.waypoints[1];
              raceDove.startX = raceDove.x;
              raceDove.startY = raceDove.y;
              raceDove.startZ = raceDove.z;
              raceDove.targetX = tx;
              raceDove.targetY = ty;
              raceDove.targetZ = tz;
              raceDove.flying = true;
              raceDove.flyT = 0;
              spawnBurst(raceDove.x, raceDove.y + 0.3, raceDove.z, 0xffe09c, 10, 2.0, 0.5, 1.0);
              playDoveChirp();
            }
          }
        } else if (racePhase === 'racing') {
          raceElapsed += dt;
          raceDove.routeRibbonMat.opacity = 0.28 + Math.sin(t * 3.5) * 0.08;
        }
      }

      for (const cat of world.cats) {
        cat.tail.rotation.z = Math.sin(t * 2.2 + cat.x) * 0.25;
        cat.markerSprite.position.y = cat.y + 1.05 + Math.sin(t * 2.4 + cat.z) * 0.07;
        const accepted = acceptedCats[cat.id];
        cat.markerSprite.scale.setScalar(accepted ? 0.56 : 0.72 + Math.sin(t * 3.0) * 0.05);
      }

      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      for (const dove of world.doves) {
        if (dove.caught) continue;
        const isActiveRace = activeRaceDoveId === dove.id;
        dove.ring.visible = isActiveRace;
        dove.beaconBeam.visible = isActiveRace;
        dove.badgeSprite.visible = isActiveRace;
        dove.altRouteGroup.visible = isActiveRace;

        if (isActiveRace) {
          const rs = 0.98 + Math.sin(t * 5.0) * 0.14;
          dove.ring.scale.set(rs, rs, 1);
          dove.badgeSprite.position.y = 1.05 + Math.sin(t * 4.2) * 0.1;
          // Pulse checkpoint ring on current target step & shimmer goal beam!
          dove.checkpointRings.forEach((rm, idx) => {
            const isTarget = idx + 1 === dove.stepIndex;
            const isGoal = idx === dove.checkpointRings.length - 1;
            const sc = isTarget ? 1.15 + Math.sin(t * 7) * 0.15 : isGoal ? 1.05 + Math.sin(t * 4) * 0.08 : 0.85;
            rm.scale.set(sc, sc, 1);
            (rm.material as THREE.MeshBasicMaterial).opacity = isTarget ? 0.95 : isGoal ? 0.85 : 0.35;
          });
          dove.goalBeam.rotation.y += dt * 0.9;
        }

        const completeRaceWin = (finishTime: string) => {
          dove.caught = true;
          dove.flying = false;
          dove.group.visible = false;
          dove.routeGroup.visible = false;
          dove.altRouteGroup.visible = false;
          dove.beaconBeam.visible = false;
          dove.badgeSprite.visible = false;
          dove.ring.visible = false;
          racePhase = 'none';
          activeRaceDoveId = null;
          spawnBurst(dove.goalPos.x, dove.goalPos.y + 0.65, dove.goalPos.z, 0xffd23f, 26, 3.8, 0.95, 1.35);
          spawnBurst(dove.goalPos.x, dove.goalPos.y + 0.65, dove.goalPos.z, 0xfff4df, 14, 2.5, 0.6, 1.0);
          playDoveChirp();
          playStarFanfare();
          const st = world.stars.find((s) => s.id === dove.id);
          if (st && !st.collected) {
            st.unlocked = true;
            st.collected = true;
            st.group.visible = false;
          }
          const gotAll = world.stars.every((s) => s.collected);
          showToast(
            gotAll
              ? `¡META antes que la ${dove.label} en ${finishTime}s! ¡Todos los huesos conseguidos!`
              : `¡Llegaste primero a la meta en ${finishTime}s! ¡Hueso conseguido!`,
            4.6,
          );
        };

        const failRaceByDove = () => {
          dove.routeGroup.visible = false;
          dove.altRouteGroup.visible = false;
          dove.beaconBeam.visible = false;
          dove.badgeSprite.visible = false;
          dove.ring.visible = false;
          resetDoveToStart(dove);
          racePhase = 'none';
          activeRaceDoveId = null;
          racePhaseTimer = 0;
          raceElapsed = 0;
          playChallengeResult(false);
          showToast(
            `¡La ${dove.label} llegó primero a la meta! Habla con la gata para reintentar.`,
            4.0,
          );
        };

        // Player wins strictly by reaching the finish goal arch BEFORE the tórtola!
        if (isActiveRace && racePhase === 'racing') {
          const goalDistXZ = Math.hypot(px - dove.goalPos.x, pz - dove.goalPos.z);
          if (goalDistXZ < 2.95 && Math.abs(py - dove.goalPos.y) < 2.4) {
            completeRaceWin(raceElapsed.toFixed(1));
            continue;
          }
        }

        if (dove.flying) {
          // Steady comfortable cruising speed (~3.25 units/s) over long 16-step courses
          const segDist = Math.hypot(
            dove.targetX - dove.startX,
            dove.targetY - dove.startY,
            dove.targetZ - dove.startZ,
          );
          const segDur = Math.max(0.95, segDist / 3.25);
          dove.flyT += dt / segDur;
          const k = Math.min(1, dove.flyT);
          dove.x = dove.startX + (dove.targetX - dove.startX) * k;
          dove.z = dove.startZ + (dove.targetZ - dove.startZ) * k;
          dove.y = dove.startY + (dove.targetY - dove.startY) * k + Math.sin(k * Math.PI) * 1.6;
          const flap = Math.sin(t * 22) * 0.95;
          dove.leftWing.rotation.z = flap;
          dove.rightWing.rotation.z = -flap;
          dove.group.position.set(dove.x, dove.y, dove.z);
          dove.group.rotation.y = Math.atan2(dove.targetX - dove.startX, dove.targetZ - dove.startZ);
          if (k >= 1) {
            if (isActiveRace && racePhase === 'racing') {
              if (dove.stepIndex < dove.waypoints.length - 1) {
                // NEVER stop midway — fly continuously waypoint to waypoint until the finish line (meta)!
                dove.stepIndex += 1;
                const [tx, ty, tz] = dove.waypoints[dove.stepIndex];
                dove.startX = dove.x;
                dove.startY = dove.y;
                dove.startZ = dove.z;
                dove.targetX = tx;
                dove.targetY = ty;
                dove.targetZ = tz;
                dove.flyT = 0;
                spawnBurst(dove.x, dove.y + 0.25, dove.z, 0xffe09c, 6, 1.4, 0.38, 0.85);
              } else {
                // Tórtola reached the goal FIRST — player loses this race and can retry!
                failRaceByDove();
              }
            } else {
              dove.flying = false;
              dove.flyT = 0;
            }
          }
          continue;
        }

        const isLast = dove.stepIndex === dove.waypoints.length - 1;
        const bob = Math.abs(Math.sin(t * (isLast ? 5.2 : 3.2) + dove.stepIndex)) * (isLast ? 0.22 : 0.08);
        dove.group.position.set(dove.x, dove.y + bob, dove.z);
        dove.group.rotation.y = Math.sin(t * 1.8 + dove.stepIndex) * 0.65;
        const idleFlap = Math.sin(t * (isLast ? 11 : 4.8)) * (isLast ? 0.42 : 0.16);
        dove.leftWing.rotation.z = idleFlap;
        dove.rightWing.rotation.z = -idleFlap;

        if (!isActiveRace || racePhase !== 'racing') {
          if (!isActiveRace && Math.hypot(px - dove.x, pz - dove.z) < 2.8 && Math.abs(py - dove.y) < 2.2) {
            if (doveHintCooldown <= 0) {
              const ownerCat = world.cats.find((c) => c.missionId === dove.id);
              doveHintCooldown = 3.5;
              showToast(`¡Habla con ${ownerCat?.name ?? 'la gata'} para iniciar esta carrera!`, 3.0);
            }
          }
          continue;
        }

        if (!isLast) {
          // Ensure continuous launch if ever resting on an intermediate step during racing
          dove.stepIndex += 1;
          const [tx, ty, tz] = dove.waypoints[dove.stepIndex];
          dove.startX = dove.x;
          dove.startY = dove.y;
          dove.startZ = dove.z;
          dove.targetX = tx;
          dove.targetY = ty;
          dove.targetZ = tz;
          dove.flying = true;
          dove.flyT = 0;
          playDoveChirp();
        } else {
          // Failsafe if perched at finish during active race
          failRaceByDove();
        }
      }
    }

    function updatePigeons(dt: number, t: number) {
      // Gently animate decorative pigeons perched on the Octagonal Artesanía roof
      for (const rp of world.roofPigeons) {
        rp.group.rotation.y += Math.sin(t * 0.7 + rp.phase) * 0.002;
        const flutter = Math.sin(t * 3.8 + rp.phase) > 0.94 ? Math.sin(t * 24) * 0.35 : 0.04;
        rp.leftWing.rotation.z = flutter;
        rp.rightWing.rotation.z = -flutter;
      }

      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;
      const claimedCount = world.trees.filter((tr) => tr.claimed).length;
      const claimedRatio = world.trees.length > 0 ? claimedCount / world.trees.length : 0;

      for (const pgn of world.pigeons) {
        if (pgn.caught) continue;

        if (pgn.flying) {
          // Slightly slower & lower flight as more trees are claimed so cornering works!
          const flyDur = 1.15 + claimedRatio * 0.45;
          pgn.flyT += dt / flyDur;
          const k = Math.min(1, pgn.flyT);
          pgn.x = pgn.startX + (pgn.targetX - pgn.startX) * k;
          pgn.z = pgn.startZ + (pgn.targetZ - pgn.startZ) * k;
          const arcH = Math.max(0.75, 2.2 - claimedRatio * 1.1);
          pgn.y = pgn.startY + (pgn.targetY - pgn.startY) * k + Math.sin(k * Math.PI) * arcH;
          const flap = Math.sin(t * 26 + pgn.id) * 0.95;
          pgn.leftWing.rotation.z = flap;
          pgn.rightWing.rotation.z = -flap;
          pgn.group.position.set(pgn.x, pgn.y, pgn.z);
          pgn.group.rotation.y = Math.atan2(pgn.targetX - pgn.startX, pgn.targetZ - pgn.startZ);
          if (k >= 1) {
            pgn.flying = false;
            pgn.flyT = 0;
            pgn.restTimer = 2.8 + Math.random() * 2.5 + claimedRatio * 2.2;
          }
        } else {
          pgn.restTimer -= dt;
          pgn.group.position.set(pgn.x, pgn.y + Math.abs(Math.sin(t * 3.2 + pgn.id)) * 0.04, pgn.z);
          pgn.group.rotation.y = Math.sin(t * 1.1 + pgn.id) * 0.9;
          const idleFlap = Math.sin(t * 5 + pgn.id) * 0.1;
          pgn.leftWing.rotation.z = idleFlap;
          pgn.rightWing.rotation.z = -idleFlap;

          const curPerch = world.perches[pgn.perchId];
          const perchInvalid =
            curPerch && curPerch.treeId !== null && world.trees[curPerch.treeId]?.claimed;
          const distXZ = Math.hypot(px - pgn.x, pz - pgn.z);
          const spooked = !hiddenInBush && distXZ < 2.25 && Math.abs(py - pgn.y) < 1.35;

          if (perchInvalid || pgn.restTimer <= 0 || (spooked && Math.random() < 0.06)) {
            sendPigeonToNewPerch(pgn, curPerch?.treeId ?? null);
          }
        }

        // Catch check (both perched & swooping mid-air!)
        const catchXZ = Math.hypot(px - pgn.x, pz - pgn.z);
        const catchY = Math.abs(py + 0.55 - pgn.y);
        if (catchXZ < 1.9 && catchY < 1.95) {
          pgn.caught = true;
          pgn.group.visible = false;
          playPigeonCatch();
          spawnBurst(pgn.x, pgn.y + 0.25, pgn.z, 0xcad6e2, 8, 1.8, 0.45, 0.95);
          const caught = world.pigeons.filter((o) => o.caught).length;
          if (!pigeonsWon && caught >= totalPigeons) {
            pigeonsWon = true;
            unlockBoneById('pigeons');
            playStarFanfare();
            showToast(`¡Atrapaste las ${totalPigeons} palomas! ¡Hueso delicioso desbloqueado!`, 4.6);
          } else {
            showToast(`¡Paloma atrapada! (${caught}/${totalPigeons})`, 1.7);
          }
        }
      }
    }

    function updateBellotaAndHearts(dt: number, t: number) {
      if (heartCooldown > 0) heartCooldown -= dt;
      if (heartChimeCooldown > 0) heartChimeCooldown -= dt;

      const b = world.bellota;
      b.tail.rotation.z = Math.sin(t * 7.5) * 0.42;
      b.head.rotation.y = Math.sin(t * 1.9) * 0.25;
      b.badgeSprite.position.y = b.y + 1.32 + Math.sin(t * 2.8) * 0.08;

      const dist3D = Math.hypot(kopos.position.x - b.x, kopos.position.y - b.y, kopos.position.z - b.z);
      if (dist3D < 5.0) {
        b.tail.rotation.z = Math.sin(t * 16) * 0.6;
        if (heartCooldown <= 0) {
          heartCooldown = 0.28;
          spawnHeart(
            kopos.position.x + (Math.random() - 0.5) * 0.55,
            kopos.position.y + 0.95,
            kopos.position.z + (Math.random() - 0.5) * 0.55,
            0.36 + Math.random() * 0.14,
          );
          if (Math.random() < 0.55) {
            spawnHeart(b.x + (Math.random() - 0.5) * 0.45, b.y + 0.85, b.z + (Math.random() - 0.5) * 0.45, 0.34);
          }
        }
        if (heartChimeCooldown <= 0) {
          heartChimeCooldown = 3.2;
          playHeartChime();
        }
      }

      for (let i = hearts.length - 1; i >= 0; i--) {
        const hp = hearts[i];
        hp.life += dt;
        if (hp.life >= hp.maxLife) {
          scene.remove(hp.sprite);
          (hp.sprite.material as THREE.Material).dispose();
          hearts.splice(i, 1);
          continue;
        }
        const k = hp.life / hp.maxLife;
        hp.sprite.position.y += hp.vy * dt;
        hp.sprite.position.x += hp.driftX * dt;
        hp.sprite.position.z += hp.driftZ * dt;
        (hp.sprite.material as THREE.SpriteMaterial).opacity = 1 - k;
        hp.sprite.scale.setScalar((0.36 + k * 0.22));
      }
    }

    function updateTrashCans(dt: number) {
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      for (const can of world.trashCans) {
        if (can.cooldown > 0) can.cooldown -= dt;
        const knockRadius = 0.9 + can.scale * 0.35;
        if (!can.knocked && py < 1.15 && Math.hypot(px - can.x, pz - can.z) < knockRadius) {
          knockTrashCan(can.id);
        }

        const targetTip = can.knocked ? 1 : 0;
        can.tipAngle += (targetTip - can.tipAngle) * Math.min(1, dt * 10);
        can.canBody.rotation.x = can.tipAngle * 1.48;
        can.canBody.position.z = can.tipAngle * 0.22 * can.scale;
        can.canBody.position.y = can.tipAngle * 0.34 * can.scale;

        if (can.tipAngle > 0.1) {
          can.lid.position.set(0.18 * can.tipAngle, 1.02 - 0.32 * can.tipAngle, 0.55 * can.tipAngle);
          can.lid.rotation.set(can.tipAngle * 1.2, 0, can.tipAngle * 0.6);
        } else {
          can.lid.position.set(0, 1.02, 0);
          can.lid.rotation.set(0, 0, 0);
        }

        if (can.litterGroup.visible) {
          const s = Math.min(1, can.tipAngle * 1.25);
          for (const lp of can.litterPieces) {
            lp.mesh.position.set(lp.targetX * s, 0.08 + Math.sin(s * Math.PI) * 0.55, lp.targetZ * s);
            lp.mesh.rotation.set(lp.rotX * s, lp.rotY * s, 0);
          }
        }
      }
    }

    function updateFountain(t: number) {
      world.fountain.waterSurface.position.y = 0.57 + Math.sin(t * 2.6) * 0.014;
      world.fountain.ripples.forEach((ring, i) => {
        const k = (t * 0.72 + i / world.fountain.ripples.length) % 1;
        const sc = 0.9 + k * 4.2;
        ring.scale.set(sc, sc, 1);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.6;
      });
      for (const d of world.fountain.droplets) {
        const k = (t * d.speed + d.phaseOffset) % 1;
        if (d.tier === 0) {
          const r = k * d.radiusScale;
          const y = 2.78 + 4 * k * (1 - k) * d.heightScale - k * 0.72;
          d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
        } else {
          const r = 0.78 + k * (d.radiusScale - 0.78);
          const y = 2.1 + 4 * k * (1 - k) * 0.45 - k * 1.48;
          d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
        }
        d.mesh.scale.setScalar(0.65 + (1 - Math.abs(k - 0.45)) * 0.55);
      }
    }

    function updatePlayground(dt: number, t: number) {
      world.playground.swings.forEach((sw, i) => {
        sw.rotation.x = Math.sin(t * 1.9 + i * 1.7) * 0.34;
      });
      world.playground.seesaw.rotation.z = Math.sin(t * 1.35) * 0.24;

      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      for (const ek of world.playground.extraKids) {
        if (ek.tumbleTimer > 0) {
          ek.tumbleTimer -= dt;
          ek.tumbleAge += dt;
          const b = computeKidBounce(ek.tumbleAge, ek.tumbleTimer, ek.baseY, ek.x, ek.z, ek.bouncePlayed);
          if (b.hitBounce) {
            ek.bouncePlayed = true;
            playKidBounce();
            spawnBurst(ek.x, ek.baseY + 0.14, ek.z, 0xe8d9be, 6, 1.5, 0.35, 0.85);
          }
          ek.group.position.set(ek.x, b.y, ek.z);
          ek.group.rotation.x = b.rotX;
          ek.group.rotation.z = b.rotZ * ek.rollDir;
        } else {
          ek.group.rotation.x += (0 - ek.group.rotation.x) * Math.min(1, dt * 10);
          ek.group.rotation.z += (0 - ek.group.rotation.z) * Math.min(1, dt * 10);
          ek.angle += ek.speed * dt;
          ek.x = ek.centerX + Math.cos(ek.angle) * ek.radius;
          ek.z = ek.centerZ + Math.sin(ek.angle) * ek.radius;
          ek.group.position.set(ek.x, ek.baseY + Math.abs(Math.sin(t * 7 + ek.phase)) * 0.14, ek.z);
          ek.group.rotation.y = Math.atan2(
            -Math.sin(ek.angle) * Math.sign(ek.speed),
            Math.cos(ek.angle) * Math.sign(ek.speed),
          );

          if (Math.abs(py - ek.baseY) < 1.25 && Math.hypot(px - ek.x, pz - ek.z) < 1.05) {
            ek.tumbleTimer = 2.8;
            ek.tumbleAge = 0;
            ek.bouncePlayed = false;
            ek.rollDir = Math.random() > 0.5 ? 1 : -1;
            const wasCounted = ek.knockedOnce;
            ek.knockedOnce = true;
            playKidTumble();
            spawnBurst(ek.x, ek.baseY + 0.42, ek.z, 0xfff0b8, 7, 1.8, 0.35, 0.9);
            if (!wasCounted) {
              registerKidKnock(false);
            } else if (kidTumbleToastCooldown <= 0) {
              kidTumbleToastCooldown = 2.0;
              showToast('¡Ups! ¡Botaste a un niño!', 1.5);
            }
          }
        }
      }
    }

    function updateBones(dt: number, t: number) {
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;
      for (const st of world.stars) {
        if (st.collected || !st.unlocked) continue;
        st.group.rotation.y += dt * 2.1;
        st.group.position.y = st.baseY + Math.sin(t * 3.0) * 0.18;
        if (Math.hypot(px - st.x, pz - st.z) < 1.4 && Math.abs(py + 0.45 - st.baseY) < 1.6) {
          st.collected = true;
          st.group.visible = false;
          spawnBurst(st.x, st.baseY, st.z, 0xffd23f, 20, 3.4, 0.9, 1.3);
          playStarFanfare();
          const gotAll = world.stars.every((s) => s.collected);
          showToast(
            gotAll
              ? `¡FELICIDADES! ¡Conseguiste los ${totalBones} huesos deliciosos de Pisco Elqui!`
              : `¡Conseguiste el ${st.label}!`,
            4.5,
          );
        }
      }
    }

    function updatePuffs(dt: number) {
      for (let i = puffs.length - 1; i >= 0; i--) {
        const pf = puffs[i];
        pf.life += dt;
        if (pf.life >= pf.maxLife) {
          scene.remove(pf.mesh);
          (pf.mesh.material as THREE.Material).dispose();
          puffs.splice(i, 1);
          continue;
        }
        const k = pf.life / pf.maxLife;
        pf.mesh.position.x += pf.vx * dt;
        pf.mesh.position.z += pf.vz * dt;
        pf.mesh.position.y += pf.vy * dt;
        pf.vy -= 4.8 * dt;
        pf.mesh.scale.setScalar(0.75 + k * pf.grow);
        (pf.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.85;
      }
    }

    function loop() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      yaw += ((keys.q ? 1 : 0) - (keys.e ? 1 : 0)) * 2 * dt;
      const ix = jx + (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
      const iz = jz + (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
      const x = ix * Math.cos(yaw) + iz * Math.sin(yaw);
      const z = -ix * Math.sin(yaw) + iz * Math.cos(yaw);
      const len = Math.hypot(x, z);
      const sp = Math.min(len, 1);
      const fast = running || !!keys.shift;
      const p = kopos.position;

      let vx = knockVX;
      let vz = knockVZ;
      knockVX *= Math.exp(-5.5 * dt);
      knockVZ *= Math.exp(-5.5 * dt);

      if (rearUpTimer > 0) rearUpTimer = Math.max(0, rearUpTimer - dt);
      if (peeTimer > 0) {
        peeTimer = Math.max(0, peeTimer - dt);
        peeDropCooldown -= dt;
        const tr = peeingTreeId !== null ? world.trees[peeingTreeId] : null;
        if (tr && peeDropCooldown <= 0) {
          peeDropCooldown = 0.09;
          const dx = tr.x - p.x;
          const dz = tr.z - p.z;
          const d = Math.hypot(dx, dz) || 1;
          spawnBurst(
            p.x + (dx / d) * 0.28,
            p.y + 0.26,
            p.z + (dz / d) * 0.28,
            0xf7d84b,
            2,
            0.9,
            0.28,
            0.55,
          );
        }
        if (peeTimer <= 0 && peeingTreeId !== null) {
          const claimedTree = world.trees[peeingTreeId];
          peeingTreeId = null;
          const inRusticoDuel = challengePhase === 'active' && challengeAllyId === 'rustico';
          if (claimedTree && (inRusticoDuel ? claimedTree.owner !== 'kopos' : !claimedTree.claimed)) {
            const stole = claimedTree.owner === 'rustico';
            setTreeOwnerVisual(claimedTree, 'kopos');
            // Scare off any pigeon perched on this newly claimed tree!
            for (const pgn of world.pigeons) {
              const pr = world.perches[pgn.perchId];
              if (!pgn.caught && !pgn.flying && pr && pr.treeId === claimedTree.id) {
                sendPigeonToNewPerch(pgn, claimedTree.id);
              }
            }
            if (inRusticoDuel) {
              spawnBurst(claimedTree.x, 0.5, claimedTree.z, 0xffd23f, 8, 1.8, 0.4, 0.9);
              showToast(stole ? '¡Le robaste el árbol a Rústico!' : '¡Árbol marcado (+1)!', 1.4);
            } else {
              const cnt = world.trees.filter((tItem) => tItem.claimed).length;
              showToast(`¡Árbol reclamado (${cnt}/${totalTrees})! Las palomas no volverán ahí.`, 2.8);
            }
          }
        }
      }

      if (barkAnimTimer > 0) barkAnimTimer = Math.max(0, barkAnimTimer - dt);
      for (let i = barkRings.length - 1; i >= 0; i--) {
        const br = barkRings[i];
        br.life += dt;
        const k = br.life / br.maxLife;
        if (k >= 1) {
          scene.remove(br.mesh);
          (br.mesh.material as THREE.Material).dispose();
          barkRings.splice(i, 1);
        } else {
          br.mesh.scale.setScalar(1 + k * 9.5);
          (br.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.85;
        }
      }

      const raceLocked = racePhase === 'preview' || racePhase === 'countdown';
      const challengeLocked = challengePhase === 'countdown';
      const busyAnim = peeTimer > 0 || sniffTimer > 0 || raceLocked || challengeLocked;
      if (sp > 0.1 && !busyAnim) {
        const speedMul = rearUpTimer > 0 ? 0.35 : 1;
        const moveSpd = (fast ? 9.4 : 4.6) * sp * speedMul;
        vx += (x / len) * moveSpd;
        vz += (z / len) * moveSpd;
        let d = Math.atan2(x, z) - kopos.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        kopos.rotation.y += d * Math.min(1, dt * 12);
        phase += dt * (fast ? 20 : 12) * sp;
      }

      const nx = p.x + vx * dt;
      const nz = p.z + vz * dt;
      if (!busyAnim) {
        if (isFree(nx, p.z, p.y)) p.x = nx;
        if (isFree(p.x, nz, p.y)) p.z = nz;
      }

      const floor = groundAt(p.x, p.z, p.y);
      vy -= 20 * dt;
      p.y += vy * dt;
      if (p.y <= floor) {
        p.y = floor;
        vy = 0;
        air = false;
        jumpsLeft = 2;
        doubleJumpSpin = 0;
      } else if (p.y - floor > 0.25) {
        air = true;
      }

      const run = sp > 0.1 && !busyAnim ? 1 : 0;

      // Track Kopos's idle timer -> Stage 1 (side-to-side lean for longer!) -> Stage 2 (sleep like Neva!)
      const isIdle = !run && !air && !busyAnim && rearUpTimer <= 0 && barkAnimTimer <= 0 && !hiddenInBush;
      if (isIdle) idleTime += dt;
      else idleTime = 0;

      // Loop: 5s idle -> 10s seated rocking (tongue out & subtle paw lift) -> 8s sleeping -> repeats!
      const idleCycleT = idleTime >= 5.0 ? (idleTime - 5.0) % 18.0 : -1;
      const wantSit = isIdle && idleCycleT >= 0 && idleCycleT < 10.0 ? 1 : 0;
      const wantSleep = isIdle && idleCycleT >= 10.0 ? 1 : 0;
      sitBlend = THREE.MathUtils.damp(sitBlend, wantSit, 5.0, dt);
      sleepBlend = THREE.MathUtils.damp(sleepBlend, wantSleep, 4.0, dt);

      const koposRestLegs: Array<[number, number, number]> = [
        [-0.31, 0.5, 0.45],
        [0.31, 0.5, 0.45],
        [-0.31, 0.5, -0.45],
        [0.31, 0.5, -0.45],
      ];
      body.position.set(0, 0.8, 0);
      body.rotation.set(0, 0, 0);
      body.scale.set(1, 1, 1);
      head.position.set(0, 0.46, 0.72);
      head.rotation.set(0, 0, 0);
      legs.forEach((l, i) => {
        l.position.set(koposRestLegs[i][0], koposRestLegs[i][1], koposRestLegs[i][2]);
        l.rotation.set(0, 0, 0);
      });

      let attachKoposLegs = true;
      if (racePhase === 'countdown' || challengePhase === 'countdown') {
        // Excited anticipation crouch & paw-taps during countdown!
        const tap = Math.sin(t * 20);
        body.position.y = 0.72 + Math.abs(Math.sin(t * 10)) * 0.05;
        body.rotation.x = 0.18;
        head.rotation.x = -0.14;
        legs[0].rotation.x = tap * 0.35 - 0.18;
        legs[1].rotation.x = -tap * 0.35 - 0.18;
        legs[2].rotation.x = 0.22;
        legs[3].rotation.x = 0.22;
      } else if (barkAnimTimer > 0) {
        const bk = Math.sin((barkAnimTimer / 0.42) * Math.PI);
        body.position.y = 0.8 + bk * 0.1;
        body.rotation.x = -bk * 0.18;
        head.rotation.x = -bk * 0.34;
        legs[0].rotation.x = -bk * 0.22;
        legs[1].rotation.x = -bk * 0.22;
      } else if (rearUpTimer > 0) {
        // Rear up on two hind legs with EXACT socket attachment (legs never detach from torso!)
        const k = Math.sin((rearUpTimer / 0.62) * Math.PI);
        const rx = -k * 0.82;
        body.rotation.x = rx;
        // Anchor rear hip sockets directly above planted back paws (y = 0.5)
        const rearDy = -0.3 * Math.cos(rx) - -0.45 * Math.sin(rx);
        body.position.y = 0.5 - rearDy;
        legs[0].rotation.x = -k * 1.1 + Math.sin(t * 28) * 0.22;
        legs[1].rotation.x = -k * 1.1 - Math.sin(t * 28) * 0.22;
        legs[2].rotation.x = k * 0.08;
        legs[3].rotation.x = k * 0.08;
      } else if (peeTimer > 0) {
        // Classic dog leg-lift animation on tree trunk!
        body.position.y = 0.82;
        body.rotation.x = 0;
        body.rotation.z = 0.16;
        head.rotation.x = 0.1;
        legs[0].rotation.x = 0;
        legs[1].rotation.x = 0;
        legs[2].rotation.x = 0.08;
        legs[3].rotation.x = 0.35;
        legs[3].rotation.z = -1.18;
      } else if (sleepBlend > 0.02) {
        // Stage 2: Sleep flat — fluffy belly settled, neck stretched forward, CHIN TOUCHING y = 0!
        const sb = sleepBlend;
        const breath = Math.sin(t * 1.8) * 0.04;
        body.position.y = THREE.MathUtils.lerp(0.8, 0.38, sb);
        body.rotation.x = sb * 0.06;
        body.rotation.z = sb * 0.02;
        body.scale.y = 1 + sb * breath;
        head.position.set(
          0,
          THREE.MathUtils.lerp(0.46, -0.02, sb),
          THREE.MathUtils.lerp(0.72, 0.84, sb),
        );
        head.rotation.x = sb * 0.18;
        head.rotation.z = sb * 0.06;
        attachKoposLegs = false;
        for (let i = 0; i < legs.length; i++) {
          const [lx, ly, lz] = koposRestLegs[i];
          const isFront = i < 2;
          legs[i].position.set(
            lx,
            THREE.MathUtils.lerp(ly, 0.12, sb),
            lz + (isFront ? sb * 0.16 : -sb * 0.12),
          );
          legs[i].rotation.x = sb * (isFront ? -1.48 : 1.44);
        }
      } else if (sitBlend > 0.02) {
        // Seated haunches flush on y = 0, subtle alternating front paw lift, upper half sways!
        const sb = sitBlend;
        const sideSway = Math.sin(t * 2.1);
        const sitRx = -0.44;
        body.position.x = sb * sideSway * 0.05;
        body.position.y = THREE.MathUtils.lerp(0.8, 0.6, sb);
        body.rotation.x = sb * sitRx;
        body.rotation.z = sb * sideSway * 0.14;
        head.rotation.x = sb * Math.abs(sitRx);
        head.rotation.z = -sb * sideSway * 0.1;
        attachKoposLegs = false;
        for (let i = 0; i < legs.length; i++) {
          const [lx, ly, lz] = koposRestLegs[i];
          if (i < 2) {
            // Very subtle alternating front paw lift synced with sway
            const pawLift = Math.max(0, i === 0 ? sideSway : -sideSway) * 0.16;
            legs[i].position.set(lx, ly + pawLift * sb * 0.42, lz);
            legs[i].rotation.set(-pawLift * sb * 1.15, 0, 0);
          } else {
            // Hind legs folded forward flat along y = 0 under seated rump
            legs[i].position.set(lx, THREE.MathUtils.lerp(ly, 0.12, sb), lz + sb * 0.16);
            legs[i].rotation.x = -sb * 1.48;
          }
        }
      } else {
        legs.forEach((l, i) => {
          l.rotation.x = run * Math.sin(phase + (i < 2 ? 0 : Math.PI) + (i % 2) * 0.35) * 0.85;
        });
        body.position.y = 0.8 + (run ? Math.abs(Math.sin(phase)) * 0.16 : Math.sin(t * 3) * 0.02);
        if (doubleJumpSpin > 0) {
          doubleJumpSpin = Math.max(0, doubleJumpSpin - dt * 13);
          body.rotation.x = doubleJumpSpin;
        } else {
          body.rotation.x = run * Math.sin(phase) * 0.07;
        }
      }

      if (attachKoposLegs) {
        // Ground-lock rear-up so hind paws rest flush at y = 0
        if (rearUpTimer > 0) {
          let minPawY = Infinity;
          for (let i = 0; i < legs.length; i++) {
            const [lx, ly, lz] = koposRestLegs[i];
            _allySocketVec.set(lx, ly - 0.8, lz).applyEuler(body.rotation);
            const legLen = 0.435;
            const pawR = 0.0675;
            const reachY =
              -legLen * Math.cos(legs[i].rotation.x) * Math.cos(legs[i].rotation.z) - pawR;
            const pawY = body.position.y + _allySocketVec.y + reachY;
            if (pawY < minPawY) minPawY = pawY;
          }
          if (Number.isFinite(minPawY)) {
            body.position.y -= minPawY;
          }
        }
        // Attach every leg EXACTLY to its rotated shoulder/hip socket on body
        for (let i = 0; i < legs.length; i++) {
          const [lx, ly, lz] = koposRestLegs[i];
          _allySocketVec.set(lx, ly - 0.8, lz).applyEuler(body.rotation);
          legs[i].position.set(
            body.position.x + _allySocketVec.x,
            body.position.y + _allySocketVec.y,
            body.position.z + _allySocketVec.z,
          );
        }
      }
      tail.rotation.y =
        sleepBlend > 0.6
          ? Math.sin(t * 1.2) * 0.12
          : Math.sin(t * (run || sniffTimer > 0 || racePhase === 'countdown' ? 15 : sitBlend > 0.4 ? 4.5 : 7)) * 0.65;
      tongue.visible =
        sleepBlend < 0.25 &&
        (!!run || air || racePhase === 'countdown' || sitBlend > 0.35) &&
        carriedItem === null &&
        carriedCandyFamilyId === null;

      // Floating z's for sleeping Kopos (matching Neva!)
      koposZs.forEach((sprite, i) => {
        if (sleepBlend > 0.55) {
          sprite.visible = true;
          const k = (t * 0.38 + i / 3) % 1;
          sprite.position.set(p.x + 0.12 + k * 0.45, p.y + 0.62 + k * 0.85, p.z + 0.25);
          sprite.scale.setScalar(0.18 + k * 0.24);
          sprite.material.opacity = (1 - k) * sleepBlend;
        } else {
          sprite.visible = false;
        }
      });

      world.neva.chest.scale.y = 1 + Math.sin(t * 1.8) * 0.06;
      world.neva.zs.forEach((sprite, i) => {
        const k = (t * 0.35 + i / 3) % 1;
        sprite.position.set(world.neva.x - 0.25 + k * 0.6, 0.72 + k * 0.95, world.neva.z + 0.35);
        sprite.scale.setScalar(0.22 + k * 0.28);
        sprite.material.opacity = 1 - k;
      });
      world.neva.infoSprite.position.y = 1.48 + Math.sin(t * 2.2) * 0.06;

      updateHidingBushes(dt, t);
      updateArtisans(dt, t);
      updateFountain(t);
      updatePlayground(dt, t);
      updateTrashCans(dt);
      updateCaretakers(dt, t);
      updateFamilies(dt, t);
      updateGuardDogs(dt, t);
      updateAlliesAndChallenge(dt, t, Boolean(run && fast), sitBlend, sleepBlend);
      updateCatsAndDoves(dt, t);
      updatePigeons(dt, t);
      updateBellotaAndHearts(dt, t);
      updateBones(dt, t);
      updatePuffs(dt);

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) toastMsg = null;
      }

      const nevaDist = Math.hypot(p.x - world.neva.x, p.z - world.neva.z);
      const bellotaDistXZ = Math.hypot(p.x - world.bellota.x, p.z - world.bellota.z);
      const bellotaDistY = Math.abs(p.y - world.bellota.y);
      const nearCat = world.cats.find((c) => Math.hypot(p.x - c.x, p.z - c.z) < 3.4) ?? null;
      const nearAlly =
        challengePhase === 'none'
          ? world.allies.find(
              (a) =>
                !a.recruited &&
                (a.state === 'neutral' || a.state === 'neutral_playing' || a.state === 'approaching_bark') &&
                Math.hypot(p.x - a.x, p.z - a.z) < 3.8,
            ) ?? null
          : null;
      if (nevaOpenRef.current && nevaDist > 3.8) setNevaOpen(false);
      if (activeCatRef.current) {
        const curCat = world.cats.find((c) => c.id === activeCatRef.current);
        if (curCat && Math.hypot(p.x - curCat.x, p.z - curCat.z) > 4.6) setActiveCat(null);
      }
      if (activeAllyDialogRef.current) {
        const curAlly = world.allies.find((a) => a.id === activeAllyDialogRef.current);
        if (curAlly && Math.hypot(p.x - curAlly.x, p.z - curAlly.z) > 5.0) setActiveAllyDialog(null);
      }

      // Camera system: Route Preview -> Race Goal Framing -> Wide Challenge Overview -> First-Person / Third-Person
      const raceDoveForCam = activeRaceDoveId ? world.doves.find((d) => d.id === activeRaceDoveId) ?? null : null;
      const inFirstPersonView =
        firstPersonRef.current &&
        racePhase !== 'preview' &&
        racePhase !== 'countdown' &&
        challengePhase === 'none' &&
        sniffTimer <= 0;
      kopos.visible = !inFirstPersonView;

      if (racePhase === 'preview' && raceDoveForCam) {
        // High sweeping overview looking directly along the route toward the finish goal (meta)!
        const progress = 1 - Math.max(0, Math.min(1, racePhaseTimer / 2.8));
        const dx = raceDoveForCam.goalPos.x - raceDoveForCam.startPos.x;
        const dz = raceDoveForCam.goalPos.z - raceDoveForCam.startPos.z;
        const lenD = Math.hypot(dx, dz) || 1;
        const nxD = dx / lenD;
        const nzD = dz / lenD;
        // Start slightly behind & above Kopos, gently gliding higher toward mid-course while aiming at goal!
        const camBack = 7.5 - progress * 4.5;
        const camH = 5.2 + Math.sin(progress * Math.PI) * 5.8 + progress * 3.2;
        const sideSwing = Math.sin(progress * Math.PI) * 4.2;
        _camPosDesired.set(
          raceDoveForCam.startPos.x - nxD * camBack + nzD * sideSwing,
          raceDoveForCam.startPos.y + camH,
          raceDoveForCam.startPos.z - nzD * camBack - nxD * sideSwing,
        );
        _camLookDesired.set(
          THREE.MathUtils.lerp(raceDoveForCam.startPos.x, raceDoveForCam.goalPos.x, 0.72),
          THREE.MathUtils.lerp(raceDoveForCam.startPos.y + 1.5, raceDoveForCam.goalPos.y + 1.2, 0.78),
          THREE.MathUtils.lerp(raceDoveForCam.startPos.z, raceDoveForCam.goalPos.z, 0.72),
        );
      } else if (racePhase === 'countdown' && raceDoveForCam) {
        // Behind Kopos looking straight down the course at the finish goal!
        const h = Math.cos(pitch) * 6.9;
        const cx = p.x + Math.sin(yaw) * h;
        const cz = p.z + Math.cos(yaw) * h;
        _camPosDesired.set(cx, Math.max(p.y + Math.sin(pitch) * 6.2, groundAt(cx, cz, 0) + 1.25), cz);
        _camLookDesired.set(
          THREE.MathUtils.lerp(p.x, raceDoveForCam.goalPos.x, 0.42),
          THREE.MathUtils.lerp(p.y + 0.7, raceDoveForCam.goalPos.y + 0.8, 0.35),
          THREE.MathUtils.lerp(p.z, raceDoveForCam.goalPos.z, 0.42),
        );
      } else if (challengePhase !== 'none') {
        // Pulled-back wide overview during dog challenges so player sees most of the arena!
        const rival = challengeAllyId ? world.allies.find((a) => a.id === challengeAllyId) : null;
        const focusX = rival ? THREE.MathUtils.lerp(p.x, rival.x, 0.25) : p.x;
        const focusZ = rival ? THREE.MathUtils.lerp(p.z, rival.z, 0.25) : p.z;
        const camDist = 17.8;
        const cx = focusX + Math.sin(yaw) * camDist;
        const cz = focusZ + Math.cos(yaw) * camDist;
        _camPosDesired.set(cx, Math.max(p.y + 12.6, 12.6), cz);
        _camLookDesired.set(focusX * 0.85, p.y + 0.5, focusZ * 0.85);
      } else if (inFirstPersonView) {
        const eyeBaseY = sleepBlend > 0.5 ? 0.34 : sitBlend > 0.5 ? 0.56 : hiddenInBush ? 0.48 : 0.68;
        const bob = run ? Math.abs(Math.sin(phase)) * 0.075 : 0;
        const eyeX = p.x - Math.sin(yaw) * 0.14;
        const eyeY = p.y + eyeBaseY + bob;
        const eyeZ = p.z - Math.cos(yaw) * 0.14;
        _camPosDesired.set(eyeX, eyeY, eyeZ);
        _camLookDesired.set(
          eyeX - Math.sin(yaw) * Math.cos(fpPitch) * 6,
          eyeY + Math.sin(fpPitch) * 6,
          eyeZ - Math.cos(yaw) * Math.cos(fpPitch) * 6,
        );
      } else {
        const h = Math.cos(pitch) * 6.9;
        const cx = p.x + Math.sin(yaw) * h;
        const cz = p.z + Math.cos(yaw) * h;
        _camPosDesired.set(cx, Math.max(p.y + Math.sin(pitch) * 6.6, groundAt(cx, cz, 0) + 1.05), cz);
        _camLookDesired.set(p.x, p.y + 0.52, p.z);
      }

      if (!camInitialized) {
        camInitialized = true;
        cam.position.copy(_camPosDesired);
        _camLookCurrent.copy(_camLookDesired);
      } else if (inFirstPersonView) {
        cam.position.copy(_camPosDesired);
        _camLookCurrent.copy(_camLookDesired);
      } else {
        const dampRate =
          racePhase === 'preview' ? 4.2 : racePhase === 'countdown' ? 6.5 : challengePhase !== 'none' ? 5.5 : 14;
        cam.position.x = THREE.MathUtils.damp(cam.position.x, _camPosDesired.x, dampRate, dt);
        cam.position.y = THREE.MathUtils.damp(cam.position.y, _camPosDesired.y, dampRate, dt);
        cam.position.z = THREE.MathUtils.damp(cam.position.z, _camPosDesired.z, dampRate, dt);
        _camLookCurrent.x = THREE.MathUtils.damp(_camLookCurrent.x, _camLookDesired.x, dampRate, dt);
        _camLookCurrent.y = THREE.MathUtils.damp(_camLookCurrent.y, _camLookDesired.y, dampRate, dt);
        _camLookCurrent.z = THREE.MathUtils.damp(_camLookCurrent.z, _camLookDesired.z, dampRate, dt);
      }
      cam.lookAt(_camLookCurrent);

      ren.render(scene, cam);

      hudTimer += dt;
      if (hudTimer >= 0.12) {
        hudTimer = 0;
        let nearby: NearbyAction = { type: 'none' };
        const heldItem = getCarriedStealItem();
        if (racePhase === 'preview' || racePhase === 'countdown' || challengePhase === 'countdown') {
          nearby = { type: 'none' };
        } else if (carriedCandyFamilyId !== null && bellotaDistXZ < 3.4 && bellotaDistY < 2.2) {
          nearby = { type: 'deliver_candy', label: 'Entregar dulce a Bellota (F)' };
        } else if (heldItem) {
          nearby = { type: 'drop_item', label: `Soltar ${heldItem.label} (F)` };
        } else if (nearAlly) {
          nearby = { type: 'ally', id: nearAlly.id, label: `Retar a ${nearAlly.name} (F)` };
        } else if (nearCat && challengePhase === 'none') {
          nearby = {
            type: 'cat',
            id: nearCat.id,
            label: acceptedCats[nearCat.id]
              ? `Hablar con ${nearCat.name} (F)`
              : `Activar carrera de ${nearCat.name} (F)`,
          };
        } else if (nevaDist < 2.8) {
          nearby = { type: 'neva', label: 'Hablar con Neva (F)' };
        } else if (carriedCandyFamilyId === null) {
          for (const f of world.families) {
            for (const item of f.items) {
              if ((item.state === 'bench' || item.state === 'ground') && item.cooldown <= 0) {
                if (Math.hypot(p.x - item.x, p.z - item.z) < 2.35) {
                  nearby = {
                    type: 'grab_item',
                    familyId: f.id,
                    itemId: item.id,
                    label: `Quitar ${item.label} (F)`,
                  };
                  break;
                }
              }
            }
            if (nearby.type !== 'none') break;
            if (
              !f.candyTaken &&
              f.parentState !== 'guarding' &&
              f.items.every((it) => it.state !== 'bench') &&
              Math.hypot(p.x - f.kidX, p.z - f.kidZ) < 2.15
            ) {
              nearby = { type: 'candy', familyId: f.id, label: '¡Quitar dulce! (F)' };
              break;
            }
          }
          if (nearby.type === 'none' && p.y < 1.2) {
            const inRusticoDuel = challengePhase === 'active' && challengeAllyId === 'rustico';
            for (const tr of world.trees) {
              const canPee = inRusticoDuel ? tr.owner !== 'kopos' : !tr.claimed;
              if (canPee && Math.hypot(p.x - tr.x, p.z - tr.z) < 2.35) {
                nearby = {
                  type: 'tree',
                  id: tr.id,
                  label: tr.owner === 'rustico' ? 'Re-marcar árbol (F)' : 'Marcar árbol (F)',
                };
                break;
              }
            }
          }
          if (nearby.type === 'none') {
            for (const can of world.trashCans) {
              if (!can.knocked && p.y < 1.15 && Math.hypot(p.x - can.x, p.z - can.z) < 2.15) {
                nearby = {
                  type: 'trash',
                  id: can.id,
                  label: can.size === 'large' ? 'Volcar bote grande (F)' : 'Buscar bote (F)',
                };
                break;
              }
            }
          }
        }

        const innerTotal = world.trashCans.filter((c) => c.zone === 'inner').length;
        const outerTotal = world.trashCans.filter((c) => c.zone === 'outer').length;
        const innerDown = world.trashCans.filter((c) => c.zone === 'inner' && c.knocked).length;
        const outerDown = world.trashCans.filter((c) => c.zone === 'outer' && c.knocked).length;
        const candiesDelivered = world.families.filter((f) => f.candyTaken).length;
        const kidsKnocked = getKnockedKidsCount();
        const treesClaimed = world.trees.filter((tr) => tr.claimed).length;
        const pigeonsCaught = world.pigeons.filter((pgn) => pgn.caught).length;
        const dovesCaught = world.doves.filter((d) => d.caught).length;
        const bonesCollected = world.stars.filter((s) => s.collected).length;
        const anyCaretakerChasing = world.caretakers.some((c) => c.chasingKopos);
        const anyParentChasing = world.families.some((f) => f.parentState === 'chasing' && !hiddenInBush);
        const alertText = anyDogChasing
          ? carriedCandyFamilyId !== null
            ? '¡Los perros van por el dulce!'
            : '¡Los perros te persiguen!'
          : anyParentChasing
            ? '¡Un papá te persigue!'
            : anyCaretakerChasing
              ? '¡Un cuidador te persigue!'
              : null;

        const famColorHex = ['#d94343', '#3275c7', '#8b46b5'];
        const activeChallengeAlly =
          challengeAllyId !== null ? world.allies.find((a) => a.id === challengeAllyId) ?? null : null;
        const challengeHud: ChallengeHudState =
          challengePhase !== 'none' && activeChallengeAlly
            ? {
                phase: challengePhase,
                allyId: activeChallengeAlly.id,
                allyName: activeChallengeAlly.name,
                label:
                  activeChallengeAlly.challengeType === 'trash'
                    ? 'Tarros botados'
                    : 'Árboles marcados',
                timeLeft: Math.max(0, challengeTimer),
                koposScore:
                  activeChallengeAlly.challengeType === 'trash'
                    ? world.trashCans.filter((c) => c.knocked && c.challengeOwner === 'kopos').length
                    : world.trees.filter((tr) => tr.owner === 'kopos').length,
                rivalScore:
                  activeChallengeAlly.challengeType === 'trash'
                    ? world.trashCans.filter((c) => c.knocked && c.challengeOwner === 'fiona').length
                    : world.trees.filter((tr) => tr.owner === 'rustico').length,
                countdownText:
                  challengePhase === 'countdown'
                    ? String(Math.max(1, Math.ceil(challengeTimer)))
                    : challengeGoFlash > 0
                      ? '¡YA!'
                      : challengeTimer <= 5 && challengeTimer > 0
                        ? String(Math.max(1, Math.ceil(challengeTimer)))
                        : null,
              }
            : EMPTY_CHALLENGE;

        setHud({
          innerDown,
          innerTotal,
          innerWon,
          outerDown,
          outerTotal,
          outerWon,
          candiesDelivered,
          candyWon,
          kidsKnocked,
          kidsTotal: totalKids,
          kidsWon,
          treesClaimed,
          treesTotal: totalTrees,
          pigeonsCaught,
          pigeonsTotal: totalPigeons,
          pigeonsWon,
          dovesCaught,
          acceptedCats: { ...acceptedCats },
          allies: world.allies.map((a) => {
            const pDog = world.guardDogs.find((d) => d.distractedByAllyId === a.id) ?? null;
            return {
              id: a.id,
              name: a.name,
              breed: a.breed,
              challengeType: a.challengeType,
              accentHex: a.accentHex,
              badgeColor: a.badgeColor,
              recruited: a.recruited,
              busy: a.state === 'going_to_dog' || a.state === 'playing',
              playingDogName: pDog ? pDog.name : null,
            };
          }),
          dogRoster: world.guardDogs.map((d) => ({
            id: d.id,
            name: d.name,
            familyColor: famColorHex[d.familyId] ?? '#888',
            distractedByAllyId: d.distractedByAllyId,
          })),
          bonesCollected,
          bonesTotal: totalBones,
          jumpsLeft,
          carriedLabel:
            carriedCandyFamilyId !== null ? 'Dulce → Bellota' : heldItem ? heldItem.label : null,
          carryingCandy: carriedCandyFamilyId !== null,
          hiddenInBush,
          nearBellota: Math.hypot(p.x - world.bellota.x, p.y - world.bellota.y, p.z - world.bellota.z) < 5.0,
          racePhase,
          raceLabel: raceDoveForCam ? raceDoveForCam.label : null,
          raceCountdownText:
            racePhase === 'countdown'
              ? String(Math.max(1, Math.ceil(racePhaseTimer)))
              : raceGoFlash > 0
                ? '¡YA!'
                : null,
          raceElapsed,
          challenge: challengeHud,
          nearby,
          alertText,
          toast: toastMsg,
          allDone: bonesCollected >= totalBones,
        });
      }

      if (isSoftwareGl) afterDraw(loop);
      else frameId = requestAnimationFrame(loop);
    }

    loop();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      joy.removeEventListener('pointerdown', onJoyDown);
      joy.removeEventListener('pointermove', onJoyMove);
      joy.removeEventListener('pointerup', onJoyUp);
      joy.removeEventListener('pointercancel', onJoyUp);
      cv.removeEventListener('pointerdown', onCvDown);
      cv.removeEventListener('pointermove', onCvMove);
      cv.removeEventListener('pointerup', onCvUp);
      cv.removeEventListener('pointercancel', onCvUp);
      jumpBtn.removeEventListener('pointerdown', jumpNow);
      runBtn.removeEventListener('pointerdown', onRunDown);
      for (const pf of puffs) {
        scene.remove(pf.mesh);
        (pf.mesh.material as THREE.Material).dispose();
      }
      for (const hp of hearts) {
        scene.remove(hp.sprite);
        (hp.sprite.material as THREE.Material).dispose();
      }
      for (const zs of koposZs) {
        scene.remove(zs);
        (zs.material as THREE.Material).dispose();
      }
      for (const br of barkRings) {
        scene.remove(br.mesh);
        (br.mesh.material as THREE.Material).dispose();
      }
      barkRingGeo.dispose();
      puffGeo.dispose();
      world.cleanup();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      stopBackgroundMusic();
      envRT.dispose();
      pmremGenerator.dispose();
      ren.dispose();
      if (cv.parentNode === mount) mount.removeChild(cv);
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setAudioMuted(next);
  };

  const recruitedAllies = hud.allies.filter((a) => a.recruited);
  const busyAllies = recruitedAllies.filter((a) => a.busy);
  const activeMenuAlly =
    recruitedAllies.find((a) => a.id === selectedAllyForMenu) ?? recruitedAllies[0] ?? null;
  const dialogAlly = activeAllyDialog
    ? hud.allies.find((a) => a.id === activeAllyDialog) ?? null
    : null;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mountRef} className="h-full w-full" />

      {/* Stylized compact 2-tab top-left HUD */}
      <div className="fixed top-3 left-3 z-10 w-[238px] max-w-[66vw] text-[#1d2b3a]">
        <div className="overflow-hidden rounded-2xl border border-[#e2d4b8] bg-[#fffaf0]/95 shadow-lg">
          {/* Header with bone count & collapse toggle */}
          <div className="flex items-center justify-between gap-2 bg-[#f5ecd9] px-3 py-1.5">
            <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#1d2b3a]">
              <Bone className="h-4 w-4 fill-[#ffd966] text-[#a6760d]" />
              <span>
                {hud.bonesCollected}/{hud.bonesTotal} Huesos
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHudCollapsed((v) => !v)}
              aria-label={hudCollapsed ? 'Mostrar panel' : 'Ocultar panel'}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-[#3c3428]"
            >
              {hudCollapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            </button>
          </div>

          {!hudCollapsed && (
            <>
              {/* 2 clean tabs */}
              <div className="grid grid-cols-2 gap-1 bg-[#efe4ce] p-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setHudTab('misiones')}
                  className={`rounded-lg py-1 transition-colors ${
                    hudTab === 'misiones'
                      ? 'bg-[#1d2b3a] text-[#fffaf0] shadow-sm'
                      : 'text-[#5b4d3b] hover:bg-white/60'
                  }`}
                >
                  Misiones
                </button>
                <button
                  type="button"
                  onClick={() => setHudTab('mundo')}
                  className={`rounded-lg py-1 transition-colors ${
                    hudTab === 'mundo'
                      ? 'bg-[#1d2b3a] text-[#fffaf0] shadow-sm'
                      : 'text-[#5b4d3b] hover:bg-white/60'
                  }`}
                >
                  Mundo
                </button>
              </div>

              {hudTab === 'misiones' ? (
                <div className="grid grid-cols-2 gap-1.5 p-2 text-[11px] font-semibold">
                  <div className="flex items-center gap-1 rounded-lg bg-[#f4efe4] px-2 py-1">
                    <Trash2 className="h-3.5 w-3.5 shrink-0 text-[#2f7553]" />
                    <span className="truncate">{hud.innerWon ? 'Plaza ✓' : `Plaza ${hud.innerDown}/${hud.innerTotal}`}</span>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-[#f4efe4] px-2 py-1">
                    <Trash2 className="h-3.5 w-3.5 shrink-0 text-[#2b6e7f]" />
                    <span className="truncate">{hud.outerWon ? 'Jardín ✓' : `Jardín ${hud.outerDown}/${hud.outerTotal}`}</span>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-[#f4efe4] px-2 py-1">
                    <Candy className="h-3.5 w-3.5 shrink-0 text-[#d94d7a]" />
                    <span className="truncate">{hud.candyWon ? 'Bellota ✓' : `Dulce ${hud.candiesDelivered}/3`}</span>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-[#f4efe4] px-2 py-1">
                    <Users className="h-3.5 w-3.5 shrink-0 text-[#c76e1f]" />
                    <span className="truncate">
                      {hud.kidsWon ? 'Niños ✓' : `${hud.kidsKnocked}/${hud.kidsTotal}`}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center justify-between rounded-lg bg-[#f4efe4] px-2 py-1">
                    <div className="flex items-center gap-1">
                      <Feather className="h-3.5 w-3.5 text-[#6f3991]" />
                      <span>{hud.dovesCaught >= 3 ? 'Tórtolas ✓' : `Carreras ${hud.dovesCaught}/3`}</span>
                    </div>
                    <span className="text-[10px] text-[#6d5f4e]">Midna · Mia · Nina</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5 p-2 text-[11px] font-semibold">
                  <div className="flex items-center gap-1 rounded-lg bg-[#eef4f8] px-2 py-1">
                    <Bird className="h-3.5 w-3.5 shrink-0 text-[#4f7294]" />
                    <span className="truncate">
                      {hud.pigeonsWon ? 'Palomas ✓' : `${hud.pigeonsCaught}/${hud.pigeonsTotal}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-[#eef6ec] px-2 py-1">
                    <Trees className="h-3.5 w-3.5 shrink-0 text-[#458538]" />
                    <span className="truncate">
                      {hud.treesClaimed}/{hud.treesTotal}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#f7f0fa] px-2 py-1">
                    <Dog className="h-3.5 w-3.5 shrink-0 text-[#7d1f1b]" />
                    <span className="truncate">Equipo {recruitedAllies.length}/2</span>
                  </div>
                  {hud.allies.length > 0 && (
                    <div className="col-span-2 flex gap-1">
                      {hud.allies.map((a) => (
                        <div
                          key={a.id}
                          className="flex flex-1 items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold"
                          style={{
                            backgroundColor: a.recruited ? a.badgeColor : '#f2ede4',
                            color: a.recruited ? '#fff' : '#574a3a',
                          }}
                        >
                          <span className="truncate">{a.name}</span>
                          <span className="ml-auto">{a.recruited ? '✓' : 'Retar'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Transient status chips */}
        <div className="pointer-events-none mt-1.5 flex flex-wrap gap-1 text-[11px] font-bold">
          {hud.nearBellota && (
            <div className="flex items-center gap-1 rounded-full bg-[#f0659e] px-2.5 py-0.5 text-white shadow-sm">
              <Heart className="h-3 w-3 fill-white" />
              <span>Bellota ♥</span>
            </div>
          )}
          {hud.hiddenInBush && (
            <div className="flex items-center gap-1 rounded-full bg-[#2f7553] px-2.5 py-0.5 text-white shadow-sm">
              <EyeOff className="h-3 w-3" />
              <span>Escondido</span>
            </div>
          )}
          {hud.carriedLabel && (
            <div
              className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 shadow-sm ${
                hud.carryingCandy ? 'bg-[#ffd6ea] text-[#8a1953]' : 'bg-[#ffe8a3] text-[#6e4500]'
              }`}
            >
              {hud.carryingCandy ? <Candy className="h-3 w-3" /> : <Briefcase className="h-3 w-3" />}
              <span>{hud.carriedLabel}</span>
            </div>
          )}
          {hud.alertText && (
            <div className="rounded-full bg-[#d93f3f] px-2.5 py-0.5 text-white shadow-sm">{hud.alertText}</div>
          )}
        </div>
      </div>

      {/* Top-right utility buttons */}
      <div className="fixed top-3 right-3 z-10 flex items-center gap-1.5">
        {recruitedAllies.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setSelectedAllyForMenu(recruitedAllies[0].id);
              setAllyMenuOpen((v) => !v);
              setNevaOpen(false);
              setActiveCat(null);
              setActiveAllyDialog(null);
            }}
            aria-label="Equipo de perros"
            className="flex h-9 items-center gap-1 rounded-full bg-[#9e2b25] px-3 text-[12px] font-semibold text-white shadow-sm"
          >
            <Dog className="h-3.5 w-3.5" />
            <span>Aliados ({recruitedAllies.length}/2)</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setFirstPerson((prev) => {
              const next = !prev;
              firstPersonRef.current = next;
              return next;
            });
          }}
          aria-label="Cambiar cámara primera persona"
          className={`flex h-9 items-center gap-1 rounded-full px-3 text-[12px] font-semibold shadow-sm ${
            firstPerson ? 'bg-[#1d2b3a] text-[#fff8e6]' : 'bg-[#fffaf0]/95 text-[#1d2b3a]'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{firstPerson ? '3ª Pers.' : '1ª Pers.'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            const next = !nevaOpen;
            setNevaOpen(next);
            setActiveCat(null);
            setActiveAllyDialog(null);
            setAllyMenuOpen(false);
            if (next) playNevaGreet();
          }}
          aria-label="Información de Neva"
          className="flex h-9 items-center gap-1 rounded-full bg-[#265fa8] px-3 text-[12px] font-semibold text-white shadow-sm"
        >
          <Info className="h-3.5 w-3.5" />
          <span>Neva</span>
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fffaf0]/95 text-[#1d2b3a] shadow-sm"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => resetRef.current()}
          aria-label="Reiniciar partida"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fffaf0]/95 text-[#1d2b3a] shadow-sm"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Recruited Allies Command Menu (supports Fiona & Rústico + Desreclutar!) */}
      {recruitedAllies.length > 0 && allyMenuOpen && activeMenuAlly && (
        <div className="fixed top-14 right-3 z-20 w-64 rounded-2xl border-2 border-[#d4c3a8] bg-[#fffaf5] p-3 text-[#1d2b3a] shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#1d2b3a]">Aliados reclutados</span>
            <button
              type="button"
              onClick={() => setAllyMenuOpen(false)}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#efe5d5] text-[#3c3024]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>

          {recruitedAllies.length > 1 && (
            <div className="mb-2 flex gap-1">
              {recruitedAllies.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedAllyForMenu(a.id)}
                  className="flex-1 rounded-lg py-1 text-xs font-bold transition-colors"
                  style={{
                    backgroundColor: activeMenuAlly.id === a.id ? a.badgeColor : '#efe8dc',
                    color: activeMenuAlly.id === a.id ? '#fff' : '#4a3d2d',
                  }}
                >
                  {a.name}
                </button>
              ))}
            </div>
          )}

          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#5a4a38]">
            <span>{activeMenuAlly.breed}</span>
            {activeMenuAlly.busy && (
              <button
                type="button"
                onClick={() => stopDistractRef.current(activeMenuAlly.id)}
                className="rounded-full bg-[#d96b2b] px-2 py-0.5 text-[10px] font-bold text-white"
              >
                Llamar
              </button>
            )}
          </div>

          <div className="mb-2 grid grid-cols-2 gap-1.5">
            {hud.dogRoster.map((dog) => {
              const busyHere = dog.distractedByAllyId === activeMenuAlly.id;
              return (
                <button
                  key={dog.id}
                  type="button"
                  onClick={() => distractDogRef.current(activeMenuAlly.id, dog.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-semibold ${
                    busyHere ? 'bg-[#ffe4b5] text-[#5e3800]' : 'bg-[#f4eee4] hover:bg-[#e8decb]'
                  }`}
                >
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dog.familyColor }}
                  />
                  <span className="truncate">{dog.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => dismissAllyRef.current(activeMenuAlly.id)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f3e1e0] py-1.5 text-xs font-bold text-[#8c2320] hover:bg-[#eacccc]"
          >
            <UserMinus className="h-3.5 w-3.5" />
            <span>Desreclutar a {activeMenuAlly.name}</span>
          </button>
        </div>
      )}

      {/* Challenge Scoreboard Banner (Fiona: 30s trash | Rústico: 30s trees) */}
      {hud.challenge.phase !== 'none' && (
        <div className="fixed top-14 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-white bg-[#1d2b3a]/95 px-4 py-1.5 text-xs font-bold text-[#fff8e6] shadow-xl">
          <div className="flex items-center gap-1 text-[#38bdf8]">
            <span>Kopos</span>
            <span className="text-base">{hud.challenge.koposScore}</span>
          </div>
          <div className="flex flex-col items-center leading-tight">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#ffd23f]">
              {hud.challenge.label}
            </span>
            <span className="flex items-center gap-1 text-sm font-black">
              <Timer className="h-3.5 w-3.5 text-[#ffd23f]" />
              {hud.challenge.phase === 'countdown' ? 'Listo' : `${Math.ceil(hud.challenge.timeLeft)}s`}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[#fb923c]">
            <span className="text-base">{hud.challenge.rivalScore}</span>
            <span>{hud.challenge.allyName}</span>
          </div>
          <button
            type="button"
            onClick={() => cancelChallengeRef.current()}
            className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold hover:bg-white/25"
          >
            Salir
          </button>
        </div>
      )}

      {/* Race preview badge / Live timer / Cancel race button */}
      {hud.racePhase !== 'none' && (
        <div className="fixed top-14 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1d2b3a]/95 px-4 py-1.5 text-xs font-bold text-[#fff8e6] shadow-lg">
          {hud.racePhase === 'preview' ? (
            <>
              <Flag className="h-3.5 w-3.5 text-[#ffd23f]" />
              <span>Rutas: {hud.raceLabel}</span>
            </>
          ) : (
            <>
              <Timer className="h-3.5 w-3.5 text-[#ffd23f]" />
              <span>
                {hud.raceLabel} · {hud.raceElapsed.toFixed(1)}s
              </span>
            </>
          )}
          <button
            type="button"
            onClick={() => cancelRaceRef.current()}
            className="ml-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold hover:bg-white/25"
          >
            Salir
          </button>
        </div>
      )}

      {/* Big Countdown Overlay (Race start OR Ally Challenge start/end!) */}
      {(hud.raceCountdownText || hud.challenge.countdownText) && (
        <div className="pointer-events-none fixed top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
          <div className="rounded-3xl border-4 border-white bg-[#1d2b3a]/92 px-10 py-4 text-center text-6xl font-black tracking-wide text-[#ffd23f] shadow-2xl">
            {hud.challenge.countdownText ?? hud.raceCountdownText}
          </div>
        </div>
      )}

      {/* Toast message */}
      {hud.toast && (
        <div
          className={`pointer-events-none fixed left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#1d2b3a]/92 px-4 py-1.5 text-center text-[13px] font-semibold text-[#fff8e6] shadow-md ${
            hud.racePhase !== 'none' || hud.challenge.phase !== 'none' ? 'top-28' : 'top-14'
          }`}
        >
          {hud.toast}
        </div>
      )}

      {/* Ally Recruit Challenge Dialog (Fiona / Rústico) */}
      {dialogAlly && (
        <div
          className="fixed inset-x-4 top-1/2 z-20 mx-auto max-w-md -translate-y-1/2 rounded-2xl border-2 bg-[#fffaf5] p-5 text-[#23201b] shadow-xl"
          style={{ borderColor: dialogAlly.badgeColor }}
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold" style={{ color: dialogAlly.badgeColor }}>
                {dialogAlly.name} · {dialogAlly.breed}
              </h2>
              <p className="text-xs text-[#665848]">¡Gánale el duelo para reclutarlo!</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveAllyDialog(null)}
              aria-label="Cerrar reto"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#efe5d5] text-[#3a2f24]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-4 text-[13px] leading-snug text-[#42362a]">
            {dialogAlly.challengeType === 'trash'
              ? '«¡Guau! Si quieres que sea tu compañera, déjame más tarros de basura botados que yo en 30 segundos. ¡Ojo! Los cuidadores los recogen y los restan.»'
              : '«¡Guau! ¿Te atreves? El que tenga más árboles marcados en 30 segundos gana. ¡Puedes reorinar mis árboles para robármelos!»'}
          </p>
          <button
            type="button"
            onClick={() => startAllyChallengeRef.current(dialogAlly.id)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm"
            style={{ backgroundColor: dialogAlly.badgeColor }}
          >
            <Swords className="h-4 w-4" />
            <span>¡Iniciar reto de 30s!</span>
          </button>
        </div>
      )}

      {/* Cat Race Dialog (Midna, Mia, or Nina) */}
      {activeCat && (
        <div
          className="fixed inset-x-4 top-1/2 z-20 mx-auto max-w-md -translate-y-1/2 rounded-2xl border-2 bg-[#fffaf5] p-5 text-[#23201b] shadow-xl"
          style={{ borderColor: CAT_INFO[activeCat].borderHex }}
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold" style={{ color: CAT_INFO[activeCat].colorHex }}>
                {CAT_INFO[activeCat].name} · {CAT_INFO[activeCat].subtitle}
              </h2>
              <p className="text-xs text-[#6e5c78]">{CAT_INFO[activeCat].location}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveCat(null)}
              aria-label="Cerrar diálogo"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#efe5f5] text-[#3a1f4d]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 text-[13px] leading-snug text-[#3d3045]">
            <p>{CAT_INFO[activeCat].quote}</p>
            <button
              type="button"
              onClick={() => acceptCatRef.current(activeCat)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
              style={{ backgroundColor: CAT_INFO[activeCat].colorHex }}
            >
              {hud.acceptedCats[activeCat] && hud.racePhase === 'none' ? (
                <>
                  <Flag className="h-4 w-4" />
                  <span>¡Volver a correr con {CAT_INFO[activeCat].name}!</span>
                </>
              ) : (
                <>
                  <Cat className="h-4 w-4" />
                  <span>¡Empezar carrera de {CAT_INFO[activeCat].name}!</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Neva Info Center Panel */}
      {nevaOpen && (
        <div className="fixed inset-x-4 top-1/2 z-20 mx-auto max-w-md -translate-y-1/2 rounded-2xl border-2 border-[#d9c3a0] bg-[#fffaf0] p-5 text-[#23201b] shadow-xl">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#1d2b3a]">Neva · Centro de Información</h2>
              <p className="text-xs text-[#6e5c47]">Descansando a los pies de la iglesia blanca y azul</p>
            </div>
            <button
              type="button"
              onClick={() => setNevaOpen(false)}
              aria-label="Cerrar información"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#efe5d2] text-[#2b241c]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[65vh] space-y-2.5 overflow-y-auto text-[13px] leading-snug">
            <div className="space-y-1 rounded-xl bg-[#f3ead8] p-3">
              <div className="font-bold text-[#1d2b3a]">
                8 Huesos Deliciosos ({hud.bonesCollected}/{hud.bonesTotal})
              </div>
              <p className="text-[#4a3e30]">
                {hud.innerWon ? '✓ ' : '• '}
                <b>Botes Plaza ({hud.innerDown}/{hud.innerTotal})</b> y <b>Jardín ({hud.outerDown}/{hud.outerTotal}):</b> Kopos se para en dos patas
                para volcarlos.
              </p>
              <p className="text-[#4a3e30]">
                {hud.candyWon ? '✓ ' : '• '}
                <b>3 Dulces para Bellota ({hud.candiesDelivered}/3):</b> roba las 2 cosas de cada banca y sube hasta{' '}
                <b>lo más alto de la iglesia</b> para dárselos a <b>Bellota</b>.
              </p>
              <p className="text-[#4a3e30]">
                {hud.kidsWon ? '✓ ' : '• '}
                <b>Todos los Niños ({hud.kidsKnocked}/{hud.kidsTotal}):</b> bota a todos por la plaza, casas y techo.
              </p>
              <p className="text-[#4a3e30]">
                {hud.dovesCaught >= 3 ? '✓ ' : '• '}
                <b>3 Carreras ({hud.dovesCaught}/3):</b> habla con <b>Midna</b>, <b>Mia</b> y <b>Nina</b>. Ahora hay
                rutas alternas por techos, juegos y muros.
              </p>
              <p className="text-[#4a3e30]">
                {hud.pigeonsWon ? '✓ ' : '• '}
                <b>20 Palomas ({hud.pigeonsCaught}/{hud.pigeonsTotal}):</b> reclama <b>árboles ({hud.treesClaimed}/
                {hud.treesTotal})</b> para acorralarlas.
              </p>
              <p className="text-[#4a3e30]">
                • <b>Recluta hasta 2 perros:</b> <b>Ladrar</b> atrae a los no reclutados. Gánale a{' '}
                <b>Fiona (30s tarros)</b> y a <b>Rústico el Gran Danés (30s árboles)</b>. Puedes desreclutarlos desde{' '}
                <b>Aliados</b>.
              </p>
            </div>

            <div className="rounded-xl bg-[#eef4f8] p-3">
              <div className="mb-0.5 font-bold text-[#1d2b3a]">Controles</div>
              <p className="text-[#33485a]">
                Joystick / WASD / Flechas · Correr (Shift) · Doble salto (Espacio x2) · Ladrar (B/L o botón) · 1ª
                Persona (V o botón) · Cámara (arrastrar o Q/E) · Acción (F).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Active ally distraction recall pills */}
      {busyAllies.length > 0 && !nevaOpen && !activeCat && !dialogAlly && (
        <div className="fixed bottom-[86px] left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {busyAllies.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => stopDistractRef.current(a.id)}
              className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-md"
              style={{ backgroundColor: a.badgeColor }}
            >
              <Dog className="h-3.5 w-3.5" />
              <span>
                {a.playingDogName ? `${a.name} ↔ ${a.playingDogName} · Llamar` : `${a.name} en camino`}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Context action button */}
      {hud.nearby.type !== 'none' && !nevaOpen && !activeCat && !dialogAlly && (
        <button
          type="button"
          onClick={() => actionRef.current()}
          className={`fixed bottom-[34px] left-1/2 z-10 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-md ${
            hud.nearby.type === 'drop_item'
              ? 'bg-[#c96a1b]'
              : hud.nearby.type === 'candy' || hud.nearby.type === 'deliver_candy'
                ? 'bg-[#d43f8d]'
                : hud.nearby.type === 'cat'
                  ? 'bg-[#6f3991]'
                  : hud.nearby.type === 'ally'
                    ? hud.nearby.id === 'rustico'
                      ? 'bg-[#0f766e]'
                      : 'bg-[#9e2b25]'
                    : hud.nearby.type === 'tree'
                      ? 'bg-[#458538]'
                      : 'bg-[#265fa8]'
          }`}
        >
          {hud.nearby.label}
        </button>
      )}

      {/* Touch joystick & run/jump/bark buttons */}
      <div
        id="joy"
        ref={joyRef}
        className="fixed bottom-[32px] left-[24px] h-[120px] w-[120px] rounded-full bg-black/20"
      >
        <div
          id="knob"
          ref={knobRef}
          className="absolute top-[35px] left-[35px] h-[50px] w-[50px] rounded-full bg-white"
        />
      </div>
      <button
        id="bark"
        type="button"
        onClick={() => barkRef.current()}
        aria-label="Ladrar"
        className="fixed right-[108px] bottom-[32px] h-[68px] w-[68px] touch-none rounded-full border-0 bg-white/85 text-[13px] font-semibold text-[#1d2b3a] select-none active:scale-95 active:bg-[#ffe8a3]"
      >
        Ladrar
      </button>
      <button
        id="run"
        ref={runBtnRef}
        type="button"
        className={`fixed right-[20px] bottom-[122px] h-[76px] w-[76px] touch-none rounded-full border-0 text-[14px] font-semibold text-[#1d2b3a] select-none ${
          runningUi ? 'bg-[#ffb13b]' : 'bg-white/85'
        }`}
      >
        Correr
      </button>
      <button
        id="jump"
        ref={jumpBtnRef}
        type="button"
        className="fixed right-[20px] bottom-[32px] h-[76px] w-[76px] touch-none rounded-full border-0 bg-white/85 text-[14px] font-semibold text-[#1d2b3a] select-none"
      >
        <span className="block leading-tight">Saltar</span>
        <span className="block text-[10px] font-medium text-[#4a5b6a]">
          {hud.jumpsLeft === 2 ? 'x2' : hud.jumpsLeft === 1 ? 'x1' : ''}
        </span>
      </button>
    </div>
  );
}
