import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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
  Hammer,
} from 'lucide-react';
import { buildKopos } from './koposModel';
import {
  buildPiscoElquiWorld,
  OUTER_WALL_RADIUS,
  STAIR_END_Z,
  STAIR_START_Z,
  TERRACE_END_Z,
  TERRACE_HALF_W,
  type StealItem,
} from './worldBuilder';
import {
  playBagDrop,
  playBagGrab,
  playBigDogBark,
  playBushRustle,
  playCandyEat,
  playDoveChirp,
  playJump,
  playKick,
  playKidBounce,
  playKidTumble,
  playMidnaPurr,
  playNevaGreet,
  playPropBreak,
  playShoo,
  playStarFanfare,
  playTrashKnock,
  playTrashRestore,
  setAudioMuted,
  unlockAudio,
} from './audio';

type NearbyAction =
  | { type: 'none' }
  | { type: 'drop_item'; label: string }
  | { type: 'deliver_candy'; label: string }
  | { type: 'grab_item'; familyId: number; itemId: number; label: string }
  | { type: 'candy'; familyId: number; label: string }
  | { type: 'trash'; id: number; label: string }
  | { type: 'breakable'; id: number; label: string }
  | { type: 'neva'; label: string }
  | { type: 'midna'; label: string };

interface GameHudState {
  innerDown: number;
  innerWon: boolean;
  outerDown: number;
  outerWon: boolean;
  candiesDelivered: number;
  candyWon: boolean;
  kidsKnocked: number;
  kidsTotal: number;
  kidsWon: boolean;
  propsBroken: number;
  propsTotal: number;
  dovesCaught: number;
  midnaAccepted: boolean;
  bonesCollected: number;
  bonesTotal: number;
  jumpsLeft: number;
  carriedLabel: string | null;
  carryingCandy: boolean;
  hiddenInBush: boolean;
  nearby: NearbyAction;
  alertText: string | null;
  toast: string | null;
  allDone: boolean;
}

const INITIAL_HUD: GameHudState = {
  innerDown: 0,
  innerWon: false,
  outerDown: 0,
  outerWon: false,
  candiesDelivered: 0,
  candyWon: false,
  kidsKnocked: 0,
  kidsTotal: 15,
  kidsWon: false,
  propsBroken: 0,
  propsTotal: 20,
  dovesCaught: 0,
  midnaAccepted: false,
  bonesCollected: 0,
  bonesTotal: 7,
  jumpsLeft: 2,
  carriedLabel: null,
  carryingCandy: false,
  hiddenInBush: false,
  nearby: { type: 'none' },
  alertText: null,
  toast: null,
  allDone: false,
};

interface PuffParticle {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  vy: number;
  vx: number;
  vz: number;
  grow: number;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const joyRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const jumpBtnRef = useRef<HTMLButtonElement>(null);
  const runBtnRef = useRef<HTMLButtonElement>(null);

  const [runningUi, setRunningUi] = useState(false);
  const [muted, setMuted] = useState(false);
  const [nevaOpen, setNevaOpen] = useState(false);
  const [midnaOpen, setMidnaOpen] = useState(false);
  const [hud, setHud] = useState<GameHudState>(INITIAL_HUD);

  const actionRef = useRef<() => void>(() => {});
  const resetRef = useRef<() => void>(() => {});
  const acceptMidnaRef = useRef<() => void>(() => {});
  const nevaOpenRef = useRef(false);
  const midnaOpenRef = useRef(false);

  useEffect(() => {
    nevaOpenRef.current = nevaOpen;
  }, [nevaOpen]);

  useEffect(() => {
    midnaOpenRef.current = midnaOpen;
  }, [midnaOpen]);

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
    scene.background = new THREE.Color(0x8fc7ee);
    scene.fog = new THREE.Fog(0x8fc7ee, 56, 138);

    const cam = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 280);
    const ren = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    ren.outputColorSpace = THREE.SRGBColorSpace;
    ren.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    ren.setSize(window.innerWidth, window.innerHeight);
    ren.shadowMap.enabled = !isSoftwareGl;
    mount.appendChild(ren.domElement);

    const onResize = () => {
      cam.aspect = window.innerWidth / window.innerHeight;
      cam.updateProjectionMatrix();
      ren.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a60, 0.8));
    const sun = new THREE.DirectionalLight(0xfff1d6, 0.78);
    sun.position.set(18, 32, 14);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52 });
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const world = buildPiscoElquiWorld(scene);
    const { kopos, body, tail, tongue, legs } = buildKopos(scene);

    const KOPOS_SCALE = 0.58;
    kopos.scale.setScalar(KOPOS_SCALE);

    const SPAWN = { x: 0, z: 8.8 };
    kopos.position.set(SPAWN.x, 0.13, SPAWN.z);
    kopos.rotation.y = Math.PI;

    const totalKids = world.families.length + world.playground.extraKids.length;
    const totalBones = world.stars.length;
    const totalProps = world.breakables.length;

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

    let yaw = 0;
    let pitch = 0.46;
    let vy = 0;
    let knockVX = 0;
    let knockVZ = 0;
    let air = false;
    let jumpsLeft = 2;
    let doubleJumpSpin = 0;
    let running = false;
    let phase = 0;

    let innerWon = false;
    let outerWon = false;
    let candyWon = false;
    let kidsWon = false;
    let midnaAccepted = false;
    let trashAngerTimer = 0;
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
      let h = 0;
      if (Math.abs(x) < TERRACE_HALF_W && z <= STAIR_END_Z && z > TERRACE_END_Z) h = Math.max(h, 3);
      else if (Math.abs(x) < 3.2 && z <= STAIR_START_Z && z > STAIR_END_Z) {
        h = Math.max(h, 0.3 * Math.min(10, Math.floor((STAIR_START_Z - z) / 0.4) + 1));
      }
      const r = Math.hypot(x, z);
      if (r < 22.2) h = Math.max(h, 0.04);
      if (r < 8.6) h = Math.max(h, 0.09);
      if (Math.abs(x) < 1.38 && Math.abs(z) < 23.4) h = Math.max(h, 0.13);
      if (Math.abs(z) < 1.38 && Math.abs(x) < 23.4) h = Math.max(h, 0.13);
      if (
        currentY >= 0.32 &&
        r > OUTER_WALL_RADIUS - 0.55 &&
        r < OUTER_WALL_RADIUS + 0.55 &&
        Math.abs(x) > 3.0 &&
        Math.abs(z) > 3.0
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
      // Enlarged terrace side walls unless climbing stairs or above
      if (Math.abs(a) < TERRACE_HALF_W + 0.25 && b < STAIR_END_Z + 0.25 && b > TERRACE_END_Z - 0.2 && py < 2.55) {
        const onStairs = Math.abs(a) < 3.1 && b > STAIR_END_Z - 0.3;
        if (!onStairs) return false;
      }
      if (Math.abs(a) < 3.2 && b <= STAIR_START_Z && b > STAIR_END_Z) {
        const stairY = 0.3 * Math.min(10, Math.floor((STAIR_START_Z - b) / 0.4) + 1);
        if (stairY - py > 0.55) return false;
      }
      // Low perimeter stone wall (jumpable!)
      if (
        py < 0.55 &&
        r > OUTER_WALL_RADIUS - 0.48 &&
        r < OUTER_WALL_RADIUS + 0.48 &&
        Math.abs(a) > 3.0 &&
        Math.abs(b) > 3.0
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

    const acceptMidnaMissions = () => {
      unlockAudio();
      if (!midnaAccepted) {
        midnaAccepted = true;
        for (const dove of world.doves) {
          if (!dove.caught) dove.ring.visible = true;
        }
        playMidnaPurr();
        spawnBurst(world.midna.x, world.midna.y + 0.5, world.midna.z, 0xc792ea, 12, 2.0, 0.55, 1.0);
        showToast('¡Midna activó las 3 misiones de tórtolas! ¡Persíguelas por los parkours!', 4.2);
      } else {
        playMidnaPurr();
      }
      setMidnaOpen(false);
    };
    acceptMidnaRef.current = acceptMidnaMissions;

    const breakProp = (id: number) => {
      const bp = world.breakables[id];
      if (!bp || bp.broken) return;
      bp.broken = true;
      bp.animT = 0;
      bp.intactGroup.visible = false;
      bp.debrisGroup.visible = true;
      playPropBreak();
      const burstCol = bp.kind === 'crate' ? 0xd4a46a : bp.kind === 'pot' ? 0xe05278 : 0xd47d56;
      spawnBurst(bp.x, bp.y + 0.4, bp.z, burstCol, 10, 2.2, 0.45, 0.95);
    };

    const knockTrashCan = (canId: number) => {
      const can = world.trashCans[canId];
      if (!can || can.knocked) return;
      can.knocked = true;
      can.restoreProgress = 0;
      can.cooldown = 0.8;
      can.litterGroup.visible = true;
      can.progressRing.visible = false;
      trashAngerTimer = 5.5;
      playTrashKnock();
      spawnBurst(can.x, 0.7 * can.scale, can.z, 0xfff0b8, can.size === 'large' ? 12 : 8, 2.2, 0.45, 0.9);

      const innerCans = world.trashCans.filter((c) => c.zone === 'inner');
      const outerCans = world.trashCans.filter((c) => c.zone === 'outer');
      const innerDown = innerCans.filter((c) => c.knocked).length;
      const outerDown = outerCans.filter((c) => c.knocked).length;

      if (!innerWon && innerDown >= innerCans.length) {
        innerWon = true;
        unlockBoneById('trash_inner');
        playStarFanfare();
        showToast('¡Botaste los 4 botes de la plaza! ¡Hueso delicioso desbloqueado!', 4.2);
      } else if (!outerWon && outerDown >= outerCans.length) {
        outerWon = true;
        unlockBoneById('trash_outer');
        playStarFanfare();
        showToast('¡Botaste los 8 botes del jardín! ¡Hueso delicioso desbloqueado!', 4.2);
      } else if (can.size === 'large') {
        showToast(
          `¡Bote GRANDE volcado! El cuidador tardará más (${can.zone === 'inner' ? `${innerDown}/4` : `${outerDown}/8`})`,
          2.2,
        );
      } else if (can.zone === 'inner' && !innerWon) {
        showToast(`¡Bote plaza ${innerDown}/4!`, 1.7);
      } else if (can.zone === 'outer' && !outerWon) {
        showToast(`¡Bote jardín ${outerDown}/8!`, 1.7);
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
          showToast('¡Primero lleva este dulce a Neva (a los pies de la iglesia)!', 2.6);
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
        showToast('¡Tienes el dulce! ¡Llévaselo a Neva o escóndete en los arbustos!', 3.6);
      }
    };

    const deliverCandyToNeva = () => {
      if (carriedCandyFamilyId === null) return;
      const f = world.families[carriedCandyFamilyId];
      carriedCandyFamilyId = null;
      if (!f) return;

      f.carriedLollipop.visible = false;
      f.candyTaken = true;
      playCandyEat();
      playNevaGreet();
      spawnBurst(world.neva.x, 0.85, world.neva.z, 0xff7ad9, 14, 2.4, 0.6, 1.15);

      const delivered = world.families.filter((fam) => fam.candyTaken).length;
      if (!candyWon && delivered >= world.families.length) {
        candyWon = true;
        unlockBoneById('candy');
        playStarFanfare();
        showToast('¡Le llevaste los 3 dulces a Neva! ¡Hueso delicioso desbloqueado!', 4.4);
      } else {
        showToast(
          `¡Neva recibió el dulce (${delivered}/${world.families.length})! ¡Corre por el siguiente!`,
          3.0,
        );
      }
    };

    const triggerNearbyAction = () => {
      unlockAudio();
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      if (carriedCandyFamilyId !== null && Math.hypot(px - world.neva.x, pz - world.neva.z) < 3.6) {
        deliverCandyToNeva();
        return;
      }
      if (carriedItem !== null) {
        dropCarriedItem();
        return;
      }
      if (Math.hypot(px - world.midna.x, pz - world.midna.z) < 3.6) {
        const nextOpen = !midnaOpenRef.current;
        setMidnaOpen(nextOpen);
        setNevaOpen(false);
        if (nextOpen) playMidnaPurr();
        return;
      }
      if (Math.hypot(px - world.neva.x, pz - world.neva.z) < 2.8) {
        const nextOpen = !nevaOpenRef.current;
        setNevaOpen(nextOpen);
        setMidnaOpen(false);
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
      for (const bp of world.breakables) {
        if (!bp.broken && Math.abs(py - bp.y) < 1.2 && Math.hypot(px - bp.x, pz - bp.z) < 1.8) {
          breakProp(bp.id);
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
      vy = 0;
      knockVX = 0;
      knockVZ = 0;
      air = false;
      jumpsLeft = 2;
      doubleJumpSpin = 0;
      innerWon = false;
      outerWon = false;
      candyWon = false;
      kidsWon = false;
      midnaAccepted = false;
      trashAngerTimer = 0;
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
      setMidnaOpen(false);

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
      }
      for (const bp of world.breakables) {
        bp.broken = false;
        bp.animT = 0;
        bp.intactGroup.visible = true;
        bp.debrisGroup.visible = false;
        for (const s of bp.shards) {
          s.mesh.position.set(s.ox, s.oy, s.oz);
          s.mesh.rotation.set(0, 0, 0);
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
        dog.x = dog.centerX + Math.cos(dog.angle) * dog.orbitRadius;
        dog.z = dog.centerZ + Math.sin(dog.angle) * dog.orbitRadius;
        dog.group.position.set(dog.x, 0.04, dog.z);
      }
      for (const dove of world.doves) {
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
        dove.caught = false;
        dove.group.visible = true;
        dove.group.position.set(sx, sy, sz);
        dove.ring.visible = false;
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
      showToast('¡Partida reiniciada! ¡A juntar los 7 huesos deliciosos!', 2.8);
    };
    resetRef.current = resetGame;

    const keys: Record<string, number> = {};
    const jumpNow = () => {
      unlockAudio();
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
      if (key === 'f' && !e.repeat) triggerNearbyAction();
      if (key === 'escape') {
        setNevaOpen(false);
        setMidnaOpen(false);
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
      pitch = Math.max(0.14, Math.min(1.22, pitch + (e.clientY - ly) * 0.005));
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

    function updateBreakables(dt: number) {
      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      for (const bp of world.breakables) {
        if (!bp.broken) {
          if (Math.abs(py - bp.y) < 1.1 && Math.hypot(px - bp.x, pz - bp.z) < bp.radius) {
            breakProp(bp.id);
          }
          continue;
        }
        if (bp.animT < 1.2) {
          bp.animT = Math.min(1.2, bp.animT + dt);
          const tt = bp.animT;
          for (const s of bp.shards) {
            const sx = s.ox + s.vx * tt * 0.6;
            const sz = s.oz + s.vz * tt * 0.6;
            const rawY = s.oy + s.vy * tt - 4.9 * tt * tt;
            const sy = rawY < 0.06 ? 0.06 + Math.abs(rawY - 0.06) * Math.exp(-tt * 3.5) * 0.35 : rawY;
            s.mesh.position.set(sx, sy, sz);
            s.mesh.rotation.set(s.rx * tt, s.ry * tt, 0);
          }
        }
      }
    }

    function updateCaretakers(dt: number, t: number) {
      if (trashAngerTimer > 0) trashAngerTimer -= dt;
      const claimedIds = new Set<number>();

      const allActive = !innerWon || !outerWon;
      for (const ct of world.caretakers) {
        ct.targetCanId = null;
        if (!allActive) continue;
        let bestId: number | null = null;
        let bestDist = Infinity;
        for (const can of world.trashCans) {
          if (!can.knocked) continue;
          if (can.zone === 'inner' && innerWon) continue;
          if (can.zone === 'outer' && outerWon) continue;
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
        if (ct.shooCooldown > 0) ct.shooCooldown -= dt;
        const dKopos = Math.hypot(px - ct.x, pz - ct.z);
        ct.chasingKopos = false;
        ct.sweeping = false;

        let targetX = ct.patrolPoints[ct.patrolIndex][0];
        let targetZ = ct.patrolPoints[ct.patrolIndex][1];
        let speed = 2.1;

        const canChase =
          !hiddenInBush && trashAngerTimer > 0 && kopos.position.y < 1.25 && dKopos < 8.5 && ct.shooCooldown <= 0;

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
          speed = 3.0;
          const dCan = Math.hypot(ct.x - can.x, ct.z - can.z);
          if (dCan < 1.05 + can.scale * 0.25) {
            ct.sweeping = true;
            speed = 0;
            can.restoreProgress += dt / can.restoreDuration;
            can.progressRing.visible = true;
            can.progressRing.scale.setScalar(1.15 - can.restoreProgress * 0.45);
            const lookYaw = Math.atan2(can.x - ct.x, can.z - ct.z);
            let dy = lookYaw - ct.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            ct.yaw += dy * Math.min(1, dt * 9);

            if (can.restoreProgress >= 1) {
              can.knocked = false;
              can.restoreProgress = 0;
              can.progressRing.visible = false;
              can.litterGroup.visible = false;
              ct.targetCanId = null;
              playTrashRestore();
              showToast('¡Un cuidador levantó un bote!', 1.7);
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
        Math.hypot(px - world.neva.x, pz - world.neva.z) < 2.85 &&
        py < 1.5
      ) {
        deliverCandyToNeva();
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

        // If Kopos is hidden inside a bush, dogs lose sight of him!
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
          let dx = px - dog.x;
          let dz = pz - dog.z;
          const dist = Math.hypot(dx, dz) || 1;
          if (dist > 0.05) {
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

          if (dog.pushCooldown <= 0 && py < 1.25 && dist < 1.45) {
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

    function updateMidnaAndDoves(dt: number, t: number) {
      if (doveHintCooldown > 0) doveHintCooldown -= dt;

      world.midna.tail.rotation.z = Math.sin(t * 2.2) * 0.25;
      world.midna.markerSprite.position.y = world.midna.y + 1.05 + Math.sin(t * 2.4) * 0.07;
      world.midna.markerSprite.scale.setScalar(midnaAccepted ? 0.56 : 0.72 + Math.sin(t * 3.0) * 0.05);

      const px = kopos.position.x;
      const py = kopos.position.y;
      const pz = kopos.position.z;

      for (const dove of world.doves) {
        if (dove.caught) continue;
        dove.ring.visible = midnaAccepted;
        if (midnaAccepted) {
          const rs = 0.95 + Math.sin(t * 4.0) * 0.1;
          dove.ring.scale.set(rs, rs, 1);
        }

        if (dove.flying) {
          dove.flyT += dt / 0.65;
          const k = Math.min(1, dove.flyT);
          dove.x = dove.startX + (dove.targetX - dove.startX) * k;
          dove.z = dove.startZ + (dove.targetZ - dove.startZ) * k;
          dove.y = dove.startY + (dove.targetY - dove.startY) * k + Math.sin(k * Math.PI) * 1.45;
          const flap = Math.sin(t * 28) * 0.95;
          dove.leftWing.rotation.z = flap;
          dove.rightWing.rotation.z = -flap;
          dove.group.position.set(dove.x, dove.y, dove.z);
          dove.group.rotation.y = Math.atan2(dove.targetX - dove.startX, dove.targetZ - dove.startZ);
          if (k >= 1) {
            dove.flying = false;
            dove.flyT = 0;
          }
          continue;
        }

        const isLast = dove.stepIndex === dove.waypoints.length - 1;
        const bob = Math.abs(Math.sin(t * (isLast ? 5.2 : 3.2) + dove.stepIndex)) * (isLast ? 0.16 : 0.05);
        dove.group.position.set(dove.x, dove.y + bob, dove.z);
        dove.group.rotation.y = Math.sin(t * 1.5 + dove.stepIndex) * 0.6;
        const idleFlap = Math.sin(t * (isLast ? 10 : 4)) * (isLast ? 0.35 : 0.12);
        dove.leftWing.rotation.z = idleFlap;
        dove.rightWing.rotation.z = -idleFlap;

        const distXZ = Math.hypot(px - dove.x, pz - dove.z);
        const distY = Math.abs(py - dove.y);

        if (!midnaAccepted) {
          if (distXZ < 2.6 && distY < 2.0 && doveHintCooldown <= 0) {
            doveHintCooldown = 3.5;
            showToast('¡Habla primero con Midna (en el jacarandá morado) para activar las tórtolas!', 3.0);
          }
          continue;
        }

        if (!isLast) {
          if (distXZ < 3.4 && distY < 2.2) {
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
            spawnBurst(dove.x, dove.y + 0.25, dove.z, 0xe8dfd5, 6, 1.5, 0.4, 0.9);
            playDoveChirp();
          }
        } else {
          if (distXZ < 1.85 && Math.abs(py + 0.45 - dove.y) < 1.9) {
            dove.caught = true;
            dove.group.visible = false;
            spawnBurst(dove.x, dove.y + 0.35, dove.z, 0xffd23f, 20, 3.3, 0.85, 1.3);
            spawnBurst(dove.x, dove.y + 0.35, dove.z, 0xe8dfd5, 10, 2.2, 0.55, 1.0);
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
                ? `¡FELICIDADES! ¡Conseguiste los ${totalBones} huesos deliciosos de Pisco Elqui!`
                : `¡Atrapaste la ${dove.label}! ¡Hueso delicioso conseguido!`,
              4.2,
            );
          }
        }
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

      if (sp > 0.1) {
        const moveSpd = (fast ? 9.4 : 4.6) * sp;
        vx += (x / len) * moveSpd;
        vz += (z / len) * moveSpd;
        let d = Math.atan2(x, z) - kopos.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        kopos.rotation.y += d * Math.min(1, dt * 12);
        phase += dt * (fast ? 20 : 12) * sp;
      }

      const nx = p.x + vx * dt;
      const nz = p.z + vz * dt;
      if (isFree(nx, p.z, p.y)) p.x = nx;
      if (isFree(p.x, nz, p.y)) p.z = nz;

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

      const run = sp > 0.1 ? 1 : 0;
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
      tail.rotation.y = Math.sin(t * (run ? 14 : 7)) * 0.6;
      tongue.visible = (!!run || air) && carriedItem === null && carriedCandyFamilyId === null;

      world.neva.chest.scale.y = 1 + Math.sin(t * 1.8) * 0.06;
      world.neva.zs.forEach((sprite, i) => {
        const k = (t * 0.35 + i / 3) % 1;
        sprite.position.set(world.neva.x - 0.25 + k * 0.6, 0.72 + k * 0.95, world.neva.z + 0.35);
        sprite.scale.setScalar(0.22 + k * 0.28);
        sprite.material.opacity = 1 - k;
      });
      world.neva.infoSprite.position.y = 1.48 + Math.sin(t * 2.2) * 0.06;

      updateHidingBushes(dt, t);
      updateBreakables(dt);
      updateFountain(t);
      updatePlayground(dt, t);
      updateTrashCans(dt);
      updateCaretakers(dt, t);
      updateFamilies(dt, t);
      updateGuardDogs(dt, t);
      updateMidnaAndDoves(dt, t);
      updateBones(dt, t);
      updatePuffs(dt);

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) toastMsg = null;
      }

      const nevaDist = Math.hypot(p.x - world.neva.x, p.z - world.neva.z);
      const midnaDist = Math.hypot(p.x - world.midna.x, p.z - world.midna.z);
      if (nevaOpenRef.current && nevaDist > 3.8) setNevaOpen(false);
      if (midnaOpenRef.current && midnaDist > 4.6) setMidnaOpen(false);

      const h = Math.cos(pitch) * 6.9;
      const cx = p.x + Math.sin(yaw) * h;
      const cz = p.z + Math.cos(yaw) * h;
      cam.position.set(cx, Math.max(p.y + Math.sin(pitch) * 6.6, groundAt(cx, cz, 0) + 1.05), cz);
      cam.lookAt(p.x, p.y + 0.52, p.z);

      ren.render(scene, cam);

      hudTimer += dt;
      if (hudTimer >= 0.12) {
        hudTimer = 0;
        let nearby: NearbyAction = { type: 'none' };
        const heldItem = getCarriedStealItem();
        if (carriedCandyFamilyId !== null && nevaDist < 3.6) {
          nearby = { type: 'deliver_candy', label: 'Entregar dulce a Neva (F)' };
        } else if (heldItem) {
          nearby = { type: 'drop_item', label: `Soltar ${heldItem.label} (F)` };
        } else if (midnaDist < 3.6) {
          nearby = {
            type: 'midna',
            label: midnaAccepted ? 'Hablar con Midna (F)' : 'Activar tórtolas con Midna (F)',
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
          if (nearby.type === 'none') {
            for (const bp of world.breakables) {
              if (!bp.broken && Math.abs(p.y - bp.y) < 1.2 && Math.hypot(p.x - bp.x, p.z - bp.z) < 1.8) {
                nearby = { type: 'breakable', id: bp.id, label: 'Romper objeto (F)' };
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

        const innerDown = world.trashCans.filter((c) => c.zone === 'inner' && c.knocked).length;
        const outerDown = world.trashCans.filter((c) => c.zone === 'outer' && c.knocked).length;
        const candiesDelivered = world.families.filter((f) => f.candyTaken).length;
        const kidsKnocked = getKnockedKidsCount();
        const propsBroken = world.breakables.filter((b) => b.broken).length;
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

        setHud({
          innerDown,
          innerWon,
          outerDown,
          outerWon,
          candiesDelivered,
          candyWon,
          kidsKnocked,
          kidsTotal: totalKids,
          kidsWon,
          propsBroken,
          propsTotal: totalProps,
          dovesCaught,
          midnaAccepted,
          bonesCollected,
          bonesTotal: totalBones,
          jumpsLeft,
          carriedLabel:
            carriedCandyFamilyId !== null ? 'Dulce → Neva' : heldItem ? heldItem.label : null,
          carryingCandy: carriedCandyFamilyId !== null,
          hiddenInBush,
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
      puffGeo.dispose();
      world.cleanup();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      ren.dispose();
      if (cv.parentNode === mount) mount.removeChild(cv);
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setAudioMuted(next);
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mountRef} className="h-full w-full" />

      {/* Compact top-left progress HUD */}
      <div className="pointer-events-none fixed top-3 left-3 flex max-w-[70vw] flex-wrap items-center gap-1.5 text-[12px] font-semibold text-[#1d2b3a]">
        <div className="flex items-center gap-1 rounded-full bg-[#fffaf0]/92 px-2.5 py-1 shadow-sm">
          <Bone className="h-3.5 w-3.5 fill-[#fff0c4] text-[#b88614]" />
          <span>
            {hud.bonesCollected}/{hud.bonesTotal}
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-[#fffaf0]/92 px-2.5 py-1 shadow-sm">
          <Trash2 className={`h-3.5 w-3.5 ${hud.innerWon ? 'text-[#2f7553]' : 'text-[#3c6e54]'}`} />
          <span>{hud.innerWon ? 'Plaza ✓' : `Plaza ${hud.innerDown}/4`}</span>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-[#fffaf0]/92 px-2.5 py-1 shadow-sm">
          <Trash2 className="h-3.5 w-3.5 text-[#2b6e7f]" />
          <span>{hud.outerWon ? 'Jardín ✓' : `Jardín ${hud.outerDown}/8`}</span>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-[#fffaf0]/92 px-2.5 py-1 shadow-sm">
          <Candy className="h-3.5 w-3.5 text-[#d94d7a]" />
          <span>{hud.candyWon ? 'Dulces ✓' : `Dulces ${hud.candiesDelivered}/3`}</span>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-[#fffaf0]/92 px-2.5 py-1 shadow-sm">
          <Users className="h-3.5 w-3.5 text-[#c76e1f]" />
          <span>
            {hud.kidsWon ? 'Niños ✓' : `Niños ${hud.kidsKnocked}/${hud.kidsTotal}`}
          </span>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-[#fffaf0]/92 px-2.5 py-1 shadow-sm">
          <Feather className="h-3.5 w-3.5 text-[#6f3991]" />
          <span>{hud.dovesCaught >= 3 ? 'Tórtolas ✓' : `Tórtolas ${hud.dovesCaught}/3`}</span>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-[#fffaf0]/92 px-2.5 py-1 shadow-sm">
          <Hammer className="h-3.5 w-3.5 text-[#9c4b2e]" />
          <span>
            {hud.propsBroken}/{hud.propsTotal}
          </span>
        </div>
        {hud.hiddenInBush && (
          <div className="flex items-center gap-1 rounded-full bg-[#2f7553] px-2.5 py-1 text-white shadow-sm">
            <EyeOff className="h-3.5 w-3.5" />
            <span>Escondido</span>
          </div>
        )}
        {hud.carriedLabel && (
          <div
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 shadow-sm ${
              hud.carryingCandy ? 'bg-[#ffd6ea] text-[#8a1953]' : 'bg-[#ffe8a3] text-[#6e4500]'
            }`}
          >
            {hud.carryingCandy ? (
              <Candy className="h-3.5 w-3.5" />
            ) : (
              <Briefcase className="h-3.5 w-3.5" />
            )}
            <span>{hud.carriedLabel}</span>
          </div>
        )}
        {hud.alertText && (
          <div className="rounded-full bg-[#d93f3f] px-2.5 py-1 text-white shadow-sm">{hud.alertText}</div>
        )}
      </div>

      {/* Top-right utility buttons */}
      <div className="fixed top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            const next = !midnaOpen;
            setMidnaOpen(next);
            setNevaOpen(false);
            if (next) playMidnaPurr();
          }}
          aria-label="Hablar con Midna"
          className="flex h-9 items-center gap-1 rounded-full bg-[#6f3991] px-3 text-[12px] font-semibold text-white shadow-sm"
        >
          <Cat className="h-3.5 w-3.5" />
          <span>Midna</span>
        </button>
        <button
          type="button"
          onClick={() => {
            const next = !nevaOpen;
            setNevaOpen(next);
            setMidnaOpen(false);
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
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fffaf0]/90 text-[#1d2b3a] shadow-sm"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => resetRef.current()}
          aria-label="Reiniciar partida"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fffaf0]/90 text-[#1d2b3a] shadow-sm"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Toast message */}
      {hud.toast && (
        <div className="pointer-events-none fixed top-14 left-1/2 -translate-x-1/2 rounded-full bg-[#1d2b3a]/90 px-4 py-1.5 text-center text-[13px] font-semibold text-[#fff8e6] shadow-md">
          {hud.toast}
        </div>
      )}

      {/* Midna Mission Dialog */}
      {midnaOpen && (
        <div className="fixed inset-x-4 top-1/2 z-20 mx-auto max-w-md -translate-y-1/2 rounded-2xl border-2 border-[#b794d4] bg-[#fffaf5] p-5 text-[#23201b] shadow-xl">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#4f266b]">Midna · Gata Carey</h2>
              <p className="text-xs text-[#6e5c78]">Descansando en el jacarandá junto al pasillo sur</p>
            </div>
            <button
              type="button"
              onClick={() => setMidnaOpen(false)}
              aria-label="Cerrar diálogo de Midna"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#efe5f5] text-[#3a1f4d]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 text-[13px] leading-snug text-[#3d3045]">
            <p>
              «Miau… ¿Buscas los <b>huesos deliciosos</b> de los 3 parkours, Kopos? Ahora los cuidan{' '}
              <b>3 tórtolas</b> traviesas. Cuando te acerques, volarán de plataforma en plataforma hasta el mirador
              final.»
            </p>
            <div className="rounded-xl bg-[#f4ecf9] p-3 text-[12px] space-y-1">
              <div>• <b>Oeste:</b> a la izquierda de la iglesia blanca con azul.</div>
              <div>• <b>Este:</b> detrás del área de juegos infantiles.</div>
              <div>• <b>Sur:</b> cruzando el muro bajo hacia el lado sur.</div>
            </div>
            {hud.midnaAccepted ? (
              <div className="rounded-xl bg-[#e7f4ea] px-3 py-2 text-center font-semibold text-[#235c36]">
                ¡Misiones activas! Tórtolas atrapadas: {hud.dovesCaught}/3
              </div>
            ) : (
              <button
                type="button"
                onClick={() => acceptMidnaRef.current()}
                className="w-full rounded-xl bg-[#6f3991] px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
              >
                ¡Aceptar misiones de tórtolas!
              </button>
            )}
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

          <div className="space-y-2.5 text-[13px] leading-snug">
            <div className="rounded-xl bg-[#f3ead8] p-3 space-y-1">
              <div className="font-bold text-[#1d2b3a]">
                7 Huesos Deliciosos ({hud.bonesCollected}/{hud.bonesTotal})
              </div>
              <p className="text-[#4a3e30]">
                {hud.innerWon ? '✓ ' : '• '}
                <b>Botes Plaza ({hud.innerDown}/4):</b> vuelca los 4 botes verdes interiores.
              </p>
              <p className="text-[#4a3e30]">
                {hud.outerWon ? '✓ ' : '• '}
                <b>Botes Jardín ({hud.outerDown}/8):</b> entre los <b>dos anillos de jardines</b>; los grandes retrasan
                más a los cuidadores.
              </p>
              <p className="text-[#4a3e30]">
                {hud.candyWon ? '✓ ' : '• '}
                <b>3 Dulces ({hud.candiesDelivered}/3):</b> roba las <b>2 cosas</b> de cada banca y llévale el dulce{' '}
                <b>a Neva</b>. ¡Puedes <b>esconderte en los arbustos</b> (con anillo verde) para despistar a los perros!
              </p>
              <p className="text-[#4a3e30]">
                {hud.kidsWon ? '✓ ' : '• '}
                <b>Todos los Niños ({hud.kidsKnocked}/{hud.kidsTotal}):</b> bota a todos (¡algunos están escondidos
                tras las casas, tras la iglesia y en el techo!).
              </p>
              <p className="text-[#4a3e30]">
                {hud.dovesCaught >= 3 ? '✓ ' : '• '}
                <b>3 Tórtolas ({hud.dovesCaught}/3):</b> habla con <b>Midna</b> en el jacarandá.
              </p>
              <p className="text-[#4a3e30]">
                • <b>Objetos ({hud.propsBroken}/{hud.propsTotal}):</b> ¡rompe maceteros, cajas y cántaros de greda por
                toda la plaza!
              </p>
            </div>

            <div className="rounded-xl bg-[#eef4f8] p-3">
              <div className="mb-0.5 font-bold text-[#1d2b3a]">Controles</div>
              <p className="text-[#33485a]">
                Joystick / WASD / Flechas · Correr (Shift) · Doble salto (Espacio x2) · Cámara (arrastrar o Q/E) ·
                Acción (F o botón inferior).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Context action button */}
      {hud.nearby.type !== 'none' && !nevaOpen && !midnaOpen && (
        <button
          type="button"
          onClick={() => actionRef.current()}
          className={`fixed bottom-[34px] left-1/2 z-10 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-md ${
            hud.nearby.type === 'drop_item'
              ? 'bg-[#c96a1b]'
              : hud.nearby.type === 'candy' || hud.nearby.type === 'deliver_candy'
                ? 'bg-[#d43f8d]'
                : hud.nearby.type === 'midna'
                  ? 'bg-[#6f3991]'
                  : 'bg-[#265fa8]'
          }`}
        >
          {hud.nearby.label}
        </button>
      )}

      {/* Touch joystick & run/jump buttons */}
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
        id="run"
        ref={runBtnRef}
        type="button"
        className={`fixed right-[20px] bottom-[122px] h-[76px] w-[76px] touch-none rounded-full border-0 text-[14px] font-semibold text-[#1d2b3a] select-none ${
          runningUi ? 'bg-[#ffb13b]' : 'bg-white/80'
        }`}
      >
        Correr
      </button>
      <button
        id="jump"
        ref={jumpBtnRef}
        type="button"
        className="fixed right-[20px] bottom-[32px] h-[76px] w-[76px] touch-none rounded-full border-0 bg-white/80 text-[14px] font-semibold text-[#1d2b3a] select-none"
      >
        <span className="block leading-tight">Saltar</span>
        <span className="block text-[10px] font-medium text-[#4a5b6a]">
          {hud.jumpsLeft === 2 ? 'x2' : hud.jumpsLeft === 1 ? 'x1' : ''}
        </span>
      </button>
    </div>
  );
}
