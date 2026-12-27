import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LANE_X, SEGMENT_LENGTH, TRACK_WIDTH } from './themes.js';

const C = (hex) => new THREE.Color(hex);

function makeRng(seed = 20260418) {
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
 * Liliebe World Signature Material Kit:
 * Soft matte clay contrasted with glossy clearcoat frosting, chrome, pearl,
 * cherry-red accents, glowing crystals, and faceted amethyst rock.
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
    matcha: matte(0x7ccf88, 0.85),
    matcha2: matte(0x62b873, 0.85),
    trackCoral: matte(0xffb5cc, 0.82),
    trackPeach: matte(0xffd0df, 0.82),
    blush: matte(0xff9cc2, 0.62),
    cream: matte(0xfff5f8, 0.72),
    creamWarm: matte(0xfff0e2, 0.8),
    white: matte(0xffffff, 0.62),
    wood: matte(0xe9b9a6, 0.76),
    bark: matte(0xb78a86, 0.82),
    mint: matte(0x92dcc6, 0.58),
    lilac: matte(0xc4a6ff, 0.56),
    butter: matte(0xffe48f, 0.62),
    peach: matte(0xfbc197, 0.72),
    skyBlue: matte(0xa6e1ff, 0.62),
    blossom: matte(0xffc4dc, 0.75),
    blossom3: matte(0xff9fc6, 0.75),
    gold: new THREE.MeshStandardMaterial({ color: 0xf4c455, roughness: 0.22, metalness: 0.68 }),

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
    lilacGloss: new THREE.MeshPhysicalMaterial({
      color: 0xcba6ff,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    }),
    mintGloss: new THREE.MeshPhysicalMaterial({
      color: 0x8fe3c8,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
    cupGlass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      clearcoat: 1,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
    dark: new THREE.MeshPhysicalMaterial({ color: 0x2a1420, roughness: 0.25, clearcoat: 0.8 }),
    icing: new THREE.MeshPhysicalMaterial({
      color: 0xffb3d1,
      roughness: 0.22,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
    }),
    icingTaro: new THREE.MeshPhysicalMaterial({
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

    // Bunny-hoodie character vinyl/clay materials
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

    this.flowUniforms = {
      uTime: { value: 0 },
      uA: { value: C(0x7fe8ff) },
      uB: { value: C(0xffb7d5) },
      uGlow: { value: 0.95 },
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
   * 3D Vinyl/Clay Bunny-Hoodie Cardio Runner Character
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

      hipPivot.add(this._mesh(new THREE.CapsuleGeometry(0.115, 0.15, 8, 12), this.pal.skinCream, 0, -0.1, 0));

      const kneePivot = new THREE.Group();
      kneePivot.position.y = -0.2;
      hipPivot.add(kneePivot);

      kneePivot.add(this._mesh(new THREE.CapsuleGeometry(0.11, 0.13, 8, 12), this.pal.cream, 0, -0.09, 0));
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

    // Glossy Cherry-Red Mini Strawberry Backpack + Pink Coquette Ribbon Bow on her back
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

    // Puffy Sleeves & Arms (with cute pastel sport wristbands!)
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

      const wristband = this._mesh(new THREE.TorusGeometry(0.095, 0.028, 8, 14), this.pal.mint, side * 0.07, -0.29, 0, false);
      wristband.rotation.x = Math.PI / 2;
      armPivot.add(wristband);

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

    // Tall Soft Bunny Ears + Cherry Ribbon Clip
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
   * ORIGINAL "XO CARDIO ISLAND" 3D Floating Island Intro Diorama!
   * Same Liliebe World 3D craft & animation feel (RoomEnvironment, soft shadows, glossy strawberry frosting,
   * faceted amethyst crystal underside, Y2K chrome chains & orbiting halo rings),
   * filled 100% with CARDIO & WELLNESS landmarks:
   *  - Pastel Pink Running Track Ring wrapping around the matcha meadow
   *  - Coquette Start/Finish Cardio Archway ("♡ CARDIO ♡") with fluttering pennants & red bow
   *  - Strawberry Smoothie & Hydration Juice Bar with giant bobbing smoothie cup on top
   *  - Pilates & Yoga Corner (lavender mat + bouncy pastel Pilates ball + pastel dumbbell rack)
   *  - Cute Pastel Treadmill with glowing heart-rate monitor
   *  - 1-2-3 Cardio Winner Podium with spinning golden Heart-Star Trophy
   *  - Pastel Lollipop Trees, Strawberry Bushes, Heart-Pulse Balloon, Rainbow Arch & Sparkling Spring!
   */
  createIntroFloatingIsland() {
    const rng = makeRng(20260418);
    const island = new THREE.Group();
    const R = 6.2;
    const WF_A = 0.32;

    // 1. Matcha meadow base
    island.add(this._mesh(new THREE.CylinderGeometry(R, R - 0.35, 0.6, 56), this.pal.matcha, 0, 0, 0, false));

    // 2. Curved Pastel Strawberry-Pink Running Track Loop on the Island Grass!
    const trackRing = this._mesh(new THREE.RingGeometry(2.55, 4.15, 56), this.pal.trackCoral, 0, 0.315, 0, false);
    trackRing.rotation.x = -Math.PI / 2;
    island.add(trackRing);

    // Crisp white athletic lane lines (inner, middle dashed, outer)
    const innerLine = this._mesh(new THREE.RingGeometry(2.57, 2.65, 56), this.pal.white, 0, 0.322, 0, false);
    innerLine.rotation.x = -Math.PI / 2;
    const outerLine = this._mesh(new THREE.RingGeometry(4.06, 4.14, 56), this.pal.white, 0, 0.322, 0, false);
    outerLine.rotation.x = -Math.PI / 2;
    island.add(innerLine, outerLine);

    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const dash = this._mesh(new THREE.BoxGeometry(0.08, 0.012, 0.42), this.pal.cream, Math.cos(a) * 3.35, 0.323, Math.sin(a) * 3.35, false);
      dash.rotation.y = -a;
      island.add(dash);
    }

    // 3. Glossy Strawberry-Milk Pink Frosting Collar with Sprinkles & Pearls (signature Liliebe craft!)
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
      island.add(this._mesh(collarGeo, this.pal.icingTaro, 0, 0, 0, true));

      const surfY = (off) =>
        off < 0.02 ? 0.4 + 0.045 * (1 - Math.abs(off + 0.2) / 0.22) : 0.445 - (off - 0.02) * 0.4;
      for (let i = 0; i < 68; i++) {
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
      for (let i = 0; i < 40; i++) {
        const a = ((i + 0.5) / 40) * Math.PI * 2;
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

    // 4. Faceted Rose-Amethyst Crystal Underside + Swaying Chrome/Pearl Chains
    (() => {
      const RS = 16;
      const rings = [
        [0.0, R + 0.02],
        [-0.6, R - 0.05],
        [-1.4, R - 0.65],
        [-2.2, R - 1.4],
        [-3.0, R - 2.2],
        [-3.9, R - 3.1],
        [-4.8, R - 4.0],
        [-5.7, 1.45],
        [-6.5, 0.6],
      ];
      const TIP = -7.6;
      const pos = [];
      const col = [];
      const idx = [];
      const cA = C(0x9b72c4);
      const cB = C(0x52347d);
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
      island.add(this._mesh(g, this.pal.amethyst, 0, 0, 0, false));
    })();

    const chains = [];
    [
      [3.4, -1.7, 2.7, 8],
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

    // 5. Sparkling Hydration Spring & Glitter Waterfall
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
    const wfGeo = new THREE.PlaneGeometry(0.82, 7.2, 1, 32);
    {
      const p = wfGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = (3.6 - p.getY(i)) / 7.2;
        p.setX(i, p.getX(i) * (1 + t * 0.55));
        p.setZ(i, Math.sqrt(t) * 0.35 + t * t * 1.1);
      }
      wfGeo.translate(0, -3.6, 0);
    }
    const waterfall = new THREE.Mesh(wfGeo, flowMat);
    waterfall.position.set(Math.cos(WF_A) * (R + 0.28), 0.34, Math.sin(WF_A) * (R + 0.28));
    waterfall.rotation.y = -WF_A + Math.PI / 2;
    island.add(waterfall);

    const stream = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.75, 1, 8), flowMat);
    stream.rotation.x = -Math.PI / 2;
    stream.rotation.z = -WF_A - Math.PI / 2;
    stream.position.set(Math.cos(WF_A) * 5.45, 0.335, Math.sin(WF_A) * 5.45);
    island.add(stream);

    // =========================================================================
    // ORIGINAL CARDIO & WELLNESS LANDMARKS ON THE ISLAND!
    // =========================================================================

    // LANDMARK A (Front-Center): Coquette "♡ START ♡" Cardio Archway spanning the pink track!
    const startArch = this.createCardioStartArch('♡ CARDIO ♡');
    startArch.position.set(0, 0.3, 2.35);
    island.add(startArch);

    // LANDMARK B (Back-Left): Strawberry Smoothie & Hydration Juice Bar (giant bobbing smoothie cup on roof!)
    const juiceBar = this.createSmoothieJuiceBar();
    juiceBar.position.set(-2.3, 0.3, -1.75);
    juiceBar.rotation.y = 0.45;
    island.add(juiceBar);

    // LANDMARK C (Back-Right): Cardio Winner Podium (1-2-3) with spinning golden Heart Trophy!
    const podium = this.createCardioPodium(1.0);
    podium.position.set(2.35, 0.3, -1.7);
    podium.rotation.y = -0.45;
    island.add(podium);

    // LANDMARK D (Left Inner Meadow): Pilates & Yoga Corner (lavender mat + bouncing Pilates ball + pastel dumbbell rack!)
    const yogaCorner = this.createPilatesCorner();
    yogaCorner.position.set(-1.35, 0.31, 0.2);
    yogaCorner.rotation.y = 0.35;
    island.add(yogaCorner);

    // LANDMARK E (Right Inner Meadow): Cute Pastel Mini Treadmill + Heart-Rate Monitor!
    const treadmill = this.createPastelTreadmill();
    treadmill.position.set(1.55, 0.31, 0.25);
    treadmill.rotation.y = -0.52;
    island.add(treadmill);

    // LANDMARK F (Outer Rim): Glossy Heart-Pulse Balloon floating above the meadow!
    const balloonRig = this.createCardioHeartBalloon();
    balloonRig.position.set(4.5, 0.3, -1.3);
    island.add(balloonRig);

    // LANDMARK G (Outer Left): Cute Mini Pastel Hurdle on the jogging track!
    const miniHurdle = this.createTrackHurdle(1.45);
    miniHurdle.position.set(-3.35, 0.31, 0.3);
    miniHurdle.rotation.y = 0.08;
    island.add(miniHurdle);

    // Pastel Lollipop Trees & Strawberry Bushes framing the back meadow
    [
      [-4.6, -0.8, this.pal.mint, 0.85],
      [4.45, 1.35, this.pal.blossom3, 0.78],
      [-0.25, -4.55, this.pal.lilac, 0.92],
      [-3.5, -3.5, this.pal.peach, 0.74],
    ].forEach(([tx, tz, mat, sc]) => {
      const t = this.createPastelTree(mat);
      t.position.set(tx, 0.3, tz);
      t.scale.setScalar(sc);
      island.add(t);
    });

    // Glowing Pastel Rainbow Arch behind the island
    const rainbow = new THREE.Group();
    rainbow.rotation.y = 0.14;
    this.pal.rainbow.forEach((m, i) => {
      rainbow.add(this._mesh(new THREE.TorusGeometry(6.9 - i * 0.26, 0.145, 10, 96, Math.PI), m, 0, 0.15, -3.0, false));
    });
    [-1, 1].forEach((k) => {
      const c = this.createFluffyCloud(0.65);
      c.position.set(k * 6.2, 0.3, -3.0);
      rainbow.add(c);
    });
    island.add(rainbow);

    // Glowing Pastel Crystal Clusters at outer rim
    [2.25, 3.85, 5.15].forEach((a) => {
      const g = new THREE.Group();
      g.position.set(Math.cos(a) * 5.2, 0.3, Math.sin(a) * 5.2);
      [
        [0, 0, 0.55, 0],
        [0.24, 0.1, 0.36, 0.35],
        [-0.22, -0.14, 0.4, -0.3],
      ].forEach(([x, z, h, tilt], k) => {
        const c = this._mesh(new THREE.OctahedronGeometry(0.2, 0), k % 2 ? this.pal.crystal2 : this.pal.crystal, x, h * 0.85, z, false);
        c.scale.set(0.8, h * 3.8, 0.8);
        c.rotation.z = tilt;
        g.add(c);
      });
      island.add(g);
    });

    // Grass tufts & tiny blossoms
    const tuftGeo = new THREE.ConeGeometry(0.065, 0.26, 5);
    const flowerMats = [this.pal.blush, this.pal.pearl, this.pal.red, this.pal.butter];
    for (let i = 0; i < 65; i++) {
      const a = rng() * Math.PI * 2;
      const r = 4.35 + rng() * 1.15;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.hypot(x - 4.5, z + 1.3) < 0.9) continue;
      const t = this._mesh(tuftGeo, i % 2 ? this.pal.matcha2 : this.pal.matcha, x, 0.42, z, false);
      t.rotation.set((rng() - 0.5) * 0.35, 0, (rng() - 0.5) * 0.35);
      island.add(t);
      if (i % 4 === 0) {
        const fl = this._mesh(this.shared.sphereLow, flowerMats[(i / 4) % 4 | 0], x + 0.08, 0.55, z, false);
        fl.scale.setScalar(0.072);
        island.add(fl);
      }
    }

    // 3 Orbiting Y2K Chrome Halo Rings + Neon Accents + Floating Hearts & Stars
    const haloRings = [];
    [
      [8.4, 0.34, 0.12, 1],
      [9.4, -0.4, -0.24, -1],
      [10.4, 0.12, 0.4, 1],
    ].forEach(([r, tx, tz, dir], i) => {
      const holder = new THREE.Group();
      holder.rotation.set(tx, 0, tz);
      island.add(holder);
      const spin = new THREE.Group();
      holder.add(spin);
      const ring = this._mesh(new THREE.TorusGeometry(r, 0.062, 12, 120), this.pal.chrome, 0, 0, 0, false);
      ring.rotation.x = Math.PI / 2;
      spin.add(ring);

      const neonRing = this._mesh(new THREE.TorusGeometry(r, 0.024, 8, 120), i === 1 ? this.pal.neonCyan : this.pal.neonPink, 0, 0, 0, false);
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

    const underGlow = new THREE.PointLight(0xff6fc0, 0.65, 18, 1.6);
    underGlow.position.set(0, -5, 0);
    island.add(underGlow);

    island.userData = {
      chains,
      haloRings,
      pilatesBall: yogaCorner.userData.pilatesBall,
      trophy: podium.userData.trophy,
      smoothieCup: juiceBar.userData.smoothieCup,
      heartScreen: treadmill.userData.heartScreen,
      balloon: balloonRig.userData.balloon,
      archBow: startArch.userData.bow,
      underGlow,
    };

    return island;
  }

  // =========================================================================
  // BESPOKE CARDIO & WELLNESS 3D LANDMARK BUILDERS (Liliebe Toy-Clay Style!)
  // =========================================================================

  /**
   * Coquette Cardio Start/Finish Archway ("♡ CARDIO ♡")
   */
  createCardioStartArch(label = '♡ CARDIO ♡') {
    const g = new THREE.Group();
    const span = 1.65;

    for (const side of [-1, 1]) {
      // Pedestal + candy-striped pastel pole + pearl finial
      g.add(
        this._mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.2, 16), this.pal.cream, side * span, 0.1, 0),
        this._mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.35, 14), this.pal.chrome, side * span, 1.25, 0)
      );
      const topOrb = this._mesh(this.shared.sphereLow, this.pal.pearl, side * span, 2.52, 0, false);
      topOrb.scale.setScalar(0.16);
      g.add(topOrb);

      // Cute pastel pennants hanging on sides
      const flag = this._rbox(0.22, 0.28, 0.05, 0.02, side < 0 ? this.pal.mint : this.pal.butter, side * (span - 0.3), 2.15, 0.06, false);
      flag.rotation.z = side * 0.12;
      g.add(flag);
    }

    // Archway Header Board with crisp Liliebe typography
    g.add(this._rbox(span * 2 + 0.35, 0.62, 0.22, 0.12, this.pal.pinkGloss, 0, 2.52, 0));

    const signT = makeCanvasTex(384, 96, (ctx, w, h) => {
      ctx.fillStyle = '#fff5f8';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#E61C4D';
      ctx.font = 'bold 46px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, w / 2, h / 2 + 3);
    });
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(span * 1.85, 0.44),
      new THREE.MeshStandardMaterial({ map: signT, roughness: 0.45 })
    );
    banner.position.set(0, 2.52, 0.12);
    g.add(banner);

    // Fairy bulbs along underside of archway
    for (let i = 0; i < 7; i++) {
      const bx = -1.2 + i * 0.4;
      const bulb = this._mesh(this.shared.sphereLow, this.pal.fairy, bx, 2.18, 0.09, false);
      bulb.scale.setScalar(0.055);
      g.add(bulb);
    }

    const bow = this.createRibbonMesh(0.52, this.pal.red);
    bow.position.set(0, 2.94, 0.1);
    g.add(bow);

    g.userData = { bow };
    return g;
  }

  /**
   * Strawberry Smoothie & Hydration Juice Bar with Giant Glossy Smoothie Cup on Roof!
   */
  createSmoothieJuiceBar(scale = 1) {
    const g = new THREE.Group();

    // Rounded clay counter base + cream tabletop
    g.add(
      this._rbox(2.35, 0.2, 1.55, 0.08, this.pal.cream, 0, 0.1, 0),
      this._rbox(2.1, 1.05, 1.35, 0.12, this.pal.creamWarm, 0, 0.68, 0),
      this._rbox(2.35, 0.14, 1.55, 0.06, this.pal.blush, 0, 1.24, 0)
    );

    // Striped pastel mint-and-cream awning on chrome posts
    [
      [-0.95, -0.58],
      [0.95, -0.58],
      [-0.95, 0.58],
      [0.95, 0.58],
    ].forEach(([px, pz]) => {
      g.add(this._mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.25, 10), this.pal.chrome, px, 1.88, pz));
    });

    const awnTex = makeCanvasTex(256, 64, (ctx, w, h) => {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 ? '#fff5f8' : '#92dcc6';
        ctx.fillRect((i * w) / 10, 0, w / 10 + 1, h);
      }
    });
    const awning = this._mesh(
      new THREE.BoxGeometry(2.5, 0.16, 1.75),
      new THREE.MeshStandardMaterial({ map: awnTex, roughness: 0.55 }),
      0,
      2.52,
      0.04
    );
    awning.rotation.x = 0.08;
    g.add(awning);

    // Scalloped front fringe balls
    for (let i = 0; i < 8; i++) {
      const sc = this._mesh(this.shared.sphereLow, i % 2 ? this.pal.cream : this.pal.mint, -1.05 + i * 0.3, 2.38, 0.92, false);
      sc.scale.set(0.16, 0.12, 0.1);
      g.add(sc);
    }

    // Mini pastel hydration bottles on counter
    [-0.65, -0.35, 0.62].forEach((bx, idx) => {
      const m = idx === 0 ? this.pal.mintGloss : idx === 1 ? this.pal.pinkGloss : this.pal.lilacGloss;
      g.add(
        this._mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.36, 12), m, bx, 1.48, 0.35, false),
        this._mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 10), this.pal.white, bx, 1.7, 0.35, false)
      );
    });

    // GIANT Glossy 3D Strawberry Smoothie Cup on Roof!
    const smoothieCup = this.createSmoothieCup(0.95);
    smoothieCup.position.set(0, 2.62, 0);
    g.add(smoothieCup);

    // Cute "♡ JUICE BAR ♡" plaque on front counter
    const signT = makeCanvasTex(256, 64, (ctx, w, h) => {
      ctx.fillStyle = '#fff5f8';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#E61C4D';
      ctx.font = 'bold 28px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♡ JUICE BAR ♡', w / 2, h / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.5 }));
    sign.position.set(0, 0.72, 0.7);
    g.add(sign);

    g.scale.setScalar(scale);
    g.userData = { smoothieCup };
    return g;
  }

  /**
   * Glossy 3D Strawberry Smoothie Cup (used on Juice Bar roof + as Lane Dodge obstacle!)
   */
  createSmoothieCup(scale = 1) {
    const g = new THREE.Group();

    // Inner pink smoothie body
    g.add(this._mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.92, 20), this.pal.pinkGloss, 0, 0.48, 0));

    // Clear glossy outer tumbler shell
    g.add(this._mesh(new THREE.CylinderGeometry(0.51, 0.38, 1.0, 20), this.pal.cupGlass, 0, 0.5, 0, false));

    // Whipped cream cloud swirl dome on top
    const dome = this._mesh(this.shared.sphereMed, this.pal.icingW, 0, 0.96, 0);
    dome.scale.set(0.48, 0.38, 0.48);
    g.add(dome);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const puff = this._mesh(this.shared.sphereLow, this.pal.icingW, Math.cos(a) * 0.32, 0.98, Math.sin(a) * 0.32, false);
      puff.scale.setScalar(0.18);
      g.add(puff);
    }

    // Glossy cherry-red strawberry perched on top!
    const berry = this._mesh(new THREE.ConeGeometry(0.17, 0.32, 12), this.pal.red, 0.14, 1.32, 0.08);
    berry.rotation.x = Math.PI;
    berry.rotation.z = -0.2;
    g.add(berry);

    // Striped pastel straw sticking out!
    const straw = this._mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 10), this.pal.mint, -0.14, 1.36, -0.05);
    straw.rotation.z = 0.24;
    g.add(straw);

    g.scale.setScalar(scale);
    return g;
  }

  /**
   * Pilates & Yoga Corner: Lavender Mat + Giant Bouncy Glossy Pilates Ball + Pastel Dumbbell Rack!
   */
  createPilatesCorner(scale = 1) {
    const g = new THREE.Group();

    // Soft pastel lavender yoga mat with rolled end!
    g.add(this._rbox(1.15, 0.06, 1.9, 0.03, this.pal.lilac, 0, 0.03, 0, false));
    const matRoll = this._mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.15, 14), this.pal.lilacGloss, 0, 0.11, -0.92);
    matRoll.rotation.z = Math.PI / 2;
    g.add(matRoll);

    // Giant Bouncy Glossy Pink Pilates Ball!
    const pilatesBall = new THREE.Group();
    pilatesBall.position.set(0, 0.56, 0.15);
    const ball = this._mesh(this.shared.sphereMed, this.pal.pinkGloss);
    ball.scale.setScalar(0.54);
    const band = this._mesh(new THREE.TorusGeometry(0.53, 0.03, 8, 28), this.pal.pearl, 0, 0, 0, false);
    band.rotation.x = Math.PI / 2;
    pilatesBall.add(ball, band);
    g.add(pilatesBall);

    // Chunky Pastel Dumbbells beside the mat
    const d1 = this.createPastelDumbbell(this.pal.mintGloss, 0.62);
    d1.position.set(-0.92, 0.17, 0.55);
    d1.rotation.y = 0.5;
    const d2 = this.createPastelDumbbell(this.pal.butter, 0.55);
    d2.position.set(-0.85, 0.16, 0.05);
    d2.rotation.y = -0.3;
    g.add(d1, d2);

    g.scale.setScalar(scale);
    g.userData = { pilatesBall };
    return g;
  }

  createPastelDumbbell(bellMat, scale = 1) {
    const g = new THREE.Group();
    const bar = this._mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.72, 12), this.pal.chrome, 0, 0, 0);
    bar.rotation.z = Math.PI / 2;
    g.add(bar);
    for (const side of [-1, 1]) {
      const w = this._mesh(this.shared.sphereMed, bellMat || this.pal.pinkGloss, side * 0.36, 0, 0);
      w.scale.set(0.18, 0.25, 0.25);
      g.add(w);
    }
    g.scale.setScalar(scale);
    return g;
  }

  /**
   * Cute Chunky Pastel Mini Treadmill with Glowing Heart-Rate Screen!
   */
  createPastelTreadmill(scale = 1) {
    const g = new THREE.Group();

    // Base deck + dark belt + pastel side rails
    g.add(
      this._rbox(1.05, 0.16, 1.75, 0.06, this.pal.cream, 0, 0.08, 0),
      this._rbox(0.76, 0.05, 1.52, 0.02, this.pal.dark, 0, 0.17, 0.04, false),
      this._rbox(0.12, 0.1, 1.65, 0.04, this.pal.blush, -0.48, 0.18, 0, false),
      this._rbox(0.12, 0.1, 1.65, 0.04, this.pal.blush, 0.48, 0.18, 0, false)
    );

    // Slanted chrome handrails
    for (const side of [-1, 1]) {
      const post = this._mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.35, 10), this.pal.chrome, side * 0.46, 0.78, -0.62);
      post.rotation.x = 0.2;
      g.add(post);
    }

    // Console with cute glowing heart-rate monitor!
    const consoleBox = this._rbox(1.05, 0.48, 0.24, 0.1, this.pal.pinkGloss, 0, 1.42, -0.5);
    consoleBox.rotation.x = -0.42;
    g.add(consoleBox);

    const screenTex = makeCanvasTex(192, 96, (ctx, w, h) => {
      ctx.fillStyle = '#3b1d30';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ff85b3';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(14, 52);
      ctx.lineTo(54, 52);
      ctx.lineTo(72, 22);
      ctx.lineTo(94, 76);
      ctx.lineTo(116, 36);
      ctx.lineTo(132, 52);
      ctx.lineTo(178, 52);
      ctx.stroke();
    });
    const heartScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.82, 0.34),
      new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xff6fa8, emissiveIntensity: 0.4, roughness: 0.25 })
    );
    heartScreen.position.set(0, 1.47, -0.37);
    heartScreen.rotation.x = -0.42;
    g.add(heartScreen);

    g.scale.setScalar(scale);
    g.userData = { heartScreen };
    return g;
  }

  /**
   * 1-2-3 Pastel Cardio Winner Podium with Spinning Golden Heart-Star Trophy!
   */
  createCardioPodium(scale = 1) {
    const g = new THREE.Group();

    // 3 pastel podium blocks (2nd mint left, 1st pink center, 3rd lilac right)
    g.add(
      this._rbox(0.85, 0.62, 0.8, 0.09, this.pal.mint, -0.82, 0.31, 0),
      this._rbox(0.95, 0.96, 0.88, 0.1, this.pal.blush, 0, 0.48, 0),
      this._rbox(0.85, 0.44, 0.8, 0.09, this.pal.lilac, 0.82, 0.22, 0)
    );

    // Cream trim caps
    g.add(
      this._rbox(0.9, 0.08, 0.84, 0.03, this.pal.cream, -0.82, 0.63, 0, false),
      this._rbox(1.0, 0.09, 0.92, 0.03, this.pal.cream, 0, 0.97, 0, false),
      this._rbox(0.9, 0.08, 0.84, 0.03, this.pal.cream, 0.82, 0.45, 0, false)
    );

    // Spinning Glossy Golden Heart-Star Cardio Trophy on #1 spot!
    const trophy = new THREE.Group();
    trophy.position.set(0, 1.02, 0);
    trophy.add(
      this._mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 16), this.pal.cream, 0, 0.07, 0),
      this._mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.32, 14), this.pal.gold, 0, 0.28, 0),
      this._mesh(new THREE.CylinderGeometry(0.32, 0.16, 0.42, 18), this.pal.gold, 0, 0.62, 0)
    );
    for (const side of [-1, 1]) {
      const handle = this._mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 16), this.pal.gold, side * 0.3, 0.64, 0, false);
      trophy.add(handle);
    }
    const heartGem = this._mesh(this.shared.heartGeo, this.pal.red, 0, 0.96, 0);
    heartGem.scale.setScalar(0.34);
    trophy.add(heartGem);
    g.add(trophy);

    g.scale.setScalar(scale);
    g.userData = { trophy };
    return g;
  }

  /**
   * Cute Rounded Pastel Stopwatch Monument (used as Dodge obstacle & Side Islet prop!)
   */
  createStopwatchMonument(scale = 1) {
    const g = new THREE.Group();
    g.add(this._mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.24, 20), this.pal.cream, 0, 0.12, 0));

    // Giant pastel body
    const body = this._mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.38, 28), this.pal.mintGloss, 0, 1.25, 0);
    body.rotation.x = Math.PI / 2;
    g.add(body);

    const rim = this._mesh(new THREE.TorusGeometry(0.88, 0.1, 10, 28), this.pal.chrome, 0, 1.25, 0);
    g.add(rim);

    // Top crown button & side pushers
    g.add(
      this._mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 12), this.pal.chrome, 0, 2.25, 0),
      this._mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14), this.pal.red, 0, 2.4, 0)
    );

    const dialTex = makeCanvasTex(256, 256, (ctx) => {
      ctx.fillStyle = '#fff5f8';
      ctx.beginPath();
      ctx.arc(128, 128, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff9cc2';
      ctx.lineWidth = 10;
      ctx.stroke();
      // Tick marks
      ctx.fillStyle = '#5a2a40';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92, i % 3 === 0 ? 7 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Clock hands
      ctx.strokeStyle = '#E61C4D';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 62);
      ctx.moveTo(128, 128);
      ctx.lineTo(176, 152);
      ctx.stroke();
    });
    const dial = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 28),
      new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.35 })
    );
    dial.position.set(0, 1.25, 0.21);
    g.add(dial);

    g.scale.setScalar(scale);
    return g;
  }

  /**
   * Candy-Striped Pastel Track Hurdle (used on Intro Island & as Jump Obstacle!)
   */
  createTrackHurdle(width = 2.15) {
    const g = new THREE.Group();
    const half = width / 2;

    for (const side of [-1, 1]) {
      g.add(
        this._rbox(0.24, 0.12, 0.62, 0.04, this.pal.cream, side * half, 0.06, 0),
        this._mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.85, 10), this.pal.chrome, side * half, 0.46, 0)
      );
      const cap = this._mesh(this.shared.sphereLow, this.pal.pearl, side * half, 0.92, 0, false);
      cap.scale.setScalar(0.1);
      g.add(cap);
    }

    const barTex = makeCanvasTex(256, 64, (ctx, w, h) => {
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? '#fff5f8' : '#ff6f9f';
        ctx.fillRect((i * w) / 12, 0, w / 12 + 1, h);
      }
    });
    g.add(
      this._mesh(
        new RoundedBoxGeometry(width + 0.16, 0.28, 0.16, 3, 0.06),
        new THREE.MeshStandardMaterial({ map: barTex, roughness: 0.4 }),
        0,
        0.74,
        0
      )
    );
    return g;
  }

  createPastelTree(canopyMat) {
    const g = new THREE.Group();
    g.add(this._mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.3, 10), this.pal.wood, 0, 0.65, 0));
    const c1 = this._mesh(this.shared.sphereMed, canopyMat || this.pal.mint, 0, 1.75, 0);
    c1.scale.set(0.95, 0.88, 0.95);
    const c2 = this._mesh(this.shared.sphereLow, this.pal.blossom, 0.48, 2.2, 0.12, false);
    c2.scale.setScalar(0.55);
    const c3 = this._mesh(this.shared.sphereLow, this.pal.cream, -0.45, 2.1, -0.15, false);
    c3.scale.setScalar(0.48);
    g.add(c1, c2, c3);
    return g;
  }

  createCardioHeartBalloon() {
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
    heartMesh.scale.setScalar(1.42);
    balloon.add(heartMesh);

    const shine = this._mesh(this.shared.sphereLow, this.pal.white, -0.68, 1.65, 0.86, false);
    shine.scale.set(0.22, 0.13, 0.07);
    balloon.add(shine);

    // Cute white sparkle badge on the heart balloon
    const starBadge = this._mesh(this.shared.starGeo, this.pal.pearl, 0, 1.02, 0.84, false);
    starBadge.scale.setScalar(0.32);
    balloon.add(starBadge);

    balloon.add(
      this._rbox(0.7, 0.44, 0.7, 0.1, this.pal.wood, 0, -0.95, 0),
      this._rbox(0.8, 0.1, 0.8, 0.05, this.pal.mint, 0, -0.68, 0)
    );

    const tether = this._mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.2, 6), this.pal.blush, 0, 1.7, 0, false);
    root.add(tether);

    root.userData = { balloon, tether };
    return root;
  }

  /**
   * 3-Lane Cardio Sky Track Segment (Liliebe World style: pastel athletic lanes + glossy frosting curbs + amethyst crystal keel!)
   */
  createTrackSegment(index = 0) {
    const group = new THREE.Group();

    // Pastel athletic surface (soft strawberry-peach running lanes framed by matcha grass shoulders!)
    const shoulderMat = index % 2 === 0 ? this.pal.matcha : this.pal.matcha2;
    group.add(this._mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.38, SEGMENT_LENGTH), shoulderMat, 0, -0.19, 0, false));

    const laneDeckMat = index % 2 === 0 ? this.pal.trackCoral : this.pal.trackPeach;
    group.add(this._mesh(new THREE.BoxGeometry(TRACK_WIDTH - 0.9, 0.04, SEGMENT_LENGTH), laneDeckMat, 0, 0.01, 0, false));

    // Faceted Amethyst Crystal underside keel
    group.add(
      this._mesh(
        new THREE.BoxGeometry(TRACK_WIDTH - 0.5, 0.9, SEGMENT_LENGTH),
        new THREE.MeshStandardMaterial({
          color: 0x7a62ac,
          roughness: 0.35,
          metalness: 0.12,
          flatShading: true,
          emissive: 0x4a3374,
          emissiveIntensity: 0.25,
        }),
        0,
        -0.82,
        0,
        false
      ),
      this._mesh(
        new THREE.BoxGeometry(TRACK_WIDTH - 2.2, 0.65, SEGMENT_LENGTH),
        new THREE.MeshStandardMaterial({ color: 0x5c448c, roughness: 0.35, metalness: 0.15, flatShading: true }),
        0,
        -1.52,
        0,
        false
      )
    );

    // Crisp cream athletic lane dividers
    const dashGeo = new THREE.BoxGeometry(0.11, 0.025, 1.9);
    const dividerXs = [(LANE_X[0] + LANE_X[1]) / 2, (LANE_X[1] + LANE_X[2]) / 2];
    for (const dx of dividerXs) {
      for (let z = -SEGMENT_LENGTH / 2 + 2; z < SEGMENT_LENGTH / 2; z += 4) {
        group.add(this._mesh(dashGeo, this.pal.white, dx, 0.032, z, false));
      }
    }

    // Glossy Taro-Lilac Frosting Curbs with teardrop drips, pearls & colorful sprinkles!
    const dripGeos = [this.shared.dripShort, this.shared.dripMed, this.shared.dripLong];
    for (const side of [-1, 1]) {
      const rimX = side * (TRACK_WIDTH / 2 + 0.04);
      const collar = this._mesh(new THREE.CylinderGeometry(0.28, 0.28, SEGMENT_LENGTH, 10), this.pal.icingTaro, rimX, -0.08, 0, false);
      collar.rotation.x = Math.PI / 2;
      group.add(collar);

      let k = 0;
      for (let z = -SEGMENT_LENGTH / 2 + 0.9; z < SEGMENT_LENGTH / 2; z += 1.6) {
        group.add(this._mesh(dripGeos[(k + index) % 3], this.pal.icingTaro, rimX + side * 0.12, -0.14, z, false));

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

    for (let i = 0; i < 2; i++) {
      const puff = this._mesh(this.shared.sphereLow, this.pal.cloud, i === 0 ? -2.1 : 2.1, -2.05, i * 6 - 3, false);
      puff.scale.set(1.75, 0.75, 1.5);
      group.add(puff);
    }

    return group;
  }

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
   * 100% ORIGINAL CARDIO-THEMED PARALLAX SIDE ISLANDS (in Liliebe World's exact 3D style!):
   * 0: Strawberry Smoothie Juice Bar Islet
   * 1: Pilates & Yoga Studio Islet (bouncy Pilates ball + mat + pastel dumbbells)
   * 2: Cardio Trophy Podium Islet (1-2-3 podium + spinning golden heart trophy)
   * 3: Stopwatch & Pastel Trees Fitness Park Islet
   */
  createSideIsland(variant = 0) {
    const group = new THREE.Group();
    const type = variant % 4;

    // Signature Liliebe frosted matcha + amethyst mini floating island base
    const top = this._mesh(new THREE.CylinderGeometry(2.75, 2.45, 0.52, 22), this.pal.matcha, 0, -0.15, 0, false);
    const collar = this._mesh(
      new THREE.TorusGeometry(2.7, 0.18, 8, 28),
      type % 2 === 0 ? this.pal.icingTaro : this.pal.icing,
      0,
      -0.02,
      0,
      false
    );
    collar.rotation.x = Math.PI / 2;
    const gem = this._mesh(
      new THREE.ConeGeometry(2.35, 2.55, 9),
      new THREE.MeshStandardMaterial({ color: 0x7d65b0, flatShading: true, roughness: 0.32, metalness: 0.12 }),
      0,
      -1.65,
      0,
      false
    );
    gem.rotation.x = Math.PI;
    group.add(top, collar, gem);

    if (type === 0) {
      const bar = this.createSmoothieJuiceBar(0.92);
      bar.position.set(0, 0.1, 0);
      bar.rotation.y = 0.3;
      group.add(bar);
    } else if (type === 1) {
      const yoga = this.createPilatesCorner(1.2);
      yoga.position.set(0.15, 0.12, 0.1);
      group.add(yoga);
      const tree = this.createPastelTree(this.pal.mint);
      tree.position.set(-1.45, 0.1, -1.0);
      tree.scale.setScalar(0.68);
      group.add(tree);
      group.userData.bouncer = yoga.userData.pilatesBall;
    } else if (type === 2) {
      const pod = this.createCardioPodium(1.02);
      pod.position.set(0, 0.1, 0);
      pod.rotation.y = -0.25;
      group.add(pod);
      group.userData.spinner = pod.userData.trophy;
    } else {
      const sw = this.createStopwatchMonument(0.92);
      sw.position.set(0.3, 0.1, -0.2);
      sw.rotation.y = 0.28;
      group.add(sw);
      const t1 = this.createPastelTree(this.pal.blossom3);
      t1.position.set(-1.45, 0.1, 0.5);
      t1.scale.setScalar(0.65);
      const t2 = this.createPastelTree(this.pal.lilac);
      t2.position.set(1.45, 0.1, 0.65);
      t2.scale.setScalar(0.58);
      group.add(t1, t2);
    }

    const cloud = this.createFluffyCloud(0.62);
    cloud.position.set(0, -1.65, 0.3);
    group.add(cloud);

    return group;
  }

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

  /**
   * Cardio-Themed Collectibles: Glossy Strawberries, Pastel Hydration Bottles, Pink Hearts & Sparkle Stars!
   */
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
      // Cute Pastel Hydration Tumbler Bottle with Straw!
      group.add(
        this._mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.62, 14), this.pal.mintGloss, 0, 0, 0, false),
        this._mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 14), this.pal.white, 0, 0.33, 0, false),
        this._mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 8), this.pal.pinkGloss, 0.06, 0.48, 0, false)
      );
    } else if (type === 'heart') {
      const h = this._mesh(this.shared.heartGeo, this.pal.red, 0, 0, 0, false);
      h.scale.setScalar(0.58);
      group.add(h);
    } else if (type === 'flower') {
      // Cute 5-petal pastel blossom for Walk Mode Rainbow Lanes!
      const petalMat = Math.random() < 0.5 ? this.pal.blush : this.pal.lilacGloss;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        const petal = this._mesh(this.shared.sphereLow, petalMat, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0, false);
        petal.scale.set(0.18, 0.18, 0.08);
        group.add(petal);
      }
      const center = this._mesh(this.shared.sphereLow, this.pal.butter, 0, 0, 0.04, false);
      center.scale.set(0.14, 0.14, 0.1);
      group.add(center);
    } else {
      const st = this._mesh(this.shared.starGeo, this.pal.starCharm, 0, 0, 0, false);
      st.scale.setScalar(0.5);
      group.add(st);
    }
    return group;
  }

  /**
   * Cozy Walk Mode: Floating Glossy Iridescent Pastel Bubble Target (Left or Right hand pop!)
   */
  createBubbleTarget(side = 'left') {
    const group = new THREE.Group();
    const isLeft = side === 'left';

    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: isLeft ? 0xffc6e2 : 0xbef2ff,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.52,
      ior: 1.33,
      envMapIntensity: 1.5,
      emissive: isLeft ? 0xff7fb6 : 0x7adfff,
      emissiveIntensity: 0.22,
    });

    const bubbleCore = new THREE.Group();
    const sphere = this._mesh(this.shared.sphereMed, bubbleMat, 0, 0, 0, false);
    sphere.scale.setScalar(0.84);
    bubbleCore.add(sphere);

    // Glossy specular highlight dot inside bubble
    const glint = this._mesh(this.shared.sphereLow, this.pal.white, -0.26, 0.32, 0.56, false);
    glint.scale.set(0.16, 0.1, 0.08);
    bubbleCore.add(glint);

    // Inner charm: Cherry Heart (Left) or Golden Star (Right)
    const innerCharm = this._mesh(
      isLeft ? this.shared.heartGeo : this.shared.starGeo,
      isLeft ? this.pal.red : this.pal.starCharm,
      0,
      0,
      0,
      false
    );
    innerCharm.scale.setScalar(0.46);
    bubbleCore.add(innerCharm);

    // Orbiting delicate pearl/neon ring around the bubble
    const haloRing = this._mesh(
      new THREE.TorusGeometry(1.02, 0.032, 8, 32),
      isLeft ? this.pal.neonPink : this.pal.neonCyan,
      0,
      0,
      0,
      false
    );
    haloRing.rotation.x = Math.PI * 0.35;
    haloRing.rotation.y = isLeft ? 0.35 : -0.35;
    bubbleCore.add(haloRing);

    // Cute side badge ("L ♡" or "R ♡") floating right above the bubble
    const badgeTex = makeCanvasTex(128, 64, (ctx, w, h) => {
      ctx.fillStyle = '#fffaf3';
      ctx.beginPath();
      ctx.roundRect(6, 6, w - 12, h - 12, 24);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = isLeft ? '#e85d8a' : '#4fa6d8';
      ctx.stroke();
      ctx.fillStyle = '#5b2a3a';
      ctx.font = 'bold 30px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isLeft ? '← L ♡' : '♡ R →', w / 2, h / 2 + 2);
    });
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.46),
      new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true })
    );
    badge.position.set(0, 1.18, 0.15);
    bubbleCore.add(badge);

    group.add(bubbleCore);

    // Soft pastel shadow/ring marker directly on the track floor below the bubble
    const floorRing = this._mesh(
      new THREE.RingGeometry(0.42, 0.62, 24),
      new THREE.MeshBasicMaterial({
        color: isLeft ? 0xff9ec7 : 0x9ce8ff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      }),
      0,
      -2.0,
      0,
      false
    );
    floorRing.rotation.x = -Math.PI / 2;
    group.add(floorRing);

    group.userData = { bubbleCore, innerCharm, haloRing };
    return group;
  }

  /**
   * Cozy Walk Mode: Glowing Pastel Rainbow Lane Carpet lined with tiny blossoms!
   */
  createRainbowLaneStrip(length = 14) {
    const group = new THREE.Group();
    const bandWidth = 0.34;
    const colors = [this.pal.rainbow[0], this.pal.rainbow[1], this.pal.rainbow[2], this.pal.rainbow[3], this.pal.rainbow[4]];

    colors.forEach((mat, i) => {
      const x = (i - 2) * bandWidth;
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(bandWidth * 1.02, length), mat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(x, 0.048, 0);
      group.add(strip);
    });

    // Little decorative pastel flower & pearl markers along both edges of the rainbow carpet
    for (let i = 0; i < 6; i++) {
      const z = -length * 0.42 + (i / 5) * length * 0.84;
      for (const side of [-1, 1]) {
        const dot = this._mesh(
          this.shared.sphereLow,
          i % 2 === 0 ? this.pal.pearl : this.pal.fairy,
          side * 0.96,
          0.11,
          z,
          false
        );
        dot.scale.setScalar(0.09);
        group.add(dot);
      }
    }

    return group;
  }

  /**
   * Cozy Walk Mode: Welcoming "♡ STRETCH UP! ♡" Floral & Chrome Archway (never harms player!)
   */
  createStretchGate() {
    const group = new THREE.Group();
    const halfSpan = 3.65;

    for (const side of [-1, 1]) {
      group.add(
        this._mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 16), this.pal.cream, side * halfSpan, 0.11, 0),
        this._mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.25, 14), this.pal.chrome, side * halfSpan, 1.72, 0)
      );
      const pearlCap = this._mesh(this.shared.sphereLow, this.pal.pearl, side * halfSpan, 3.42, 0, false);
      pearlCap.scale.setScalar(0.24);
      group.add(pearlCap);

      // Mini pastel flower garlands climbing the poles
      for (let f = 0; f < 4; f++) {
        const fl = this._mesh(
          this.shared.sphereLow,
          f % 2 === 0 ? this.pal.blush : this.pal.mint,
          side * (halfSpan - 0.16),
          0.75 + f * 0.65,
          0.08,
          false
        );
        fl.scale.setScalar(0.15);
        group.add(fl);
      }
    }

    // Glowing overhead header banner ("♡ STRETCH UP! ♡") high above the player
    group.add(this._rbox(halfSpan * 2 + 0.35, 0.72, 0.24, 0.12, this.pal.lilacGloss, 0, 3.35, 0));

    const signTex = makeCanvasTex(512, 96, (ctx, w, h) => {
      ctx.fillStyle = '#fffaf3';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d64579';
      ctx.font = 'bold 48px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♡ STRETCH UP! ♡', w / 2, h / 2 + 3);
    });
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(halfSpan * 1.85, 0.52),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
    );
    banner.position.set(0, 3.35, 0.14);
    group.add(banner);

    // Twinkling golden stars hanging softly under the arch
    const hangingStars = [];
    for (let i = -2; i <= 2; i++) {
      const st = this._mesh(this.shared.starGeo, i % 2 === 0 ? this.pal.starCharm : this.pal.fairy, i * 1.3, 2.72, 0.08, false);
      st.scale.setScalar(0.24);
      group.add(st);
      hangingStars.push(st);
    }

    const bow = this.createRibbonMesh(0.75, this.pal.red);
    bow.position.set(0, 3.88, 0.12);
    group.add(bow);

    group.userData = { hangingStars, bow };
    return group;
  }

  /**
   * Cardio-Themed Jump Obstacles:
   * - 'hurdle': Candy-striped pastel track hurdle!
   * - 'pilates': Row of glossy pastel Pilates balls!
   * - 'cloud': Fluffy marshmallow cloud hurdle!
   */
  createJumpObstacle(variant = 'hurdle', laneSpan = 1) {
    const group = new THREE.Group();
    const width = laneSpan * 2.15;

    if (variant === 'hurdle') {
      group.add(this.createTrackHurdle(width));
    } else if (variant === 'pilates') {
      const count = laneSpan * 2;
      const mats = [this.pal.pinkGloss, this.pal.lilacGloss, this.pal.mintGloss];
      for (let i = 0; i < count; i++) {
        const bx = (i - (count - 1) / 2) * (width / count);
        const ball = this._mesh(this.shared.sphereMed, mats[i % mats.length], bx, 0.46, 0);
        ball.scale.setScalar(0.46);
        const stripe = this._mesh(new THREE.TorusGeometry(0.45, 0.028, 8, 22), this.pal.pearl, bx, 0.46, 0, false);
        stripe.rotation.x = Math.PI / 2;
        group.add(ball, stripe);
      }
    } else {
      const count = laneSpan + 1;
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * 1.45;
        const c = this.createFluffyCloud(0.56);
        c.position.set(x, 0.44, 0);
        group.add(c);
      }
    }
    return group;
  }

  /**
   * Cardio-Themed Squat / Duck Obstacles:
   * - 'ribbonGate': Cardio Finish Ribbon Banner stretched overhead with cherry-red bow!
   * - 'rainbowGate': Glowing Pastel Rainbow Limbo Arch!
   * - 'pearlRing': Y2K Chrome & Neon Energy Hoops!
   */
  createSquatObstacle(variant = 'ribbonGate', laneSpan = 3) {
    const group = new THREE.Group();
    const halfSpan = laneSpan === 3 ? 3.55 : laneSpan * 1.15;

    for (const side of [-1, 1]) {
      group.add(this._mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.7, 12), this.pal.chrome, side * halfSpan, 1.35, 0));
      const cap = this._mesh(this.shared.sphereLow, this.pal.pearl, side * halfSpan, 2.74, 0, false);
      cap.scale.setScalar(0.24);
      group.add(cap);
    }

    if (variant === 'rainbowGate') {
      [this.pal.rainbow[0], this.pal.rainbow[2], this.pal.rainbow[3], this.pal.rainbow[5]].forEach((mat, idx) => {
        group.add(this._rbox(halfSpan * 2, 0.24, 0.42, 0.08, mat, 0, 1.55 + idx * 0.25, 0));
      });
    } else if (variant === 'ribbonGate') {
      group.add(
        this._rbox(halfSpan * 2, 0.84, 0.26, 0.08, this.pal.pinkGloss, 0, 1.9, 0),
        this._rbox(halfSpan * 2, 0.1, 0.3, 0.04, this.pal.icingW, 0, 2.34, 0, false),
        this._rbox(halfSpan * 2, 0.1, 0.3, 0.04, this.pal.icingW, 0, 1.46, 0, false)
      );
      const bigBow = this.createRibbonMesh(1.48, this.pal.red);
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

  /**
   * Cardio-Themed Full-Height Lane Dodge Obstacles:
   * - 'smoothie': Giant Glossy 3D Strawberry Smoothie Cup!
   * - 'stopwatch': Giant Pastel Stopwatch Monument!
   * - 'dumbbellTower': Stacked Pastel Gym Weights + Golden Heart Trophy!
   */
  createDodgeObstacle(variant = 'smoothie') {
    const group = new THREE.Group();
    if (variant === 'smoothie') {
      group.add(this.createSmoothieCup(1.65));
    } else if (variant === 'stopwatch') {
      group.add(this.createStopwatchMonument(1.08));
    } else {
      // Stacked Pastel Gym Weight Tower + Star Topper
      const mats = [this.pal.lilacGloss, this.pal.pinkGloss, this.pal.mintGloss];
      mats.forEach((m, idx) => {
        group.add(this._mesh(new THREE.CylinderGeometry(0.72 - idx * 0.12, 0.78 - idx * 0.12, 0.56, 20), m, 0, 0.3 + idx * 0.58, 0));
      });
      group.add(this._mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.3, 12), this.pal.chrome, 0, 1.15, 0));
      const topStar = this._mesh(this.shared.starGeo, this.pal.gold, 0, 2.55, 0);
      topStar.scale.setScalar(0.48);
      group.add(topStar);
    }
    return group;
  }
}
