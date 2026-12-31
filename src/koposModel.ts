import * as THREE from 'three';

export interface KoposRig {
  kopos: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  tail: THREE.Group;
  tongue: THREE.Mesh;
  legs: THREE.Group[];
  copHat: THREE.Group;
  robberMask: THREE.Group;
}

// Colors sampled from the reference photo of Kopos
const FUR_FACE = 0xfaf6ee; // cleaner white-cream on snout & brow
const FUR_WHITE = 0xf4eee0; // primary fluffy off-white coat
const FUR_CREAM = 0xe9dec5; // warm cream undercoat & wavy ruff
const FUR_TOAST = 0xdecda9; // soft toasted cream patches / back shadows
const EAR_LIGHT = 0xd8b888; // pale biscuit transition at ear base
const EAR_TAN = 0xc2935c; // warm honey-caramel folded ears
const EAR_TIP = 0xa67846; // darker toasted ear fold & tip
const NOSE_DARK = 0x221b17; // dark charcoal-brown nose
const NOSE_LIP = 0x3a2f28; // subtle mouth line / nostril edge
const EYE_DARK = 0x15110f; // dark expressive almond eyes
const EYE_RIM = 0x3e3127; // dark eyelid / lash rim visible in photo
const MOLE_SPOT = 0x5c4433; // tiny freckle/mole above the right eye
const TONGUE_PINK = 0xe8737d; // happy pink tongue
const PAW_CREAM = 0xe3d6bd; // shaded lower paw feathering

function createFluffGeo(
  radius: number,
  detail: number,
  wobble: number,
  seed: number,
): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(radius, detail);
  // Convert to non-indexed so flatShading gives crisp low-poly fur facets
  const geo = base.toNonIndexed();
  base.dispose();
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      Math.sin(x * 7.1 + seed) * Math.cos(y * 6.3 + seed * 1.7) +
      Math.sin(z * 8.4 - seed * 0.9) * 0.6;
    const s = 1 + (n / 1.6) * wobble;
    pos.setXYZ(i, x * s, y * s, z * s);
  }
  geo.computeVertexNormals();
  return geo;
}

function createTuftConeGeo(
  radius: number,
  height: number,
  segments = 6,
  curveBack = 0.04,
): THREE.BufferGeometry {
  const base = new THREE.ConeGeometry(radius, height, segments);
  const pos = base.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + height * 0.5) / height; // 0 base -> 1 tip
    pos.setZ(i, pos.getZ(i) - t * t * curveBack);
    pos.setX(i, pos.getX(i) * (1 - 0.12 * t));
  }
  base.computeVertexNormals();
  return base;
}

function createRoundedEarFlapGeo(side: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (side >= 0) {
    shape.moveTo(0, 0.14);
    shape.bezierCurveTo(0.14, 0.12, 0.24, -0.02, 0.2, -0.18);
    shape.bezierCurveTo(0.16, -0.32, 0.04, -0.37, -0.04, -0.31);
    shape.bezierCurveTo(-0.14, -0.23, -0.16, -0.05, -0.11, 0.08);
    shape.quadraticCurveTo(-0.06, 0.15, 0, 0.14);
  } else {
    // Mirrored across X with CCW winding so FrontSide normals stay outward
    shape.moveTo(0, 0.14);
    shape.quadraticCurveTo(0.06, 0.15, 0.11, 0.08);
    shape.bezierCurveTo(0.16, -0.05, 0.14, -0.23, 0.04, -0.31);
    shape.bezierCurveTo(-0.04, -0.37, -0.16, -0.32, -0.2, -0.18);
    shape.bezierCurveTo(-0.24, -0.02, -0.14, 0.12, 0, 0.14);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.032,
    bevelThickness: 0.028,
    curveSegments: 6,
  });
  geo.center();

  // Soft forward cup curve so it drapes naturally against the head
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const bend = Math.max(0, 0.12 - y) * 0.22 - x * x * 0.25;
    pos.setZ(i, pos.getZ(i) + bend);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildKopos(scene: THREE.Scene): KoposRig {
  const matCache = new Map<number, THREE.MeshLambertMaterial>();
  const getMat = (color: number) => {
    let m = matCache.get(color);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color, flatShading: true });
      matCache.set(color, m);
    }
    return m;
  };

  const add = (
    geo: THREE.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D,
  ) => {
    const m = new THREE.Mesh(geo, getMat(color));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const kopos = new THREE.Group();
  scene.add(kopos);

  // =========================================================================
  // BODY — extra fluffy, thick, round, double-coated barrel silhouette
  // =========================================================================
  const body = new THREE.Group();
  body.position.y = 0.8;
  kopos.add(body);

  // Core barrel torso
  const torso = add(createFluffGeo(0.56, 2, 0.055, 1.1), FUR_WHITE, 0, -0.02, -0.02, body);
  torso.scale.set(1.06, 0.9, 1.32);

  // Full deep chest / brisket
  const brisket = add(createFluffGeo(0.46, 1, 0.075, 2.3), FUR_WHITE, 0, -0.08, 0.48, body);
  brisket.scale.set(1.12, 0.96, 0.94);

  // Plump rounded rump
  const rump = add(createFluffGeo(0.48, 1, 0.07, 3.7), FUR_CREAM, 0, 0.02, -0.46, body);
  rump.scale.set(1.08, 0.94, 0.92);

  // Shaggy wavy back & flank tufts matching the thick coat in the top photo
  const backTufts: Array<[number, number, number, number, number, number, number, number, number]> = [
    // x, y, z, r, sx, sy, sz, color, seed
    [0, 0.36, 0.16, 0.31, 1.2, 0.72, 1.24, FUR_WHITE, 4.1],
    [0, 0.35, -0.18, 0.32, 1.24, 0.72, 1.26, FUR_CREAM, 5.2],
    [0, 0.29, -0.46, 0.3, 1.14, 0.75, 1.08, FUR_TOAST, 6.3],
    [-0.39, 0.16, 0.16, 0.29, 0.9, 0.88, 1.24, FUR_CREAM, 7.4],
    [0.39, 0.16, 0.16, 0.29, 0.9, 0.88, 1.24, FUR_WHITE, 8.5],
    [-0.41, 0.12, -0.22, 0.3, 0.92, 0.85, 1.2, FUR_TOAST, 9.6],
    [0.41, 0.12, -0.22, 0.3, 0.92, 0.85, 1.2, FUR_CREAM, 10.7],
    [-0.4, -0.13, 0.02, 0.28, 0.98, 0.78, 1.4, FUR_WHITE, 11.8],
    [0.4, -0.13, 0.02, 0.28, 0.98, 0.78, 1.4, FUR_WHITE, 12.9],
    [-0.35, -0.1, -0.42, 0.28, 0.94, 0.82, 1.1, FUR_CREAM, 13.4],
    [0.35, -0.1, -0.42, 0.28, 0.94, 0.82, 1.1, FUR_CREAM, 14.1],
    // Extra plump low-hanging belly fluff like the chonky silhouette in the photo
    [0, -0.3, 0.04, 0.37, 1.18, 0.65, 1.38, FUR_CREAM, 15.2],
    [0, -0.26, 0.32, 0.29, 1.12, 0.62, 0.96, FUR_WHITE, 16.4],
  ];
  for (const [x, y, z, r, sx, sy, sz, col, seed] of backTufts) {
    const t = add(createFluffGeo(r, 1, 0.095, seed), col, x, y, z, body);
    t.scale.set(sx, sy, sz);
  }

  // Wavy fur ridges sweeping backwards over the back & sides
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = 0.26 - i * 0.22;
      const y = 0.26 - i * 0.02;
      const wave = add(
        createTuftConeGeo(0.14, 0.3, 5, 0.06),
        i % 2 === 0 ? FUR_WHITE : FUR_CREAM,
        s * (0.43 - i * 0.02),
        y,
        z,
        body,
      );
      wave.rotation.x = -Math.PI * 0.48;
      wave.rotation.z = s * 0.55;
      wave.rotation.y = s * -0.25;
    }
  }

  // Signature thick fluffy NECK RUFF / MANE framing the head (iconic in the photo!)
  const ruffGroup = new THREE.Group();
  ruffGroup.position.set(0, 0.16, 0.54);
  body.add(ruffGroup);

  const ruffCount = 12;
  for (let i = 0; i < ruffCount; i++) {
    const a = (i / ruffCount) * Math.PI * 2;
    const isBottom = Math.sin(a) < -0.35;
    const isTop = Math.sin(a) > 0.45;
    const rx = Math.cos(a) * (isBottom ? 0.34 : 0.4);
    const ry = Math.sin(a) * (isBottom ? 0.3 : 0.31) + 0.06;
    const rz = isBottom ? 0.18 : isTop ? -0.06 : 0.05;
    const col = i % 3 === 0 ? FUR_CREAM : i % 5 === 0 ? FUR_TOAST : FUR_WHITE;
    const puff = add(
      createFluffGeo(isBottom ? 0.22 : 0.2, 1, 0.11, 20 + i * 1.3),
      col,
      rx,
      ry,
      rz,
      ruffGroup,
    );
    puff.scale.set(1.05, 1.0, 1.25);
    puff.rotation.z = a;
    puff.rotation.y = Math.cos(a) * -0.22;
    puff.rotation.x = Math.sin(a) * 0.22;
  }

  // Layered shoulder cape tufts visible clearly from behind/above (just like the top dog!)
  for (let i = -3; i <= 3; i++) {
    const angle = i * 0.32;
    const cape = add(
      createTuftConeGeo(0.125, 0.32, 5, 0.07),
      Math.abs(i) % 2 === 0 ? FUR_WHITE : FUR_CREAM,
      Math.sin(angle) * 0.44,
      0.34 - Math.abs(i) * 0.045,
      -0.08 - Math.abs(i) * 0.03,
      ruffGroup,
    );
    cape.rotation.x = -Math.PI * 0.56;
    cape.rotation.z = -angle * 0.75;
  }

  // Subtle warm toasted-caramel fur accent tucked behind the right side of the neck (seen in photo)
  const neckPatch = add(createFluffGeo(0.15, 1, 0.09, 27.6), EAR_LIGHT, -0.34, 0.08, -0.14, ruffGroup);
  neckPatch.scale.set(0.85, 0.95, 1.15);

  // Layered chest bib feathering below the chin
  for (let i = -2; i <= 2; i++) {
    const bib = add(
      createTuftConeGeo(0.11, 0.28, 5, 0.05),
      i === 0 ? FUR_FACE : FUR_WHITE,
      i * 0.11,
      -0.2,
      0.24 - Math.abs(i) * 0.04,
      ruffGroup,
    );
    bib.rotation.x = Math.PI * 0.88;
    bib.rotation.z = i * 0.18;
  }

  // =========================================================================
  // HEAD — soft broad domed skull, clean white face, folded caramel ears,
  // dark almond eyes with eyeliner, broad blunt snout & signature mole spot
  // =========================================================================
  const head = new THREE.Group();
  head.position.set(0, 0.46, 0.72);
  body.add(head);

  // Main domed skull
  const skull = add(createFluffGeo(0.39, 2, 0.035, 31.1), FUR_FACE, 0, 0.04, 0, head);
  skull.scale.set(1.08, 0.94, 1.04);

  // Warm cream crown cap transitioning into the fluffy ruff behind
  const crown = add(createFluffGeo(0.3, 1, 0.06, 32.4), FUR_WHITE, 0, 0.22, -0.1, head);
  crown.scale.set(1.08, 0.68, 1.04);

  // Subtle cream-biscuit halo on the very back of the head
  const nape = add(createFluffGeo(0.28, 1, 0.08, 33.7), FUR_CREAM, 0, 0.08, -0.24, head);
  nape.scale.set(1.18, 0.95, 0.76);

  // Plush fluffy cheeks curving into the neck ruff
  for (const s of [-1, 1]) {
    const cheek = add(createFluffGeo(0.23, 1, 0.07, 35 + s), FUR_WHITE, s * 0.27, -0.05, 0.02, head);
    cheek.scale.set(1.0, 0.88, 1.02);

    // Side feather wisps tucked under ears
    const wisp = add(
      createTuftConeGeo(0.11, 0.26, 5, 0.05),
      FUR_CREAM,
      s * 0.34,
      -0.08,
      -0.1,
      head,
    );
    wisp.rotation.x = Math.PI * 0.72;
    wisp.rotation.z = s * -0.58;
  }

  // Broad, soft, blunt snout (not narrow/pointy)
  const snout = add(createFluffGeo(0.21, 2, 0.02, 41.2), FUR_FACE, 0, -0.09, 0.32, head);
  snout.scale.set(1.08, 0.78, 1.12);

  // Plush whisker pads / flews flanking the nose
  for (const s of [-1, 1]) {
    const pad = add(new THREE.SphereGeometry(0.1, 8, 6), FUR_FACE, s * 0.095, -0.12, 0.42, head);
    pad.scale.set(1.12, 0.88, 0.92);
  }

  // Soft lower jaw / chin
  const chin = add(new THREE.SphereGeometry(0.12, 8, 6), FUR_WHITE, 0, -0.2, 0.35, head);
  chin.scale.set(1.02, 0.56, 1.05);

  // Subtle dark lip line cleanly placed beneath the plush muzzle pads
  const mouthLine = add(new THREE.BoxGeometry(0.16, 0.02, 0.05), NOSE_LIP, 0, -0.172, 0.515, head);
  mouthLine.rotation.x = 0.08;

  // Large rounded charcoal-black nose with subtle shiny catchlight
  const nose = add(new THREE.SphereGeometry(0.084, 10, 8), NOSE_DARK, 0, -0.042, 0.54, head);
  nose.scale.set(1.26, 0.88, 0.8);
  const noseBridge = add(new THREE.SphereGeometry(0.055, 8, 6), NOSE_DARK, 0, -0.018, 0.51, head);
  noseBridge.scale.set(1.15, 0.6, 0.9);
  for (const s of [-1, 1]) {
    // Tiny nostril bevel
    add(new THREE.SphereGeometry(0.018, 6, 5), EYE_DARK, s * 0.042, -0.052, 0.592, head);
  }
  const noseShine = new THREE.Mesh(
    new THREE.SphereGeometry(0.016, 6, 5),
    new THREE.MeshBasicMaterial({ color: 0x8f8278 }),
  );
  noseShine.position.set(-0.028, -0.018, 0.596);
  head.add(noseShine);

  // Expressive dark almond eyes positioned cleanly on the skull surface (no clipping!)
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    // Skull ellipsoid surface at x=±0.165, y=0.095 is z≈0.369
    eyeGroup.position.set(s * 0.165, 0.095, 0.376);
    eyeGroup.rotation.y = s * 0.32;
    eyeGroup.rotation.x = -0.1;
    head.add(eyeGroup);

    // Dark eyeliner / lash rim (prominent on Kopos's sweet face in the photo)
    const rim = add(new THREE.SphereGeometry(0.068, 9, 7), EYE_RIM, 0, 0, -0.002, eyeGroup);
    rim.scale.set(1.14, 0.92, 0.68);

    // Dark glossy eyeball
    const eye = add(new THREE.SphereGeometry(0.056, 9, 7), EYE_DARK, 0, 0.002, 0.018, eyeGroup);
    eye.scale.set(1.06, 0.94, 0.85);

    // Life-giving bright white specular catchlight
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), catchlightMat);
    shine.position.set(s * -0.016, 0.02, 0.06);
    eyeGroup.add(shine);

    // Soft cream eyebrow tuft above each eye
    const brow = add(createFluffGeo(0.085, 1, 0.08, 48 + s), FUR_FACE, s * 0.17, 0.195, 0.325, head);
    brow.scale.set(1.35, 0.62, 0.78);
    brow.rotation.z = s * -0.22;
  }

  // Signature small dark freckle/mole above the right eye (snug on forehead curvature)
  const mole = add(new THREE.SphereGeometry(0.021, 6, 5), MOLE_SPOT, -0.115, 0.215, 0.348, head);
  mole.scale.set(1.12, 0.86, 0.55);
  mole.rotation.x = -0.45;
  mole.rotation.y = -0.28;

  // Signature semi-floppy, forward-folded toasted-biscuit EARS
  const earFlapLeftGeo = createRoundedEarFlapGeo(-1);
  const earFlapRightGeo = createRoundedEarFlapGeo(1);
  for (const s of [-1, 1]) {
    const earGroup = new THREE.Group();
    earGroup.position.set(s * 0.28, 0.25, -0.02);
    earGroup.rotation.y = s * -0.22;
    earGroup.rotation.z = s * 0.24;
    earGroup.rotation.x = 0.2;
    head.add(earGroup);

    // Pale biscuit cushion base where ear rises gently from skull
    const base = add(createFluffGeo(0.145, 1, 0.06, 52 + s), EAR_LIGHT, s * 0.02, 0.03, -0.02, earGroup);
    base.scale.set(1.1, 0.68, 1.05);

    // Soft folded forward triangular caramel ear flap (positive scale so normals stay outward)
    const flap = add(s < 0 ? earFlapLeftGeo : earFlapRightGeo, EAR_TAN, s * 0.1, -0.08, 0.05, earGroup);
    flap.scale.set(0.92, 0.96, 0.92);
    flap.rotation.z = s * 0.28;
    flap.rotation.y = s * 0.32;
    flap.rotation.x = 0.26;

    // Darker toasted caramel tip / lower rim
    const tip = add(createFluffGeo(0.085, 1, 0.07, 56 + s), EAR_TIP, s * 0.15, -0.22, 0.08, earGroup);
    tip.scale.set(0.76, 1.15, 0.6);
    tip.rotation.z = s * 0.25;

    // Pale fluffy inner fringe near the ear fold
    const fringe = add(createFluffGeo(0.08, 1, 0.1, 59 + s), FUR_CREAM, s * 0.04, -0.06, -0.05, earGroup);
    fringe.scale.set(0.8, 1.3, 0.8);
  }

  // Happy pink tongue (visibility toggled on run by the animation loop)
  const tongue = add(new THREE.BoxGeometry(0.115, 0.035, 0.21), TONGUE_PINK, 0, -0.215, 0.465, head);
  tongue.rotation.x = 0.28;

  // =========================================================================
  // TAIL — long, lush, plumed feathered tail curving gracefully upward
  // =========================================================================
  const tail = new THREE.Group();
  tail.position.set(0, 0.2, -0.66);
  body.add(tail);

  const tailSegs: Array<[number, number, number, number, number, number]> = [
    // y, z, radius, sx, sy, sz
    [0.08, -0.06, 0.2, 1.0, 0.96, 1.18],
    [0.21, -0.19, 0.23, 0.98, 1.08, 1.28],
    [0.36, -0.28, 0.22, 0.94, 1.16, 1.26],
    [0.49, -0.26, 0.19, 0.9, 1.12, 1.18],
    [0.58, -0.18, 0.145, 0.84, 1.02, 1.16],
  ];
  tailSegs.forEach(([y, z, r, sx, sy, sz], i) => {
    const seg = add(
      createFluffGeo(r, 1, 0.115, 70 + i * 2.1),
      i === 0 ? FUR_CREAM : i % 2 === 0 ? FUR_FACE : FUR_WHITE,
      0,
      y,
      z,
      tail,
    );
    seg.scale.set(sx, sy, sz);
  });
  // Feathered side plumes sweeping off the tail arc
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const plume = add(
        createTuftConeGeo(0.085, 0.28, 5, 0.05),
        i === 0 ? FUR_CREAM : FUR_WHITE,
        s * (0.11 - i * 0.01),
        0.15 + i * 0.13,
        -0.2 - i * 0.035,
        tail,
      );
      plume.rotation.x = -Math.PI * 0.65;
      plume.rotation.z = s * 0.38;
    }
  }

  // =========================================================================
  // LEGS & BROAD FLUFFY FEATHERED PAWS (exact pivots & grounded flush at y=0)
  // =========================================================================
  const legs: THREE.Group[] = [];
  const legCoords: Array<[number, number, boolean]> = [
    [-0.31, 0.45, true],
    [0.31, 0.45, true],
    [-0.31, -0.45, false],
    [0.31, -0.45, false],
  ];
  for (const [x, z, isFront] of legCoords) {
    const p = new THREE.Group();
    p.position.set(x, 0.5, z);
    kopos.add(p);

    // Fluffy upper shoulder / thigh cap blending into the round torso
    const thigh = add(
      createFluffGeo(isFront ? 0.19 : 0.22, 1, 0.075, 90 + x * 10 + z),
      isFront ? FUR_WHITE : FUR_CREAM,
      0,
      -0.06,
      isFront ? 0 : -0.02,
      p,
    );
    thigh.scale.set(0.95, 1.12, isFront ? 1.0 : 1.15);

    // Sturdy fluffy leg column
    add(new THREE.CylinderGeometry(0.145, 0.125, 0.42, 7), FUR_WHITE, 0, -0.25, 0, p);

    // Back-of-leg fur feathering (clearly visible on Kopos's legs in the photo)
    const fringe = add(createTuftConeGeo(0.085, 0.22, 5, 0.04), FUR_CREAM, 0, -0.22, -0.1, p);
    fringe.rotation.x = -Math.PI * 0.68;

    // Broad fluffy paw resting flush on the ground (local y = -0.50 -> world y = 0)
    const pawMain = add(new THREE.SphereGeometry(0.135, 8, 6), PAW_CREAM, 0, -0.435, 0.04, p);
    pawMain.scale.set(1.12, 0.5, 1.25);

    // 3 cute splayed furry toe puffs extending forward
    for (const ti of [-1, 0, 1]) {
      const toe = add(
        new THREE.SphereGeometry(0.056, 6, 5),
        FUR_WHITE,
        ti * 0.072,
        -0.455,
        0.155 - Math.abs(ti) * 0.022,
        p,
      );
      toe.scale.set(0.88, 0.72, 1.22);
    }

    legs.push(p);
  }

  // Toggleable Cops & Robbers accessories on Kopos's head (hidden outside mini-game!)
  const copHat = new THREE.Group();
  copHat.position.set(0, 0.34, 0.02);
  copHat.visible = false;
  head.add(copHat);
  add(new THREE.CylinderGeometry(0.27, 0.25, 0.14, 12), 0x2f5335, 0, 0.06, 0, copHat);
  add(new THREE.CylinderGeometry(0.32, 0.28, 0.07, 12), 0x3b6642, 0, 0.15, -0.02, copHat);
  add(new THREE.CylinderGeometry(0.265, 0.265, 0.045, 12), 0x1a1e1c, 0, 0.02, 0, copHat);
  const brim = add(new THREE.BoxGeometry(0.36, 0.032, 0.2), 0x121414, 0, -0.01, 0.22, copHat);
  brim.rotation.x = 0.2;
  add(new THREE.SphereGeometry(0.048, 6, 5), 0xe6b64c, 0, 0.11, 0.25, copHat);

  const robberMask = new THREE.Group();
  robberMask.position.set(0, 0.08, 0.31);
  robberMask.visible = false;
  head.add(robberMask);
  add(new THREE.BoxGeometry(0.56, 0.15, 0.08), 0x18181b, 0, 0, 0, robberMask);
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.06, 0.05, 0.56), 0x18181b, s * 0.32, 0, -0.25, robberMask);
  }
  const knotTail = add(new THREE.BoxGeometry(0.18, 0.06, 0.06), 0x18181b, 0.05, 0, -0.52, robberMask);
  knotTail.rotation.z = -0.35;

  kopos.position.set(0, 0, 6);

  return { kopos, body, head, tail, tongue, legs, copHat, robberMask };
}
