import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LANE_X, SEGMENT_LENGTH, TRACK_WIDTH } from './themes.js';

const C = (hex) => new THREE.Color(hex);

// Deterministic PRNG matching Liliebe World so frosting drips & sprinkles look art-directed
function makeRng(seed = 20251217) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Exact Liliebe World Material Kit (from liliebeworld.my.id & hangout.html):
 * Soft matte clay surfaces contrasted with glossy clearcoat icing, chrome, pearl,
 * cherry-red accents, glowing crystals, fairy bulbs, and faceted amethyst rock.
 */
export function createPalette() {
  const matte = (c, r = 0.85, e = 0) =>
    new THREE.MeshStandardMaterial({
      color: c,
      roughness: r,
      metalness: 0,
      emissive: e,
      envMapIntensity: 0.4,
    });

  const sprinkleColors = [0xff5f8f, 0xfff1a8, 0x98d8a0, 0x9fd8ff, 0xc9a7ff, 0xffffff].map(
    (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, clearcoat: 0.85 })
  );

  return {
    // Core Liliebe Hangout & Laland palette
    matcha: matte(0x7ccf88, 0.85),
    matcha2: matte(0x62b873, 0.85),
    lalandGrass: matte(0xb5cc95, 0.72),
    lalandGrassD: matte(0x93ad76, 0.75),
    soil: matte(0xb88a63, 0.78),
    soilD: matte(0x9a6f4c, 0.82),
    blush: matte(0xff9cc2, 0.62),
    cream: matte(0xfff5f8, 0.72),
    creamWarm: matte(0xfff0e2, 0.8),
    white: matte(0xffffff, 0.6),
    wood: matte(0xe9b9a6, 0.75),
    bark: matte(0xb78a86, 0.82),
    mintRoof: matte(0x92dcc6, 0.55),
    lilacRoof: matte(0xc4a6ff, 0.5),
    strawberryRoof: matte(0xf4a3bf, 0.6),
    peachPastel: matte(0xfbc197, 0.72),
    blossom: matte(0xffc4dc, 0.75),
    blossom2: matte(0xffe3ee, 0.75),
    blossom3: matte(0xff9fc6, 0.75),
    booth: matte(0xb3173a, 0.5),
    boothD: matte(0x7d0c26, 0.5),
    gold: new THREE.MeshStandardMaterial({ color: 0xe8b24a, roughness: 0.32, metalness: 0.35 }),
    frog: matte(0xa4dec8, 0.65),
    frogD: matte(0x8ccbb4, 0.65),

    // Signature glossy / physical Liliebe World materials
    chrome: new THREE.MeshStandardMaterial({ color: 0xeef1f6, metalness: 1.0, roughness: 0.12 }),
    pearl: new THREE.MeshPhysicalMaterial({
      color: 0xfff5f8,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      sheen: 1,
      sheenColor: C(0xffb7d5),
      iridescence: 0.5,
    }),
    red: new THREE.MeshPhysicalMaterial({
      color: 0xe61c4d,
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),
    pinkGloss: new THREE.MeshPhysicalMaterial({
      color: 0xff6f9f,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      sheen: 1,
      sheenColor: C(0xffd0e4),
    }),
    dark: new THREE.MeshPhysicalMaterial({ color: 0x2a1420, roughness: 0.25, clearcoat: 0.8 }),
    icing: new THREE.MeshPhysicalMaterial({
      color: 0xd2b4ff,
      roughness: 0.22,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
    }),
    icingW: new THREE.MeshPhysicalMaterial({
      color: 0xfffdf9,
      roughness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }),
    starCharm: new THREE.MeshPhysicalMaterial({
      color: 0xffd6ec,
      metalness: 0.55,
      roughness: 0.2,
      clearcoat: 1,
      emissive: 0xff9cc8,
      emissiveIntensity: 0.18,
    }),
    amethyst: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      flatShading: true,
      roughness: 0.3,
      metalness: 0.15,
      clearcoat: 0.6,
      emissive: 0x6e5a9a,
      emissiveIntensity: 0.3,
    }),
    crystal: new THREE.MeshStandardMaterial({
      color: 0xf0a6e8,
      emissive: 0xd76bd9,
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.1,
      flatShading: true,
    }),
    crystal2: new THREE.MeshStandardMaterial({
      color: 0xffb7d5,
      emissive: 0xff5fa8,
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.1,
      flatShading: true,
    }),
    neonPink: new THREE.MeshStandardMaterial({
      color: 0xff7ab8,
      emissive: 0xff3d9a,
      emissiveIntensity: 0.7,
    }),
    neonCyan: new THREE.MeshStandardMaterial({
      color: 0x8ff3ff,
      emissive: 0x2fd8ff,
      emissiveIntensity: 0.7,
    }),
    fairy: new THREE.MeshStandardMaterial({
      color: 0xffe9b8,
      emissive: 0xffc56b,
      emissiveIntensity: 0.65,
    }),
    win: new THREE.MeshStandardMaterial({
      color: 0xfff1c9,
      emissive: 0xffc56b,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    }),
    cloud: new THREE.MeshStandardMaterial({
      color: 0xfffdfb,
      roughness: 0.85,
      metalness: 0,
      emissive: 0xffeaf2,
      emissiveIntensity: 0.14,
      envMapIntensity: 0.35,
    }),
    pond: new THREE.MeshPhysicalMaterial({
      color: 0x9feaff,
      roughness: 0.06,
      clearcoat: 1,
      transparent: true,
      opacity: 0.9,
    }),

    // Bunny-hoodie character vinyl/clay materials (soft matte contrasted with glossy bow/berry!)
    hoodiePink: matte(0xf7a4c4, 0.8),
    earInnerCream: matte(0xfff6f2, 0.84),
    dressPink: matte(0xffcfe2, 0.82),
    dressRuffle: matte(0xfff7fa, 0.84),
    skinCream: matte(0xfff0e6, 0.82),
    hairStrawberry: matte(0xf295b5, 0.8),
    sneakerPink: matte(0xf38bb0, 0.72),
    cheek: matte(0xff9ebc, 0.85),

    sprinkles: sprinkleColors,
    rainbow: ['#ff9ec4', '#ffc49e', '#fff1a0', '#a8f0c0', '#9fd8ff', '#c9a7ff'].map(
      (c) =>
        new THREE.MeshStandardMaterial({
          color: c,
          emissive: c,
          emissiveIntensity: 0.25,
          roughness: 0.35,
          transparent: true,
          opacity: 0.92,
        })
    ),
    shadowBlob: new THREE.MeshBasicMaterial({
      color: '#5a2a40',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
  };
}

// Liliebe World heart & star shapes
const heartShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.6);
  s.bezierCurveTo(-0.2, -0.4, -1, 0.05, -0.55, 0.5);
  s.bezierCurveTo(-0.3, 0.72, -0.05, 0.6, 0, 0.38);
  s.bezierCurveTo(0.05, 0.6, 0.3, 0.72, 0.55, 0.5);
  s.bezierCurveTo(1, 0.05, 0.2, -0.4, 0, -0.6);
  return s;
})();

const starShape = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.42 : 1;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
})();

function makeExtrude(shape, d = 0.24) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 3,
    curveSegments: 12,
  });
  g.center();
  return g;
}

// Plump teardrop icing drip (exact LatheGeometry from hangout.html)
function makeDripGeo(L, r) {
  const pts = [
    new THREE.Vector2(r * 0.95, 0.02),
    new THREE.Vector2(r * 0.8, -L * 0.35),
    new THREE.Vector2(r * 0.85, -L + r * 2.1),
  ];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 0.5;
    pts.push(new THREE.Vector2(Math.cos(a) * r * 1.15, -L + r * 1.15 - Math.sin(a) * r * 1.15));
  }
  pts[pts.length - 1].x = 0;
  pts.reverse();
  return new THREE.LatheGeometry(pts, 12);
}

// Rounded slab helper (exact Laland clay blob)
function makeClayBlob(w, h, d, r, b, m) {
  const s = new THREE.Shape();
  const rw = w - 2 * b;
  const rh = h - 2 * b;
  const x = -rw / 2;
  const y = -rh / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + rw - r, y);
  s.quadraticCurveTo(x + rw, y, x + rw, y + r);
  s.lineTo(x + rw, y + rh - r);
  s.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
  s.lineTo(x + r, y + rh);
  s.quadraticCurveTo(x, y + rh, x, y + rh - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, d - 2 * b),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 4,
    curveSegments: 10,
  });
  g.center();
  const msh = new THREE.Mesh(g, m);
  msh.castShadow = true;
  msh.receiveShadow = true;
  return msh;
}

export class DioramaAssets {
  constructor() {
    this.pal = createPalette();
    this.shared = {
      heartGeo: makeExtrude(heartShape, 0.25),
      balloonHeartGeo: (() => {
        const g = new THREE.ExtrudeGeometry(heartShape, {
          depth: 0.48,
          bevelEnabled: true,
          bevelThickness: 0.36,
          bevelSize: 0.2,
          bevelSegments: 7,
          curveSegments: 22,
        });
        g.center();
        return g;
      })(),
      starGeo: makeExtrude(starShape, 0.2),
      sphereLow: new THREE.SphereGeometry(1, 14, 12),
      sphereMed: new THREE.SphereGeometry(1, 20, 16),
      sphereHi: new THREE.SphereGeometry(1, 26, 20),
      sprinkleGeo: new THREE.CapsuleGeometry(0.032, 0.11, 3, 8),
      dripShort: makeDripGeo(0.45, 0.14),
      dripMed: makeDripGeo(0.7, 0.16),
      dripLong: makeDripGeo(0.95, 0.18),
      linkGeo: new THREE.TorusGeometry(0.11, 0.035, 8, 14),
    };

    // Animated shader uniforms shared by Liliebe World waterfall & heart gate
    this.flowUniforms = {
      uTime: { value: 0 },
      uA: { value: C(0x7fe8ff) },
      uB: { value: C(0xffb7d5) },
      uGlow: { value: 0.95 },
    };
    this.gateUniforms = {
      uTime: { value: 0 },
      uGlow: { value: 1.0 },
    };
  }

  _mesh(geo, mat, x = 0, y = 0, z = 0, cast = true) {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.castShadow = cast;
    o.receiveShadow = true;
    return o;
  }

  _rbox(w, h, d, r, mat, x = 0, y = 0, z = 0, cast = true) {
    return this._mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z, cast);
  }

  /**
   * 3D Vinyl/Clay Bunny-Hoodie Chibi Character upgraded to match Liliebe World's
   * soft matte clay + glossy cherry-red & pearl accents + real shadow casting.
   */
  createPlayerCharacter() {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.76, 22), this.pal.shadowBlob);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    root.add(shadow);

    const makeLeg = (side) => {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.2, 0.54, 0);

      const thigh = this._mesh(new THREE.CapsuleGeometry(0.115, 0.15, 8, 12), this.pal.skinCream, 0, -0.1, 0);
      hipPivot.add(thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.y = -0.2;
      hipPivot.add(kneePivot);

      const sock = this._mesh(new THREE.CapsuleGeometry(0.11, 0.13, 8, 12), this.pal.cream, 0, -0.09, 0);
      kneePivot.add(sock);

      const sockCuff = this._mesh(new THREE.TorusGeometry(0.115, 0.032, 8, 16), this.pal.dressRuffle, 0, -0.01, 0, false);
      sockCuff.rotation.x = Math.PI / 2;
      kneePivot.add(sockCuff);

      const sneakerGroup = new THREE.Group();
      sneakerGroup.position.set(0, -0.24, -0.04);
      const upper = this._mesh(this.shared.sphereMed, this.pal.sneakerPink);
      upper.scale.set(0.16, 0.12, 0.22);
      sneakerGroup.add(upper);

      const sole = this._mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.07, 14), this.pal.white, 0, -0.075, 0);
      sole.scale.set(1.0, 1.0, 1.32);
      sneakerGroup.add(sole);

      const toeCap = this._mesh(this.shared.sphereLow, this.pal.white, 0, -0.02, -0.15, false);
      toeCap.scale.set(0.125, 0.085, 0.11);
      sneakerGroup.add(toeCap);

      kneePivot.add(sneakerGroup);
      return { hipPivot, kneePivot };
    };

    const leftLegObj = makeLeg(-1);
    const rightLegObj = makeLeg(1);
    rig.add(leftLegObj.hipPivot, rightLegObj.hipPivot);

    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.84;
    rig.add(torsoGroup);

    torsoGroup.add(this._mesh(new THREE.CylinderGeometry(0.31, 0.39, 0.44, 20), this.pal.hoodiePink, 0, 0.12, 0));

    const collar = this._mesh(new THREE.TorusGeometry(0.33, 0.075, 10, 22), this.pal.cream, 0, 0.34, 0, false);
    collar.rotation.x = Math.PI / 2;
    torsoGroup.add(collar);

    const frontBow = this.createRibbonMesh(0.28, this.pal.red);
    frontBow.position.set(0, 0.29, -0.34);
    frontBow.rotation.y = Math.PI;
    torsoGroup.add(frontBow);

    torsoGroup.add(
      this._mesh(new THREE.CylinderGeometry(0.36, 0.56, 0.34, 22), this.pal.dressPink, 0, -0.15, 0),
      this._mesh(new THREE.CylinderGeometry(0.42, 0.61, 0.16, 22), this.pal.dressRuffle, 0, -0.32, 0)
    );

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const puff = this._mesh(this.shared.sphereLow, this.pal.dressRuffle, Math.cos(a) * 0.54, -0.36, Math.sin(a) * 0.54, false);
      puff.scale.set(0.135, 0.095, 0.135);
      torsoGroup.add(puff);
    }

    const waistBand = this._mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 22), this.pal.red, 0, -0.02, 0, false);
    waistBand.rotation.x = Math.PI / 2;
    torsoGroup.add(waistBand);

    // Glossy Cherry-Red Mini Strawberry Backpack + Coquette Ribbon Bow on her back!
    const backpackGroup = new THREE.Group();
    backpackGroup.position.set(0, 0.08, 0.37);
    torsoGroup.add(backpackGroup);

    const packBody = this._mesh(this.shared.sphereMed, this.pal.red);
    packBody.scale.set(0.27, 0.31, 0.18);
    backpackGroup.add(packBody);

    const pocket = this._mesh(this.shared.sphereLow, this.pal.pearl, 0, -0.08, 0.12, false);
    pocket.scale.set(0.19, 0.13, 0.09);
    backpackGroup.add(pocket);

    for (let s = 0; s < 5; s++) {
      const sx = ((s % 3) - 1) * 0.11;
      const sy = s < 3 ? 0.09 : 0.01;
      const seed = this._mesh(this.shared.sphereLow, this.pal.fairy, sx, sy, 0.165, false);
      seed.scale.setScalar(0.026);
      backpackGroup.add(seed);
    }

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const leaf = this._mesh(this.shared.sphereLow, this.pal.matcha, Math.cos(a) * 0.1, 0.28, Math.sin(a) * 0.08, false);
      leaf.scale.set(0.12, 0.045, 0.07);
      leaf.rotation.y = -a;
      backpackGroup.add(leaf);
    }

    const backBow = this.createRibbonMesh(0.46, this.pal.pinkGloss);
    backBow.position.set(0, -0.22, 0.12);
    backpackGroup.add(backBow);

    // Puffy Sleeves & Rounded Arms
    const makeArm = (side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.4, 0.24, 0);
      const puffSleeve = this._mesh(this.shared.sphereMed, this.pal.hoodiePink);
      puffSleeve.scale.set(0.17, 0.18, 0.17);
      armPivot.add(puffSleeve);

      const sleeveCuff = this._mesh(new THREE.TorusGeometry(0.115, 0.035, 8, 14), this.pal.white, side * 0.04, -0.14, 0, false);
      sleeveCuff.rotation.x = Math.PI / 2;
      armPivot.add(sleeveCuff);

      const forearm = this._mesh(new THREE.CapsuleGeometry(0.09, 0.16, 8, 12), this.pal.hoodiePink, side * 0.05, -0.22, 0);
      forearm.rotation.z = side * 0.18;
      armPivot.add(forearm);

      const hand = this._mesh(this.shared.sphereLow, this.pal.skinCream, side * 0.08, -0.35, 0);
      hand.scale.setScalar(0.095);
      armPivot.add(hand);

      return armPivot;
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    torsoGroup.add(leftArm, rightArm);

    // Chibi Head in Soft Pastel Pink Bunny-Ear Hoodie
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.78, 0);
    torsoGroup.add(headGroup);

    const face = this._mesh(this.shared.sphereHi, this.pal.skinCream, 0, -0.02, -0.05);
    face.scale.set(0.51, 0.48, 0.49);
    headGroup.add(face);

    const bangCenter = this._mesh(this.shared.sphereMed, this.pal.hairStrawberry, 0, 0.24, -0.34, false);
    bangCenter.scale.set(0.46, 0.22, 0.24);
    headGroup.add(bangCenter);

    for (const side of [-1, 1]) {
      const sideLock = this._mesh(this.shared.sphereLow, this.pal.hairStrawberry, side * 0.41, -0.02, -0.26, false);
      sideLock.scale.set(0.14, 0.24, 0.14);
      headGroup.add(sideLock);
    }

    const hoodShell = this._mesh(this.shared.sphereHi, this.pal.hoodiePink, 0, 0.03, 0.08);
    hoodShell.scale.set(0.61, 0.58, 0.59);
    headGroup.add(hoodShell);

    const hoodRim = this._mesh(new THREE.TorusGeometry(0.48, 0.072, 12, 28), this.pal.cream, 0, -0.01, -0.26, false);
    hoodRim.scale.set(1.02, 0.96, 0.85);
    headGroup.add(hoodRim);

    const hoodHeart = this._mesh(this.shared.heartGeo, this.pal.pearl, 0, 0.06, 0.66, false);
    hoodHeart.scale.setScalar(0.18);
    headGroup.add(hoodHeart);

    const eyeGeo = new THREE.SphereGeometry(0.068, 12, 12);
    const shineGeo = new THREE.SphereGeometry(0.022, 8, 8);
    for (const side of [-1, 1]) {
      const eye = this._mesh(eyeGeo, this.pal.dark, side * 0.19, -0.02, -0.5, false);
      eye.scale.set(0.95, 1.15, 0.65);
      headGroup.add(eye);

      headGroup.add(this._mesh(shineGeo, this.pal.white, side * 0.19 - 0.022, 0.015, -0.545, false));

      const blush = this._mesh(this.shared.sphereLow, this.pal.cheek, side * 0.31, -0.12, -0.45, false);
      blush.scale.set(0.115, 0.065, 0.04);
      headGroup.add(blush);
    }

    const smile = this._mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 12, Math.PI), this.pal.dark, 0, -0.12, -0.515, false);
    smile.rotation.z = Math.PI;
    headGroup.add(smile);

    // Tall Soft Bunny Ears with Cream Inner Stripes & Glossy Cherry Bow
    const earsGroup = new THREE.Group();
    earsGroup.position.set(0, 0.54, 0.06);
    headGroup.add(earsGroup);

    const makeBunnyEar = (side) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.25, 0, 0);
      earPivot.rotation.z = side * -0.18;

      const outer = this._mesh(new THREE.CapsuleGeometry(0.135, 0.52, 10, 16), this.pal.hoodiePink, 0, 0.34, 0);
      outer.scale.set(1.0, 1.0, 0.72);
      earPivot.add(outer);

      const innerFront = this._mesh(new THREE.CapsuleGeometry(0.078, 0.36, 8, 12), this.pal.earInnerCream, 0, 0.32, -0.072, false);
      innerFront.scale.set(1.0, 1.0, 0.45);
      earPivot.add(innerFront);

      const innerBack = this._mesh(new THREE.CapsuleGeometry(0.065, 0.3, 8, 12), this.pal.earInnerCream, 0, 0.31, 0.078, false);
      innerBack.scale.set(1.0, 1.0, 0.35);
      earPivot.add(innerBack);

      return earPivot;
    };

    const leftEar = makeBunnyEar(-1);
    const rightEar = makeBunnyEar(1);
    earsGroup.add(leftEar, rightEar);

    const earBow = this.createRibbonMesh(0.3, this.pal.red);
    earBow.position.set(0.34, 0.14, 0.08);
    earBow.rotation.z = -0.22;
    earsGroup.add(earBow);

    return {
      root,
      rig,
      shadow,
      torsoGroup,
      headGroup,
      earsGroup,
      leftEar,
      rightEar,
      leftArm,
      rightArm,
      leftLeg: leftLegObj.hipPivot,
      rightLeg: rightLegObj.hipPivot,
      leftKnee: leftLegObj.kneePivot,
      rightKnee: rightLegObj.kneePivot,
      backpackGroup,
      backBow,
    };
  }

  /**
   * Authentic Liliebe World Hangout 3D Floating Island Intro Diorama!
   * Faithfully captures hangout.html's signature elements:
   * - Matcha top + glossy Taro-Lilac frosting collar with drips, 80 sprinkles & 44 pearls/red beads
   * - Faceted vertex-colored Amethyst Gem underside + swaying Y2K Chrome/Pearl/Star chains
   * - Glitter Rainbow Waterfall + crystal pond
   * - Liliebe Hangout House (mint roof, white icing + sprinkles, lilac tower + heart flag, glowing windows)
   * - Sweet Carousel (pink-white stripes, lilac rim, pearl scallops, spinning riders, cherry heart top)
   * - Heart Friend Gate (chrome frame + animated swirling shader)
   * - Glossy Heart Hot-Air Balloon with basket & peeking kitty
   * - Glowing Pastel Rainbow Arch + Rim Crystal Clusters + 3 Orbiting Y2K Chrome/Neon Halo Rings
   */
  createIntroFloatingIsland() {
    const rng = makeRng(20251217);
    const island = new THREE.Group();
    const R = 6.0;
    const WF_A = 0.25;

    // 1. Matcha grass top
    const top = this._mesh(new THREE.CylinderGeometry(R, R - 0.35, 0.6, 56), this.pal.matcha, 0, 0, 0, false);
    island.add(top);

    // 2. Continuous Glossy Taro-Lilac Frosting Collar (exact scalloped drip math from hangout.html, optimized for 60fps iPad!)
    {
      const SEG = 220;
      const drips = [];
      const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
      for (let i = 0; i < 28; i++) {
        const a = ((i + (rng() - 0.5) * 0.3) / 28) * Math.PI * 2;
        if (Math.abs(wrap(a - WF_A)) < 0.2) continue;
        const w = 0.22 + rng() * 0.08;
        const l = w + 0.1 + rng() * 0.48 + (rng() < 0.3 ? 0.22 : 0);
        drips.push({ a, l, w: w / R, wr: w });
      }
      const smax = (x, y, k) => Math.log(Math.exp(x / k) + Math.exp(y / k)) * k;
      const sstep = (e0, e1, x) => {
        const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      };
      const lenAt = (a) => {
        const L0 = 0.42 + 0.02 * Math.sin(3 * a + 0.4) + 0.012 * Math.sin(7 * a + 1.3);
        let L = L0;
        let tip = 0;
        for (const d of drips) {
          const da = Math.abs(wrap(a - d.a)) / d.w;
          if (da < 1) {
            const c = Math.sqrt(1 - da * da);
            const v = d.l - d.wr + d.wr * c;
            L = smax(L, 0.36 + v, 0.05);
            tip = Math.max(tip, c);
          }
        }
        return [L, tip];
      };

      const N = 16;
      const pos = [];
      const idx = [];
      for (let j = 0; j < SEG; j++) {
        const a = (j / SEG) * Math.PI * 2;
        const [L, tip] = lenAt(a);
        const yb = 0.31 - L;
        const bulge = tip * 0.13;
        const wd = Math.abs(wrap(a - WF_A));
        const notch = 1 - sstep(0.07, 0.15, wd);

        const prof = new THREE.CatmullRomCurve3(
          [
            new THREE.Vector3(-0.42, 0.302, 0),
            new THREE.Vector3(-0.22, 0.4, 0),
            new THREE.Vector3(0.02, 0.445, 0),
            new THREE.Vector3(0.2, 0.37, 0),
            new THREE.Vector3(0.245, 0.14, 0),
            new THREE.Vector3(0.22 + bulge, yb + 0.18 + bulge * 0.6, 0),
            new THREE.Vector3(0.11 + bulge * 0.5, yb, 0),
            new THREE.Vector3(-0.02, yb + 0.15, 0),
            new THREE.Vector3(-0.06, 0.05, 0),
            new THREE.Vector3(-0.3, 0.27, 0),
          ],
          true,
          'centripetal'
        ).getSpacedPoints(N);

        if (notch > 0) {
          prof.forEach((q) => {
            if (q.y > 0.31) q.y = 0.31 + (q.y - 0.31) * (1 - 0.88 * notch);
          });
        }
        for (let k = 0; k < N; k++) {
          const q = prof[k];
          pos.push(Math.cos(a) * (R + q.x), q.y, Math.sin(a) * (R + q.x));
        }
      }
      for (let j = 0; j < SEG; j++) {
        const j2 = (j + 1) % SEG;
        for (let k = 0; k < N; k++) {
          const k2 = (k + 1) % N;
          const A = j * N + k;
          const B = j2 * N + k;
          const Cc = j2 * N + k2;
          const D = j * N + k2;
          idx.push(A, B, D, B, Cc, D);
        }
      }
      const collarGeo = new THREE.BufferGeometry();
      collarGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      collarGeo.setIndex(idx);
      collarGeo.computeVertexNormals();
      island.add(this._mesh(collarGeo, this.pal.icing, 0, 0, 0, true));

      // Glossy sprinkles & pearls + cherry beads resting on the taro frosting!
      const surfY = (off) =>
        off < 0.02 ? 0.4 + 0.045 * (1 - Math.abs(off + 0.2) / 0.22) : 0.445 - (off - 0.02) * 0.4;
      for (let i = 0; i < 72; i++) {
        const a = rng() * Math.PI * 2;
        if (Math.abs(wrap(a - WF_A)) < 0.18) continue;
        const off = -0.28 + rng() * 0.42;
        const sp = this._mesh(
          this.shared.sprinkleGeo,
          this.pal.sprinkles[i % this.pal.sprinkles.length],
          Math.cos(a) * (R + off),
          surfY(off) + 0.025,
          Math.sin(a) * (R + off),
          false
        );
        sp.rotation.set(Math.PI / 2, 0, rng() * Math.PI * 2);
        island.add(sp);
      }
      for (let i = 0; i < 42; i++) {
        const a = ((i + 0.5) / 42) * Math.PI * 2;
        if (Math.abs(wrap(a - WF_A)) < 0.18) continue;
        const off = i % 2 ? -0.08 : 0.06;
        const bead = this._mesh(
          this.shared.sphereLow,
          i % 4 === 3 ? this.pal.red : this.pal.pearl,
          Math.cos(a) * (R + off),
          surfY(off) + 0.055,
          Math.sin(a) * (R + off),
          false
        );
        bead.scale.setScalar(0.072);
        island.add(bead);
      }
    }

    // 3. Faceted Vertex-Colored Amethyst Gem Underside (signature hangout.html crystal!)
    const gem = (() => {
      const RS = 16;
      const rings = [
        [0.0, R + 0.02],
        [-0.6, R - 0.05],
        [-1.4, R - 0.65],
        [-2.2, R - 1.35],
        [-3.0, R - 2.15],
        [-3.9, R - 3.05],
        [-4.8, R - 3.95],
        [-5.7, 1.4],
        [-6.5, 0.58],
      ];
      const TIP = -7.5;
      const pos = [];
      const col = [];
      const idx = [];
      const cA = C(0x8268b4);
      const cB = C(0x4a3374);
      const cc = new THREE.Color();
      const push = (x, y, z) => {
        pos.push(x, y, z);
        const t = Math.min(1, Math.max(0, -y / -TIP));
        cc.copy(cA).lerp(cB, Math.pow(t, 0.8));
        col.push(cc.r, cc.g, cc.b);
      };
      rings.forEach(([y, r], k) => {
        for (let j = 0; j < RS; j++) {
          const a = ((j + (k % 2) * 0.5) / RS) * Math.PI * 2 + (k > 1 ? (rng() - 0.5) * 0.15 : 0);
          const dr = k > 1 ? (rng() - 0.5) * 0.65 * (r / R + 0.25) : 0;
          const dy = k > 1 ? (rng() - 0.5) * 0.4 : 0;
          push(Math.cos(a) * (r + dr), y + dy, Math.sin(a) * (r + dr));
        }
      });
      const tip = pos.length / 3;
      push(0.12, TIP, -0.1);
      const cap = pos.length / 3;
      push(0, 0, 0);
      for (let k = 0; k < rings.length - 1; k++) {
        for (let j = 0; j < RS; j++) {
          const j2 = (j + 1) % RS;
          const a = k * RS + j;
          const b = k * RS + j2;
          const c = (k + 1) * RS + j;
          const d = (k + 1) * RS + j2;
          if (k % 2 === 0) idx.push(a, b, c, b, d, c);
          else idx.push(a, b, d, a, d, c);
        }
      }
      const L0 = (rings.length - 1) * RS;
      for (let j = 0; j < RS; j++) {
        idx.push(L0 + j, L0 + ((j + 1) % RS), tip);
        idx.push(cap, (j + 1) % RS, j);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = this._mesh(g, this.pal.amethyst, 0, 0, 0, false);
      island.add(m);
      return m;
    })();

    // 4. Swaying Y2K Chrome Chains with Pearls & Star Charms underneath
    const chains = [];
    [
      [3.3, -1.7, 2.7, 8],
      [-3.5, -1.7, 2.3, 10],
      [3.1, -1.8, -2.5, 8],
      [-2.1, -3.1, -2.7, 9],
      [1.7, -3.2, 2.4, 7],
    ].forEach(([x, y, z, n], i) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, z);
      island.add(pivot);
      const anchor = this._mesh(this.shared.sphereLow, this.pal.chrome, 0, 0, 0, false);
      anchor.scale.setScalar(0.09);
      pivot.add(anchor);

      for (let k = 0; k < n; k++) {
        const l = this._mesh(this.shared.linkGeo, this.pal.chrome, 0, -0.17 * k - 0.1, 0, false);
        l.rotation.y = k % 2 ? Math.PI / 2 : 0;
        pivot.add(l);
        if (k % 3 === 2) {
          const p = this._mesh(this.shared.sphereLow, this.pal.pearl, 0, -0.17 * k - 0.1, 0, false);
          p.scale.setScalar(0.085);
          pivot.add(p);
        }
      }
      const bigP = this._mesh(this.shared.sphereLow, this.pal.pearl, 0, -0.17 * n - 0.15, 0, false);
      bigP.scale.setScalar(0.2);
      pivot.add(bigP);

      const st = this._mesh(this.shared.starGeo, i % 2 ? this.pal.starCharm : this.pal.chrome, 0, -0.17 * n - 0.5, 0, false);
      st.scale.setScalar(0.14);
      pivot.add(st);
      chains.push({ g: pivot, ph: i * 1.7 });
    });

    // 5. Glitter Rainbow Waterfall & Crystal Pond
    const flowMat = new THREE.ShaderMaterial({
      uniforms: this.flowUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uGlow; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){
          float y = vUv.y;
          vec3 rb = mix(0.5 + 0.5 * cos(6.2832 * (y * 0.9 - uTime * 0.12 + vec3(0.0, 0.33, 0.67))), vec3(1.0), 0.42);
          vec3 c = mix(mix(uB, uA, smoothstep(0.0, 0.85, y)), rb, 0.62);
          float st = 0.5 + 0.5 * sin(vUv.x * 40.0 + sin(vUv.y * 9.0) * 2.0) * sin(y * 26.0 + uTime * 5.0);
          c += st * 0.18;
          vec2 cell = floor(vec2(vUv.x * 18.0, (y + uTime * 0.35) * 70.0));
          c += step(0.965, h(cell)) * 0.9 * uGlow;
          float a = (0.55 + st * 0.25) * smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x) * smoothstep(0.0, 0.25, y);
          gl_FragColor = vec4(c, a);
        }
      `,
    });
    const wfGeo = new THREE.PlaneGeometry(0.85, 7.6, 1, 36);
    {
      const p = wfGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = (3.8 - p.getY(i)) / 7.6;
        p.setX(i, p.getX(i) * (1 + t * 0.55));
        p.setZ(i, Math.sqrt(t) * 0.35 + t * t * 1.1);
      }
      wfGeo.translate(0, -3.8, 0);
    }
    const waterfall = new THREE.Mesh(wfGeo, flowMat);
    waterfall.position.set(Math.cos(WF_A) * (R + 0.28), 0.34, Math.sin(WF_A) * (R + 0.28));
    waterfall.rotation.y = -WF_A + Math.PI / 2;
    island.add(waterfall);

    const pondPos = new THREE.Vector3(Math.cos(WF_A) * 3.85, 0.31, Math.sin(WF_A) * 3.85);
    const pond = this._mesh(new THREE.CircleGeometry(0.92, 32), this.pal.pond, pondPos.x, 0.315, pondPos.z, false);
    pond.rotation.x = -Math.PI / 2;
    pond.scale.set(1.2, 0.88, 1);
    pond.rotation.z = WF_A;
    island.add(pond);

    const stream = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.85, 1, 8), flowMat);
    stream.rotation.x = -Math.PI / 2;
    stream.rotation.z = -WF_A - Math.PI / 2;
    stream.position.set(Math.cos(WF_A) * 5.4, 0.335, Math.sin(WF_A) * 5.4);
    island.add(stream);

    // 6. Signature Liliebe Hangout House + Lilac Tower (back-center, leaving front path open for waving bunny!)
    const house = this.createLiliebeHangoutHouse('♡ cardio ♡');
    house.position.set(-0.45, 0.3, -2.0);
    house.scale.setScalar(0.86);
    island.add(house);

    // 7. Signature Sweet Carousel on front-right
    const carousel = this.createSweetCarousel(0.76);
    carousel.position.set(2.9, 0.3, 1.95);
    island.add(carousel);

    // 8. Signature Heart Friend Gate on front-left
    const heartGate = this.createHeartFriendGate();
    heartGate.position.set(-3.25, 0.3, 1.65);
    heartGate.rotation.y = 0.65;
    heartGate.scale.setScalar(0.85);
    island.add(heartGate);

    // 9. Glossy Cherry-Pink Heart Balloon with Kitty in Basket on right rim
    const balloonRig = this.createLiliebeHeartBalloon();
    balloonRig.position.set(4.1, 0.3, -1.75);
    island.add(balloonRig);

    // 10. Glowing Pastel Rainbow Arch + Soft Cloud Bases
    const rainbow = new THREE.Group();
    rainbow.rotation.y = 0.2;
    this.pal.rainbow.forEach((m, i) => {
      rainbow.add(this._mesh(new THREE.TorusGeometry(6.7 - i * 0.26, 0.145, 10, 96, Math.PI), m, 0, 0.15, -2.8, false));
    });
    [-1, 1].forEach((k) => {
      const c = this.createFluffyCloud(0.65);
      c.position.set(k * 6.0, 0.3, -2.8);
      rainbow.add(c);
    });
    island.add(rainbow);

    // 11. Glowing Amethyst/Pink Crystal Clusters Around the Rim
    [2.35, 3.85, 4.75, 5.55].forEach((a) => {
      const g = new THREE.Group();
      g.position.set(Math.cos(a) * 5.05, 0.3, Math.sin(a) * 5.05);
      [
        [0, 0, 0.58, 0],
        [0.26, 0.1, 0.38, 0.35],
        [-0.24, -0.14, 0.42, -0.3],
      ].forEach(([x, z, h, tilt], k) => {
        const c = this._mesh(new THREE.OctahedronGeometry(0.21, 0), k % 2 ? this.pal.crystal2 : this.pal.crystal, x, h * 0.85, z, false);
        c.scale.set(0.8, h * 4.0, 0.8);
        c.rotation.z = tilt;
        g.add(c);
      });
      island.add(g);
    });

    // 12. Grass Tufts, Tiny Pastel Flowers & Stepping Stones leading to center waving spot
    const tuftGeo = new THREE.ConeGeometry(0.068, 0.28, 5);
    const flowerMats = [this.pal.blush, this.pal.pearl, this.pal.red, this.pal.blossom3];
    for (let i = 0; i < 85; i++) {
      const a = rng() * Math.PI * 2;
      const r = 1.4 + Math.sqrt(rng()) * 4.1;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.hypot(x + 0.45, z + 2.0) < 2.2 || Math.hypot(x - 2.9, z - 1.95) < 1.45 || Math.hypot(x + 3.25, z - 1.65) < 1.2 || Math.hypot(x, z - 1.2) < 1.4) continue;
      const t = this._mesh(tuftGeo, i % 2 ? this.pal.matcha2 : this.pal.matcha, x, 0.42, z, false);
      t.rotation.set((rng() - 0.5) * 0.35, 0, (rng() - 0.5) * 0.35);
      island.add(t);
      if (i % 4 === 0) {
        const fl = this._mesh(this.shared.sphereLow, flowerMats[(i / 4) % 4 | 0], x + 0.08, 0.56, z, false);
        fl.scale.setScalar(0.075);
        island.add(fl);
      }
    }

    // Cream stepping stones leading from house door to center bunny hero spot (0, 0.32, 1.35)
    for (let i = 0; i < 5; i++) {
      const st = this._mesh(
        new THREE.CylinderGeometry(0.36 + (i === 4 ? 0.45 : 0), 0.38 + (i === 4 ? 0.45 : 0), 0.06, 16),
        this.pal.cream,
        -0.25 + i * 0.08,
        0.32,
        -0.25 + i * 0.46,
        false
      );
      island.add(st);
    }

    // 13. 3 Orbiting Y2K Chrome Halo Rings + Neon Accents + Floating Hearts & Stars!
    const haloRings = [];
    [
      [8.3, 0.34, 0.12, 1],
      [9.3, -0.4, -0.24, -1],
      [10.3, 0.12, 0.4, 1],
    ].forEach(([r, tx, tz, dir], i) => {
      const holder = new THREE.Group();
      holder.rotation.set(tx, 0, tz);
      island.add(holder);
      const spin = new THREE.Group();
      holder.add(spin);
      const ring = this._mesh(new THREE.TorusGeometry(r, 0.065, 12, 120), this.pal.chrome, 0, 0, 0, false);
      ring.rotation.x = Math.PI / 2;
      spin.add(ring);

      const neonRing = this._mesh(new THREE.TorusGeometry(r, 0.025, 8, 120), i === 1 ? this.pal.neonCyan : this.pal.neonPink, 0, 0, 0, false);
      neonRing.rotation.x = Math.PI / 2;
      neonRing.scale.setScalar(1.012);
      spin.add(neonRing);

      const charms = [];
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + i;
        const g = k % 2 ? this.shared.heartGeo : this.shared.starGeo;
        const m = k % 3 === 0 ? this.pal.red : k % 3 === 1 ? this.pal.pearl : this.pal.blush;
        const c = this._mesh(g, m, Math.cos(a) * r, 0.32, Math.sin(a) * r, false);
        c.scale.setScalar(0.2);
        spin.add(c);
        charms.push(c);
      }
      haloRings.push({ spin, dir, charms });
    });

    // Under-island pink point light matching hangout.html
    const underGlow = new THREE.PointLight(0xff6fc0, 0.65, 18, 1.6);
    underGlow.position.set(0, -5, 0);
    island.add(underGlow);

    island.userData = {
      chains,
      haloRings,
      carouselSpinner: carousel.userData.spinner,
      carouselRiders: carousel.userData.riders,
      balloon: balloonRig.userData.balloon,
      tether: balloonRig.userData.tether,
      flagHeart: house.userData.flagHeart,
      chimneyHeart: house.userData.chimneyHeart,
      heartGateObj: heartGate.userData.heartGate,
      underGlow,
    };

    return island;
  }

  /**
   * Signature Liliebe Hangout House with mint roof, thick white glossy icing, lilac tower & heart flag
   */
  createLiliebeHangoutHouse(signText = '♡ hangout ♡') {
    const H = new THREE.Group();
    H.add(
      this._rbox(3.5, 0.25, 2.9, 0.1, this.pal.cream, 0, 0.12, 0),
      this._rbox(3.1, 0.18, 2.5, 0.06, this.pal.matcha2, 0, 0.33, 0),
      this._rbox(3.0, 1.75, 2.4, 0.14, this.pal.creamWarm, 0, 1.25, 0)
    );

    const tri = new THREE.Shape();
    tri.moveTo(-1.85, 0);
    tri.lineTo(0, 1.35);
    tri.lineTo(1.85, 0);
    tri.lineTo(-1.85, 0);
    const roofG = new THREE.ExtrudeGeometry(tri, {
      depth: 2.9,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 3,
    });
    roofG.translate(0, 0, -1.45);
    H.add(this._mesh(roofG, this.pal.mintRoof, 0, 2.1, 0));

    // Thick glossy white icing cap along roof ridge + drips!
    const ridge = this._mesh(new THREE.CapsuleGeometry(0.24, 2.85, 8, 14), this.pal.icingW, 0, 3.45, 0, false);
    ridge.rotation.x = Math.PI / 2;
    H.add(ridge);

    for (const sx of [-1, 1]) {
      const slopeIcing = this._rbox(1.1, 0.14, 2.98, 0.06, this.pal.icingW, sx * 0.56, 3.05, 0, false);
      slopeIcing.rotation.z = -sx * 0.63;
      H.add(slopeIcing);
      for (let z = -1.2; z <= 1.2; z += 0.6) {
        H.add(this._mesh(this.shared.dripShort, this.pal.icingW, sx * 1.15, 2.75, z, false));
      }
    }

    // Chimney + white icing + floating cherry heart
    H.add(
      this._rbox(0.42, 0.8, 0.42, 0.06, this.pal.cream, 0.95, 3.15, -0.4),
      this._rbox(0.5, 0.12, 0.5, 0.04, this.pal.mintRoof, 0.95, 3.58, -0.4)
    );
    const chimneyHeart = this._mesh(this.shared.heartGeo, this.pal.red, 0.95, 3.98, -0.4);
    chimneyHeart.scale.setScalar(0.22);
    H.add(chimneyHeart);

    // Arched wooden door + heart window + sign + cherry-red bow
    H.add(this._rbox(0.8, 1.05, 0.12, 0.05, this.pal.wood, 0, 0.92, 1.24));
    const arch = this._mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 20), this.pal.wood, 0, 1.44, 1.24);
    arch.rotation.x = Math.PI / 2;
    H.add(arch);
    const dh = this._mesh(this.shared.heartGeo, this.pal.win, 0, 1.3, 1.32, false);
    dh.scale.setScalar(0.13);
    H.add(dh);

    // Round frosted glowing windows + flower boxes
    for (const x of [-0.95, 0.95]) {
      const w = this._mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 20), this.pal.win, x, 1.45, 1.22, false);
      w.rotation.x = Math.PI / 2;
      const fr = this._mesh(new THREE.TorusGeometry(0.33, 0.06, 8, 24), this.pal.icingW, x, 1.45, 1.27, false);
      H.add(w, fr, this._rbox(0.75, 0.18, 0.22, 0.05, this.pal.matcha2, x, 1.0, 1.33, false));
      for (let k = 0; k < 4; k++) {
        const fl = this._mesh(this.shared.sphereLow, k % 2 ? this.pal.blossom3 : this.pal.blush, x - 0.24 + k * 0.16, 1.13, 1.35, false);
        fl.scale.setScalar(0.07);
        H.add(fl);
      }
    }

    // Sign over door
    const signT = makeCanvasTex(256, 64, (ctx, w, h) => {
      ctx.fillStyle = '#fff5f8';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#E61C4D';
      ctx.font = 'bold 30px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(signText, w / 2, h / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.6 }));
    sign.position.set(0, 1.98, 1.3);
    H.add(sign, this._rbox(1.3, 0.38, 0.06, 0.05, this.pal.blush, 0, 1.98, 1.25, false));

    const doorBow = this.createRibbonMesh(0.34, this.pal.red);
    doorBow.position.set(0, 2.24, 1.32);
    H.add(doorBow);

    // Fairy bulbs along eave
    for (let i = 0; i < 9; i++) {
      const x = -1.4 + i * 0.35;
      const y = 2.08 - Math.sin((Math.PI * i) / 8) * 0.08;
      const b = this._mesh(this.shared.sphereLow, this.pal.fairy, x, y, 1.42, false);
      b.scale.setScalar(0.055);
      H.add(b);
    }

    // Little Round Tower with Lilac Cone Roof + Cherry Heart Flag!
    const tw = new THREE.Group();
    tw.position.set(-1.9, 0, -0.5);
    tw.add(
      this._mesh(new THREE.CylinderGeometry(0.55, 0.62, 2.9, 22), this.pal.dressPink, 0, 1.6, 0),
      this._mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.16, 22), this.pal.cream, 0, 3.08, 0),
      this._mesh(new THREE.CylinderGeometry(0, 0.78, 1.35, 22), this.pal.lilacRoof, 0, 3.84, 0)
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const b = this._mesh(this.shared.sphereLow, i % 2 ? this.pal.pearl : this.pal.red, Math.cos(a) * 0.72, 3.18, Math.sin(a) * 0.72, false);
      b.scale.setScalar(0.075);
      tw.add(b);
    }
    const tWin = this._mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 18), this.pal.win, 0, 2.25, 0.58, false);
    tWin.rotation.x = Math.PI / 2;
    tw.add(tWin, this._mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20), this.pal.icingW, 0, 2.25, 0.62, false));
    tw.add(this._mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), this.pal.chrome, 0, 4.75, 0, false));
    const flagHeart = this._mesh(this.shared.heartGeo, this.pal.red, 0, 4.92, 0);
    flagHeart.scale.setScalar(0.18);
    tw.add(flagHeart);
    H.add(tw);

    H.userData = { flagHeart, chimneyHeart };
    return H;
  }

  /**
   * Authentic Liliebe Sweet Carousel (striped pink/white cone, lilac rim, pearl scallops, cherry heart finial)
   */
  createSweetCarousel(scale = 1) {
    const group = new THREE.Group();
    group.add(this._mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.18, 32), this.pal.cream, 0, 0.09, 0));

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const bead = this._mesh(this.shared.sphereLow, i % 2 ? this.pal.pearl : this.pal.blush, Math.cos(a) * 1.55, 0.2, Math.sin(a) * 1.55, false);
      bead.scale.setScalar(0.07);
      group.add(bead);
    }

    const spinner = new THREE.Group();
    spinner.position.y = 0.18;
    group.add(spinner);

    spinner.add(
      this._mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.1, 32), this.pal.blush, 0, 0.05, 0),
      this._mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.6, 16), this.pal.chrome, 0, 1.35, 0)
    );

    const stripeT = makeCanvasTex(256, 32, (ctx, w, h) => {
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : '#ff8fbf';
        ctx.fillRect((i * w) / 24, 0, w / 24 + 1, h);
      }
    });
    const canM = new THREE.MeshStandardMaterial({ map: stripeT, roughness: 0.5, side: THREE.DoubleSide });
    spinner.add(
      this._mesh(new THREE.ConeGeometry(1.75, 0.95, 24, 1, true), canM, 0, 3.0, 0),
      this._mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.18, 28), this.pal.lilacRoof, 0, 2.48, 0)
    );

    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sc = this._mesh(this.shared.sphereLow, i % 2 ? this.pal.pearl : this.pal.blush, Math.cos(a) * 1.72, 2.34, Math.sin(a) * 1.72, false);
      sc.scale.setScalar(0.17);
      spinner.add(sc);
      const b = this._mesh(this.shared.sphereLow, this.pal.fairy, Math.cos(a + 0.2) * 1.78, 2.5, Math.sin(a + 0.2) * 1.78, false);
      b.scale.setScalar(0.05);
      spinner.add(b);
    }

    const finialP = this._mesh(this.shared.sphereLow, this.pal.pearl, 0, 3.5, 0, false);
    finialP.scale.setScalar(0.14);
    spinner.add(finialP);
    const carTop = this._mesh(this.shared.heartGeo, this.pal.red, 0, 3.85, 0);
    carTop.scale.setScalar(0.3);
    spinner.add(carTop);

    const riders = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * 0.98;
      const z = Math.sin(a) * 0.98;
      spinner.add(this._mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 8), this.pal.chrome, x, 1.25, z, false));

      const r = new THREE.Group();
      r.position.set(x, 1.0, z);
      r.rotation.y = -a;
      if (i % 3 === 0) {
        const h = this._mesh(this.shared.heartGeo, i ? this.pal.pinkGloss : this.pal.red, 0, 0, 0, false);
        h.scale.setScalar(0.32);
        r.add(h);
      } else if (i % 3 === 1) {
        const st = this._mesh(this.shared.starGeo, this.pal.starCharm, 0, 0, 0, false);
        st.scale.setScalar(0.3);
        r.add(st);
      } else {
        const bn = this._mesh(this.shared.sphereLow, this.pal.cream, 0, 0, 0, false);
        bn.scale.setScalar(0.24);
        r.add(bn);
      }
      spinner.add(r);
      riders.push(r);
    }

    group.scale.setScalar(scale);
    group.userData = { spinner, riders };
    return group;
  }

  /**
   * Authentic Liliebe Heart Friend Gate (chrome heart frame + pink/lilac swirling portal shader!)
   */
  createHeartFriendGate() {
    const group = new THREE.Group();
    const gateM = new THREE.ShaderMaterial({
      uniforms: this.gateUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        uniform float uTime; uniform float uGlow; varying vec2 vUv;
        void main(){
          vec2 p = vUv - 0.5;
          float r = length(p);
          float a = atan(p.y, p.x);
          float sw = sin(a * 3.0 + r * 18.0 - uTime * 2.4);
          vec3 c1 = vec3(1.0, 0.55, 0.75), c2 = vec3(0.78, 0.66, 1.0), c3 = vec3(1.0, 0.96, 0.98);
          vec3 c = mix(c1, c2, 0.5 + 0.5 * sw);
          c = mix(c, c3, smoothstep(0.18, 0.0, r) * 0.9);
          c *= 0.88 + 0.3 * uGlow;
          gl_FragColor = vec4(c, 0.92);
        }
      `,
    });

    const hPts = heartShape.getPoints(36);
    const hIn = hPts.map((q) => q.clone().multiplyScalar(0.8));
    const frameS = new THREE.Shape(hPts);
    frameS.holes.push(new THREE.Path(hIn));
    const frameG = new THREE.ExtrudeGeometry(frameS, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    frameG.translate(0, 0, -0.09);

    const heartGate = new THREE.Group();
    heartGate.position.set(0, 1.62, 0);
    heartGate.scale.setScalar(1.05);
    heartGate.add(this._mesh(frameG, this.pal.chrome));

    const innerG = new THREE.ShapeGeometry(new THREE.Shape(hIn), 20);
    innerG.computeBoundingBox();
    const bb = innerG.boundingBox;
    const uv = innerG.attributes.uv;
    const pos = innerG.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    }
    heartGate.add(this._mesh(innerG, gateM, 0, 0, 0, false));
    group.add(heartGate);

    [-1, 1].forEach((k) => {
      group.add(this._mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.1, 14), this.pal.blush, k * 0.78, 0.55, 0));
      const p = this._mesh(this.shared.sphereLow, this.pal.pearl, k * 0.78, 1.16, 0, false);
      p.scale.setScalar(0.14);
      group.add(p);
    });
    group.add(
      this._rbox(1.9, 0.12, 0.8, 0.05, this.pal.cream, 0, 0.06, 0),
      this._rbox(1.4, 0.1, 0.55, 0.04, this.pal.blush, 0, 0.16, 0.05)
    );

    group.userData = { heartGate };
    return group;
  }

  /**
   * Glossy Heart Balloon with Kitty in Basket (from hangout.html)
   */
  createLiliebeHeartBalloon() {
    const root = new THREE.Group();
    root.add(
      this._mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.22, 14), this.pal.cream, 0, 0.11, 0),
      this._mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 10), this.pal.chrome, 0, 0.5, 0)
    );
    const pin = this._mesh(this.shared.sphereLow, this.pal.red, 0, 0.92, 0, false);
    pin.scale.setScalar(0.11);
    root.add(pin);

    const balloon = new THREE.Group();
    balloon.position.set(0, 3.4, 0);
    root.add(balloon);

    const heartMesh = this._mesh(this.shared.balloonHeartGeo, this.pal.pinkGloss, 0, 1.05, 0);
    heartMesh.scale.setScalar(1.45);
    balloon.add(heartMesh);

    const shine = this._mesh(this.shared.sphereLow, this.pal.white, -0.68, 1.65, 0.86, false);
    shine.scale.set(0.22, 0.13, 0.07);
    balloon.add(shine);

    balloon.add(
      this._rbox(0.72, 0.46, 0.72, 0.1, this.pal.wood, 0, -0.95, 0),
      this._rbox(0.82, 0.1, 0.82, 0.05, this.pal.blush, 0, -0.68, 0)
    );

    // Cute kitty peeking out of basket
    const kit = new THREE.Group();
    kit.position.set(0, -0.45, 0);
    const kh = this._mesh(this.shared.sphereLow, this.pal.cream, 0, 0, 0, false);
    kh.scale.setScalar(0.26);
    kit.add(kh);
    [-1, 1].forEach((k) => {
      const ear = this._mesh(new THREE.ConeGeometry(0.09, 0.18, 8), this.pal.cream, 0.02, 0.24, k * 0.14, false);
      ear.rotation.x = k * 0.35;
      kit.add(ear);
    });
    balloon.add(kit);

    const tether = this._mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.2, 6), this.pal.blush, 0, 1.7, 0, false);
    root.add(tether);

    root.userData = { balloon, tether };
    return root;
  }

  /**
   * 3-Lane Sky Track Segment in authentic Liliebe World style:
   * Matcha grass + glossy Taro-Lilac frosting edges with teardrop drips, sprinkles & pearls
   * + Faceted Amethyst Crystal underside keel!
   */
  createTrackSegment(index = 0) {
    const group = new THREE.Group();

    // Matcha grass deck
    const topMat = index % 2 === 0 ? this.pal.matcha : this.pal.lalandGrass;
    const topMesh = this._mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.38, SEGMENT_LENGTH), topMat, 0, -0.19, 0, false);
    group.add(topMesh);

    // Faceted Amethyst Crystal underside keel (matching hangout.html!)
    const keelGeo = new THREE.BoxGeometry(TRACK_WIDTH - 0.5, 0.9, SEGMENT_LENGTH);
    const keelMat = new THREE.MeshStandardMaterial({
      color: 0x7a62ac,
      roughness: 0.35,
      metalness: 0.12,
      flatShading: true,
      emissive: 0x4a3374,
      emissiveIntensity: 0.25,
    });
    group.add(this._mesh(keelGeo, keelMat, 0, -0.82, 0, false));

    const lowerKeel = this._mesh(
      new THREE.BoxGeometry(TRACK_WIDTH - 2.2, 0.65, SEGMENT_LENGTH),
      new THREE.MeshStandardMaterial({ color: 0x5c448c, roughness: 0.35, metalness: 0.15, flatShading: true }),
      0,
      -1.52,
      0,
      false
    );
    group.add(lowerKeel);

    // Subtle cream stepping-stone lane dividers
    const dashGeo = new THREE.BoxGeometry(0.11, 0.03, 1.85);
    const dividerXs = [(LANE_X[0] + LANE_X[1]) / 2, (LANE_X[1] + LANE_X[2]) / 2];
    for (const dx of dividerXs) {
      for (let z = -SEGMENT_LENGTH / 2 + 2; z < SEGMENT_LENGTH / 2; z += 4) {
        group.add(this._mesh(dashGeo, this.pal.cream, dx, 0.015, z, false));
      }
    }

    // Glossy Taro-Lilac Frosting Collar along both track borders + teardrop drips + sprinkles + pearls!
    const dripGeos = [this.shared.dripShort, this.shared.dripMed, this.shared.dripLong];
    for (const side of [-1, 1]) {
      const rimX = side * (TRACK_WIDTH / 2 + 0.04);
      const collar = this._mesh(
        new THREE.CylinderGeometry(0.28, 0.28, SEGMENT_LENGTH, 10),
        this.pal.icing,
        rimX,
        -0.08,
        0,
        false
      );
      collar.rotation.x = Math.PI / 2;
      group.add(collar);

      let k = 0;
      for (let z = -SEGMENT_LENGTH / 2 + 0.9; z < SEGMENT_LENGTH / 2; z += 1.6) {
        const drip = this._mesh(dripGeos[(k + index) % 3], this.pal.icing, rimX + side * 0.12, -0.14, z, false);
        group.add(drip);

        // Pearl / Cherry-red bead on the frosting edge
        const bead = this._mesh(
          this.shared.sphereLow,
          k % 3 === 0 ? this.pal.red : this.pal.pearl,
          rimX - side * 0.06,
          0.2,
          z,
          false
        );
        bead.scale.setScalar(0.085);
        group.add(bead);

        // Colorful glossy sprinkle
        const sp = this._mesh(
          this.shared.sprinkleGeo,
          this.pal.sprinkles[(k + index) % this.pal.sprinkles.length],
          rimX - side * 0.16,
          0.17,
          z + 0.75,
          false
        );
        sp.rotation.set(Math.PI / 2, 0, k * 0.9);
        group.add(sp);
        k += 1;
      }
    }

    // Fluffy cloud cushions tucked beneath the amethyst keel
    for (let i = 0; i < 2; i++) {
      const puff = this._mesh(this.shared.sphereLow, this.pal.cloud, (i === 0 ? -2.1 : 2.1), -2.05, i * 6 - 3, false);
      puff.scale.set(1.75, 0.75, 1.5);
      group.add(puff);
    }

    return group;
  }

  /**
   * Fluffy Multi-Puff Volumetric Cloud (exact PUFFS layout from hangout.html)
   */
  createFluffyCloud(scale = 1) {
    const group = new THREE.Group();
    const puffs = [
      [0, 0.32, 0, 1.2],
      [-1.1, 0.04, 0.14, 0.9],
      [1.15, 0.02, -0.05, 0.95],
      [-1.9, -0.25, 0.05, 0.6],
      [1.95, -0.28, 0.1, 0.64],
      [-0.4, -0.38, 0.5, 0.74],
      [0.5, -0.4, -0.45, 0.72],
    ];
    for (const [x, y, z, r] of puffs) {
      const m = this._mesh(this.shared.sphereLow, this.pal.cloud, x, y, z, false);
      m.scale.setScalar(r);
      m.receiveShadow = false;
      group.add(m);
    }
    group.scale.setScalar(scale);
    return group;
  }

  /**
   * Authentic Liliebe World Parallax Side Islands!
   * Cycles through: Hangout House, Sweet Carousel, XO Cam Photobooth (Laland), and Chonky Cat (Laland)!
   */
  createSideIsland(variant = 0) {
    const group = new THREE.Group();
    const type = variant % 4;

    if (type === 0 || type === 1) {
      // Hangout-style circular matcha + taro frosting + amethyst mini island
      const top = this._mesh(new THREE.CylinderGeometry(2.7, 2.4, 0.5, 20), this.pal.matcha, 0, -0.15, 0, false);
      const collar = this._mesh(new THREE.TorusGeometry(2.65, 0.18, 8, 28), this.pal.icing, 0, -0.02, 0, false);
      collar.rotation.x = Math.PI / 2;
      const gem = this._mesh(
        new THREE.ConeGeometry(2.3, 2.5, 9),
        new THREE.MeshStandardMaterial({ color: 0x7d65b0, flatShading: true, roughness: 0.32, metalness: 0.12 }),
        0,
        -1.65,
        0,
        false
      );
      gem.rotation.x = Math.PI;
      group.add(top, collar, gem);

      if (type === 0) {
        const house = this.createLiliebeHangoutHouse('♡ liliebe ♡');
        house.scale.setScalar(0.55);
        house.position.set(0.25, 0.1, 0);
        house.rotation.y = 0.35;
        group.add(house);
      } else {
        const car = this.createSweetCarousel(0.75);
        car.position.set(0, 0.1, 0);
        group.add(car);
        group.userData.spinner = car.userData.spinner;
      }
    } else if (type === 2) {
      // Authentic Laland XO Cam rounded-square island (burgundy photobooth + checkered mat + frog!)
      const top = makeClayBlob(5.8, 4.8, 0.55, 0.85, 0.16, this.pal.lalandGrass);
      top.rotation.x = -Math.PI / 2;
      top.position.y = -0.22;
      const skirt = makeClayBlob(5.4, 4.4, 0.75, 0.78, 0.16, this.pal.lalandGrassD);
      skirt.rotation.x = -Math.PI / 2;
      skirt.position.y = -0.75;
      group.add(top, skirt);

      const booth = this.createXoCamBooth(0.68);
      booth.position.set(0, 0.05, -0.3);
      group.add(booth);
    } else {
      // Authentic Laland Chonky Cat rounded-square island (big ginger sleeping cat on pink rug!)
      const top = makeClayBlob(5.8, 4.8, 0.55, 0.85, 0.16, this.pal.lalandGrass);
      top.rotation.x = -Math.PI / 2;
      top.position.y = -0.22;
      const skirt = makeClayBlob(5.4, 4.4, 0.75, 0.78, 0.16, this.pal.soil);
      skirt.rotation.x = -Math.PI / 2;
      skirt.position.y = -0.75;
      group.add(top, skirt);

      group.add(this._mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.07, 28), this.pal.dressPink, 0, 0.07, 0.2, false));
      const chonk = this._createChonkyCat();
      chonk.position.set(-0.2, 0.1, 0.2);
      chonk.scale.setScalar(2.0);
      group.add(chonk);
    }

    const cloud = this.createFluffyCloud(0.62);
    cloud.position.set(0, -1.6, 0.3);
    group.add(cloud);

    return group;
  }

  _createChonkyCat() {
    const g = new THREE.Group();
    const furTex = makeCanvasTex(256, 128, (ctx) => {
      ctx.fillStyle = '#f2b27a';
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#fff4e6';
      ctx.fillRect(0, 82, 256, 46);
      ctx.strokeStyle = '#df8f55';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(24 + i * 38, 6);
        ctx.quadraticCurveTo(30 + i * 38, 36, 22 + i * 38, 62);
        ctx.stroke();
      }
    });
    const furMat = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.82, metalness: 0, envMapIntensity: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0xdf8f55, roughness: 0.82, metalness: 0, envMapIntensity: 0.35 });

    const body = this._mesh(this.shared.sphereMed, furMat, 0, 0.28, 0, false);
    body.scale.set(0.5, 0.3, 0.4);
    const head = this._mesh(this.shared.sphereMed, furMat, 0.4, 0.4, 0.1, false);
    head.scale.set(0.3, 0.27, 0.29);
    g.add(body, head);

    [-1, 1].forEach((sx) => {
      const ear = this._mesh(new THREE.ConeGeometry(0.09, 0.16, 10), darkMat, 0.4 + sx * 0.14, 0.64, 0.14, false);
      ear.rotation.z = -sx * 0.3;
      g.add(ear);
    });

    const tail = this._mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 18, Math.PI * 1.1), darkMat, -0.25, 0.14, 0.22, false);
    tail.rotation.x = Math.PI / 2;
    g.add(tail);
    return g;
  }

  /**
   * Authentic Burgundy XO Cam Photobooth (from liliebeworld.my.id)
   */
  createXoCamBooth(scale = 1) {
    const B = new THREE.Group();
    B.add(
      this._rbox(2.2, 0.22, 1.85, 0.06, this.pal.boothD, 0, 0.11, 0),
      this._rbox(2.0, 2.35, 1.72, 0.18, this.pal.booth, 0, 1.35, 0),
      this._rbox(2.3, 0.32, 1.95, 0.1, this.pal.boothD, 0, 2.62, 0)
    );
    // Gold studs along marquee
    for (let i = 0; i < 5; i++) {
      const st = this._mesh(this.shared.sphereLow, this.pal.gold, -0.8 + i * 0.4, 2.82, 0.9, false);
      st.scale.setScalar(0.08);
      B.add(st);
    }
    // Opening + dark interior + red-striped curtain + glowing neon heart
    B.add(this._rbox(1.05, 1.65, 0.12, 0.08, this.pal.dark, -0.28, 1.05, 0.86, false));
    for (let i = 0; i < 3; i++) {
      B.add(this._mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.55, 10), i % 2 ? this.pal.booth : this.pal.red, -0.62 + i * 0.2, 1.06, 0.92, false));
    }
    const nh = this._mesh(this.shared.heartGeo, this.pal.neonPink, 0.62, 1.75, 0.92, false);
    nh.scale.setScalar(0.2);
    B.add(nh);

    B.scale.setScalar(scale);
    return B;
  }

  /**
   * Background Sky Centerpiece: Y2K Chrome Orbital Rings + Neon Accent Rings + Horizon Pastel Rainbow
   */
  createOrbitalBackdrop() {
    const group = new THREE.Group();

    const ring1Group = new THREE.Group();
    ring1Group.add(
      this._mesh(new THREE.TorusGeometry(22, 0.14, 12, 72), this.pal.chrome, 0, 0, 0, false),
      this._mesh(new THREE.TorusGeometry(22.25, 0.05, 8, 72), this.pal.neonPink, 0, 0, 0, false)
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const charm = this._mesh(
        i % 2 === 0 ? this.shared.sphereLow : this.shared.starGeo,
        i % 2 === 0 ? this.pal.pearl : this.pal.starCharm,
        Math.cos(a) * 22,
        Math.sin(a) * 22,
        0,
        false
      );
      charm.scale.setScalar(i % 2 === 0 ? 0.62 : 0.72);
      ring1Group.add(charm);
    }
    ring1Group.rotation.set(0.45, 0.18, 0.2);
    group.add(ring1Group);

    const ring2Group = new THREE.Group();
    ring2Group.add(
      this._mesh(new THREE.TorusGeometry(16.5, 0.1, 10, 64), this.pal.chrome, 0, 0, 0, false),
      this._mesh(new THREE.TorusGeometry(16.72, 0.04, 8, 64), this.pal.neonCyan, 0, 0, 0, false)
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const charm = this._mesh(
        i % 3 === 0 ? this.shared.heartGeo : this.shared.sphereLow,
        i % 3 === 0 ? this.pal.red : this.pal.pearl,
        Math.cos(a) * 16.5,
        Math.sin(a) * 16.5,
        0,
        false
      );
      charm.scale.setScalar(i % 3 === 0 ? 0.68 : 0.48);
      ring2Group.add(charm);
    }
    ring2Group.rotation.set(-0.55, -0.25, -0.35);
    group.add(ring2Group);

    const grandRainbow = new THREE.Group();
    this.pal.rainbow.forEach((m, idx) => {
      grandRainbow.add(this._mesh(new THREE.TorusGeometry(29 - idx * 0.92, 0.52, 8, 40, Math.PI), m, 0, 0, 0, false));
    });
    grandRainbow.position.set(0, -10, -10);
    group.add(grandRainbow);

    group.userData = { ring1: ring1Group, ring2: ring2Group };
    return group;
  }

  createRibbonMesh(scale = 1, matOverride = null) {
    const mat = matOverride || this.pal.red;
    const group = new THREE.Group();
    const loopGeo = new THREE.TorusGeometry(0.28, 0.1, 10, 18);

    const leftLoop = this._mesh(loopGeo, mat, -0.28, 0.04, 0, false);
    leftLoop.scale.set(1.2, 0.85, 0.6);
    leftLoop.rotation.z = 0.22;

    const rightLoop = leftLoop.clone();
    rightLoop.position.x = 0.28;
    rightLoop.rotation.z = -0.22;

    const knot = this._mesh(this.shared.sphereLow, mat, 0, 0, 0.02, false);
    knot.scale.set(0.16, 0.16, 0.14);

    const tailGeo = new RoundedBoxGeometry(0.15, 0.44, 0.06, 2, 0.025);
    const tailL = this._mesh(tailGeo, mat, -0.15, -0.27, 0, false);
    tailL.rotation.z = -0.28;
    const tailR = this._mesh(tailGeo, mat, 0.15, -0.27, 0, false);
    tailR.rotation.z = 0.28;

    group.add(leftLoop, rightLoop, knot, tailL, tailR);
    group.scale.setScalar(scale);
    return group;
  }

  createCollectible(type = 'strawberry') {
    const group = new THREE.Group();
    if (type === 'strawberry') {
      const berry = this._mesh(new THREE.ConeGeometry(0.36, 0.68, 14), this.pal.red, 0, 0.02, 0, false);
      berry.rotation.x = Math.PI;
      const topDome = this._mesh(this.shared.sphereLow, this.pal.red, 0, 0.32, 0, false);
      topDome.scale.set(0.36, 0.26, 0.36);
      group.add(berry, topDome);

      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = this._mesh(this.shared.sphereLow, this.pal.matcha, Math.cos(a) * 0.18, 0.52, Math.sin(a) * 0.18, false);
        leaf.scale.set(0.18, 0.06, 0.09);
        leaf.rotation.y = -a;
        group.add(leaf);
      }
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        const seed = this._mesh(this.shared.sphereLow, this.pal.fairy, Math.cos(a) * 0.28, 0.06 + (s % 2) * 0.14, Math.sin(a) * 0.28, false);
        seed.scale.setScalar(0.038);
        group.add(seed);
      }
    } else if (type === 'ribbon') {
      group.add(this.createRibbonMesh(1.05, this.pal.pinkGloss));
    } else if (type === 'heart') {
      const h = this._mesh(this.shared.heartGeo, this.pal.red, 0, 0, 0, false);
      h.scale.setScalar(0.58);
      group.add(h);
    } else {
      const st = this._mesh(this.shared.starGeo, this.pal.starCharm, 0, 0, 0, false);
      st.scale.setScalar(0.5);
      group.add(st);
    }
    return group;
  }

  createJumpObstacle(variant = 'cloud', laneSpan = 1) {
    const group = new THREE.Group();
    const width = laneSpan * 2.15;

    if (variant === 'cloud') {
      const count = laneSpan + 1;
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * 1.45;
        const c = this.createFluffyCloud(0.58);
        c.position.set(x, 0.45, 0);
        group.add(c);
      }
    } else if (variant === 'cakeFence') {
      group.add(
        this._rbox(width, 0.62, 0.52, 0.12, this.pal.creamWarm, 0, 0.36, 0),
        this._rbox(width + 0.14, 0.26, 0.62, 0.1, this.pal.icing, 0, 0.72, 0)
      );
      const count = laneSpan * 2 + 1;
      for (let i = 0; i < count; i++) {
        const bx = (i - (count - 1) / 2) * (width / count);
        const top = this._mesh(this.shared.sphereLow, i % 2 ? this.pal.red : this.pal.pearl, bx, 0.94, 0, false);
        top.scale.set(0.14, 0.16, 0.14);
        group.add(top);
      }
    } else {
      const mound = this._mesh(this.shared.sphereMed, this.pal.matcha2, 0, 0.12, 0);
      mound.scale.set(width * 0.52, 0.78, 0.75);
      group.add(mound);
      for (let i = 0; i < laneSpan * 4; i++) {
        const fx = (i / (laneSpan * 4 - 1 || 1) - 0.5) * width * 0.8;
        const cry = this._mesh(
          new THREE.OctahedronGeometry(0.16, 0),
          i % 2 ? this.pal.crystal2 : this.pal.crystal,
          fx,
          0.66,
          (i % 2 ? 1 : -1) * 0.18,
          false
        );
        cry.scale.set(0.7, 1.7, 0.7);
        group.add(cry);
      }
    }
    return group;
  }

  createSquatObstacle(variant = 'rainbowGate', laneSpan = 3) {
    const group = new THREE.Group();
    const halfSpan = laneSpan === 3 ? 3.55 : laneSpan * 1.15;

    for (const side of [-1, 1]) {
      group.add(this._mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.7, 12), this.pal.pearl, side * halfSpan, 1.35, 0));
      const cap = this._mesh(this.shared.sphereLow, this.pal.cloud, side * halfSpan, 2.75, 0, false);
      cap.scale.set(0.42, 0.32, 0.42);
      group.add(cap);
    }

    if (variant === 'rainbowGate') {
      [this.pal.rainbow[0], this.pal.rainbow[2], this.pal.rainbow[3], this.pal.rainbow[5]].forEach((mat, idx) => {
        group.add(this._rbox(halfSpan * 2, 0.24, 0.44, 0.08, mat, 0, 1.55 + idx * 0.25, 0));
      });
    } else if (variant === 'ribbonGate') {
      group.add(
        this._rbox(halfSpan * 2, 0.85, 0.26, 0.08, this.pal.pinkGloss, 0, 1.9, 0),
        this._rbox(halfSpan * 2, 0.1, 0.3, 0.04, this.pal.icingW, 0, 2.34, 0, false),
        this._rbox(halfSpan * 2, 0.1, 0.3, 0.04, this.pal.icingW, 0, 1.46, 0, false)
      );
      const bigBow = this.createRibbonMesh(1.5, this.pal.red);
      bigBow.position.set(0, 1.9, 0.24);
      group.add(bigBow);
    } else {
      const beam = this._mesh(new THREE.CylinderGeometry(0.09, 0.09, halfSpan * 2, 12), this.pal.chrome, 0, 2.05, 0);
      beam.rotation.z = Math.PI / 2;
      group.add(beam);

      for (let i = 0; i < 3; i++) {
        const rx = LANE_X[i];
        group.add(
          this._mesh(new THREE.TorusGeometry(0.68, 0.08, 10, 24), this.pal.chrome, rx, 1.95, 0, false),
          this._mesh(new THREE.TorusGeometry(0.76, 0.025, 8, 24), i === 1 ? this.pal.neonCyan : this.pal.neonPink, rx, 1.95, 0, false)
        );
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          const pearl = this._mesh(this.shared.sphereLow, this.pal.pearl, rx + Math.cos(a) * 0.68, 1.95 + Math.sin(a) * 0.68, 0, false);
          pearl.scale.setScalar(0.12);
          group.add(pearl);
        }
      }
    }
    return group;
  }

  createDodgeObstacle(variant = 'cottage') {
    const group = new THREE.Group();
    if (variant === 'cottage') {
      const miniHouse = this.createLiliebeHangoutHouse('♡ hi! ♡');
      miniHouse.scale.setScalar(0.56);
      group.add(miniHouse);
    } else if (variant === 'photobooth') {
      group.add(this.createXoCamBooth(0.92));
    } else {
      const car = this.createSweetCarousel(0.62);
      group.add(car);
    }
    return group;
  }
}
