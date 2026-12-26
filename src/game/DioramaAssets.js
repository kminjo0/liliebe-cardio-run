import * as THREE from 'three';
import { LANE_X, SEGMENT_LENGTH, TRACK_WIDTH } from './themes.js';

/**
 * Soft matte/satin vinyl-clay pastel material palette (Sanrio / Animal Crossing feel).
 * Avoids harsh plastic specular glare (roughness 0.72-0.88 on clay surfaces).
 */
export function createPalette() {
  const clay = (hex, roughness = 0.82, metalness = 0.01, emissive = '#000000', emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({
      color: hex,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
    });

  const satin = (hex, roughness = 0.52, metalness = 0.03, emissive = '#000000', emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({
      color: hex,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
    });

  return {
    grassMain: clay('#A9D98F', 0.86),
    grassStripe: clay('#B8E09C', 0.86),
    grassDark: clay('#92C978', 0.86),
    biscuit: clay('#CE9F79', 0.84),
    biscuitLight: clay('#E3BF9A', 0.82),
    rockEarth: clay('#C89572', 0.88),
    rockEarthSoft: clay('#DFB899', 0.86),
    lavenderIcing: satin('#C69EE0', 0.56, 0.02, '#A475C8', 0.06),
    strawberryIcing: satin('#F696B8', 0.52, 0.02, '#E8739C', 0.06),
    cream: clay('#FFF5EB', 0.86),
    creamBright: clay('#FFFDFB', 0.82),
    berryDark: clay('#5A3140', 0.58),
    berryRose: clay('#D9738E', 0.72),
    hoodiePink: clay('#F7A4C4', 0.8),
    hoodiePinkDeep: clay('#E986AC', 0.78),
    earInnerCream: clay('#FFF6F2', 0.84),
    dressPink: clay('#FFCFE2', 0.82),
    dressRuffle: clay('#FFF7FA', 0.84),
    sneakerPink: clay('#F38BB0', 0.74),
    strawberryRed: satin('#F25E7C', 0.44, 0.03, '#D43E60', 0.1),
    pinkGloss: satin('#FF82AC', 0.44, 0.04, '#F26493', 0.1),
    ribbonPink: clay('#F58BB2', 0.72, 0.02, '#E26C98', 0.05),
    blush: clay('#FF9EBC', 0.88),
    skinCream: clay('#FFF0E6', 0.82),
    hairStrawberry: clay('#F295B5', 0.8),
    mintRoof: clay('#9CE2C6', 0.78),
    strawberryRoof: clay('#F69BB9', 0.78),
    peachPastel: clay('#FBC197', 0.8),
    lavenderSoft: clay('#DFB8F2', 0.8),
    butterYellow: satin('#FFE17D', 0.46, 0.04, '#F2C550', 0.12),
    photoboothRed: clay('#DF5469', 0.62, 0.03),
    windowGlow: new THREE.MeshStandardMaterial({
      color: '#FFF4C7',
      emissive: '#FFE18A',
      emissiveIntensity: 0.72,
      roughness: 0.45,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#F3EEFA',
      metalness: 0.76,
      roughness: 0.24,
      emissive: '#D8BFEF',
      emissiveIntensity: 0.18,
    }),
    pearl: new THREE.MeshStandardMaterial({
      color: '#FFF9FC',
      metalness: 0.18,
      roughness: 0.3,
      emissive: '#FFEAF5',
      emissiveIntensity: 0.2,
    }),
    rainbow: [
      satin('#FF99B6', 0.5, 0.02, '#FF7EA4', 0.12),
      satin('#FFC496', 0.5, 0.02, '#FFB074', 0.1),
      satin('#FFF099', 0.5, 0.02, '#FFE566', 0.1),
      satin('#A9E5B5', 0.5, 0.02, '#8CD89C', 0.1),
      satin('#B4D4FF', 0.5, 0.02, '#92BFFF', 0.1),
      satin('#D7B2F5', 0.5, 0.02, '#C291EC', 0.12),
    ],
    shadowBlob: new THREE.MeshBasicMaterial({
      color: '#6E4662',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  };
}

function makeHeartGeometry(scale = 1, depth = 0.26) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.25);
  s.bezierCurveTo(0, 0.55, -0.5, 0.55, -0.5, 0.15);
  s.bezierCurveTo(-0.5, -0.25, 0, -0.45, 0, -0.7);
  s.bezierCurveTo(0, -0.45, 0.5, -0.25, 0.5, 0.15);
  s.bezierCurveTo(0.5, 0.55, 0, 0.55, 0, 0.25);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.1,
    bevelThickness: 0.1,
  });
  geo.center();
  geo.scale(scale, scale, scale);
  return geo;
}

function makeStarGeometry(outerR = 0.45, innerR = 0.21, depth = 0.14) {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.05,
    bevelThickness: 0.05,
  });
  geo.center();
  return geo;
}

export class DioramaAssets {
  constructor() {
    this.pal = createPalette();
    this.shared = {
      heartGeo: makeHeartGeometry(0.75, 0.22),
      balloonHeartGeo: makeHeartGeometry(1.9, 0.65),
      starGeo: makeStarGeometry(0.42, 0.2, 0.12),
      miniStarGeo: makeStarGeometry(0.24, 0.11, 0.07),
      sphereLow: new THREE.SphereGeometry(1, 14, 12),
      sphereMed: new THREE.SphereGeometry(1, 20, 16),
      sphereHi: new THREE.SphereGeometry(1, 26, 20),
      cylLow: new THREE.CylinderGeometry(1, 1, 1, 12),
    };
  }

  /**
   * Redesigned 3D Vinyl/Clay Bunny-Hoodie Chibi Character matching the 2D Liliebe mascot:
   * - Soft pastel pink bunny-ear hoodie with tall rounded bunny ears + cream inner ears
   * - Layered ruffled pink-and-cream dress with puffy sleeves
   * - Mini 3D strawberry backpack + pink coquette ribbon bow on her back
   * - Chunky pastel sneakers + cute face visible during the 3D floating island intro
   */
  createPlayerCharacter() {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    // Soft contact shadow blob
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.78, 22),
      this.pal.shadowBlob
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    root.add(shadow);

    // --- Legs with socks & chunky rounded pastel sneakers ---
    const makeLeg = (side) => {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.2, 0.54, 0);

      const thigh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.115, 0.15, 8, 12),
        this.pal.skinCream
      );
      thigh.position.y = -0.1;
      hipPivot.add(thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.y = -0.2;
      hipPivot.add(kneePivot);

      const sock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.11, 0.13, 8, 12),
        this.pal.creamBright
      );
      sock.position.y = -0.09;
      kneePivot.add(sock);

      // Cute ruffled sock cuff
      const sockCuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.115, 0.032, 8, 16),
        this.pal.dressRuffle
      );
      sockCuff.rotation.x = Math.PI / 2;
      sockCuff.position.y = -0.01;
      kneePivot.add(sockCuff);

      // Chunky rounded pastel sneaker
      const sneakerGroup = new THREE.Group();
      sneakerGroup.position.set(0, -0.24, -0.04);

      const upper = new THREE.Mesh(this.shared.sphereMed, this.pal.sneakerPink);
      upper.scale.set(0.16, 0.12, 0.22);
      sneakerGroup.add(upper);

      const sole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.165, 0.175, 0.07, 14),
        this.pal.creamBright
      );
      sole.scale.set(1.0, 1.0, 1.32);
      sole.position.y = -0.075;
      sneakerGroup.add(sole);

      const toeCap = new THREE.Mesh(this.shared.sphereLow, this.pal.creamBright);
      toeCap.scale.set(0.125, 0.085, 0.11);
      toeCap.position.set(0, -0.02, -0.15);
      sneakerGroup.add(toeCap);

      kneePivot.add(sneakerGroup);
      return { hipPivot, kneePivot };
    };

    const leftLegObj = makeLeg(-1);
    const rightLegObj = makeLeg(1);
    rig.add(leftLegObj.hipPivot, rightLegObj.hipPivot);

    // --- Torso: Layered Ruffled Pink-and-Cream Dress + Hoodie Collar ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.84;
    rig.add(torsoGroup);

    // Upper pastel pink hoodie bodice
    const bodice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.31, 0.39, 0.44, 20),
      this.pal.hoodiePink
    );
    bodice.position.y = 0.12;
    torsoGroup.add(bodice);

    // Soft cream Peter Pan / hoodie collar ring
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.33, 0.075, 10, 22),
      this.pal.creamBright
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.34;
    torsoGroup.add(collar);

    // Cute front mini ribbon on collar (visible during intro!)
    const frontBow = this.createRibbonMesh(0.28);
    frontBow.position.set(0, 0.29, -0.34);
    frontBow.rotation.y = Math.PI;
    torsoGroup.add(frontBow);

    // Layered Ruffled Skirt (Top pink flare + scalloped cream ruffle tier)
    const upperSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.56, 0.34, 22),
      this.pal.dressPink
    );
    upperSkirt.position.y = -0.15;
    torsoGroup.add(upperSkirt);

    const underSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.61, 0.16, 22),
      this.pal.dressRuffle
    );
    underSkirt.position.y = -0.32;
    torsoGroup.add(underSkirt);

    // Soft scalloped cloud ruffles around skirt hem
    const ruffleCount = 12;
    for (let i = 0; i < ruffleCount; i++) {
      const a = (i / ruffleCount) * Math.PI * 2;
      const puff = new THREE.Mesh(this.shared.sphereLow, this.pal.dressRuffle);
      puff.scale.set(0.135, 0.095, 0.135);
      puff.position.set(Math.cos(a) * 0.54, -0.36, Math.sin(a) * 0.54);
      torsoGroup.add(puff);
    }

    // Waist ribbon band
    const waistBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.045, 8, 22),
      this.pal.berryRose
    );
    waistBand.rotation.x = Math.PI / 2;
    waistBand.position.y = -0.02;
    torsoGroup.add(waistBand);

    // --- Adorable Back Focal Detail: Mini 3D Strawberry Backpack + Pink Ribbon Bow ---
    const backpackGroup = new THREE.Group();
    backpackGroup.position.set(0, 0.08, 0.37);
    torsoGroup.add(backpackGroup);

    // Plump strawberry pack body
    const packBody = new THREE.Mesh(this.shared.sphereMed, this.pal.strawberryRed);
    packBody.scale.set(0.27, 0.31, 0.18);
    backpackGroup.add(packBody);

    // Cream zipper pocket trim & seeds on backpack
    const pocket = new THREE.Mesh(this.shared.sphereLow, this.pal.dressRuffle);
    pocket.scale.set(0.19, 0.13, 0.09);
    pocket.position.set(0, -0.08, 0.12);
    backpackGroup.add(pocket);

    for (let s = 0; s < 5; s++) {
      const sx = ((s % 3) - 1) * 0.11;
      const sy = s < 3 ? 0.09 : 0.01;
      const seed = new THREE.Mesh(this.shared.sphereLow, this.pal.butterYellow);
      seed.scale.setScalar(0.026);
      seed.position.set(sx, sy, 0.165);
      backpackGroup.add(seed);
    }

    // Cute matcha leafy cap at top of strawberry backpack
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const leaf = new THREE.Mesh(this.shared.sphereLow, this.pal.grassMain);
      leaf.scale.set(0.12, 0.045, 0.07);
      leaf.position.set(Math.cos(a) * 0.1, 0.28, Math.sin(a) * 0.08);
      leaf.rotation.y = -a;
      backpackGroup.add(leaf);
    }

    // Big signature pink coquette ribbon bow perched beneath the backpack!
    const backBow = this.createRibbonMesh(0.48);
    backBow.position.set(0, -0.22, 0.11);
    backpackGroup.add(backBow);

    // --- Puffy Sleeves & Rounded Arms ---
    const makeArm = (side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.4, 0.24, 0);

      const puffSleeve = new THREE.Mesh(this.shared.sphereMed, this.pal.hoodiePink);
      puffSleeve.scale.set(0.17, 0.18, 0.17);
      armPivot.add(puffSleeve);

      const sleeveCuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.115, 0.035, 8, 14),
        this.pal.creamBright
      );
      sleeveCuff.rotation.x = Math.PI / 2;
      sleeveCuff.position.set(side * 0.04, -0.14, 0);
      armPivot.add(sleeveCuff);

      const forearm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.09, 0.16, 8, 12),
        this.pal.hoodiePink
      );
      forearm.position.set(side * 0.05, -0.22, 0);
      forearm.rotation.z = side * 0.18;
      armPivot.add(forearm);

      const hand = new THREE.Mesh(this.shared.sphereLow, this.pal.skinCream);
      hand.scale.setScalar(0.095);
      hand.position.set(side * 0.08, -0.35, 0);
      armPivot.add(hand);

      return armPivot;
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    torsoGroup.add(leftArm, rightArm);

    // --- Chibi Head in Soft Pastel Pink Bunny-Ear Hoodie ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.78, 0);
    torsoGroup.add(headGroup);

    // Inner chibi face sphere (facing -Z forward along track)
    const face = new THREE.Mesh(this.shared.sphereHi, this.pal.skinCream);
    face.scale.set(0.51, 0.48, 0.49);
    face.position.set(0, -0.02, -0.05);
    headGroup.add(face);

    // Soft pastel strawberry bangs peeking under hood rim
    const bangCenter = new THREE.Mesh(this.shared.sphereMed, this.pal.hairStrawberry);
    bangCenter.scale.set(0.46, 0.22, 0.24);
    bangCenter.position.set(0, 0.24, -0.34);
    headGroup.add(bangCenter);

    for (const side of [-1, 1]) {
      const sideLock = new THREE.Mesh(this.shared.sphereLow, this.pal.hairStrawberry);
      sideLock.scale.set(0.14, 0.24, 0.14);
      sideLock.position.set(side * 0.41, -0.02, -0.26);
      headGroup.add(sideLock);
    }

    // Soft Pastel Pink Bunny-Ear Hoodie Shell wrapping the head cleanly!
    const hoodShell = new THREE.Mesh(this.shared.sphereHi, this.pal.hoodiePink);
    hoodShell.scale.set(0.61, 0.58, 0.59);
    hoodShell.position.set(0, 0.03, 0.08);
    headGroup.add(hoodShell);

    // Cream plush hood opening rim framing her face
    const hoodRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.072, 12, 28),
      this.pal.creamBright
    );
    hoodRim.position.set(0, -0.01, -0.26);
    hoodRim.scale.set(1.02, 0.96, 0.85);
    headGroup.add(hoodRim);

    // Cute subtle back hood seam puff + tiny hood heart patch
    const hoodHeart = new THREE.Mesh(this.shared.heartGeo, this.pal.creamBright);
    hoodHeart.scale.setScalar(0.24);
    hoodHeart.position.set(0, 0.06, 0.66);
    headGroup.add(hoodHeart);

    // Kawaii face details (glossy warm-cocoa eyes with specular twinkle, blush cheeks, smile)
    const eyeGeo = new THREE.SphereGeometry(0.068, 12, 12);
    const shineGeo = new THREE.SphereGeometry(0.022, 8, 8);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeo, this.pal.berryDark);
      eye.scale.set(0.95, 1.15, 0.65);
      eye.position.set(side * 0.19, -0.02, -0.5);
      headGroup.add(eye);

      const shine = new THREE.Mesh(shineGeo, this.pal.creamBright);
      shine.position.set(side * 0.19 - 0.022, 0.015, -0.545);
      headGroup.add(shine);

      const blush = new THREE.Mesh(this.shared.sphereLow, this.pal.blush);
      blush.scale.set(0.115, 0.065, 0.04);
      blush.position.set(side * 0.31, -0.12, -0.45);
      headGroup.add(blush);
    }

    // Tiny happy curved mouth
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.016, 6, 12, Math.PI),
      this.pal.berryDark
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.12, -0.515);
    headGroup.add(smile);

    // --- Two Tall, Softly Rounded Bunny Ears with Cream Inner Ears & Spring Physics ---
    const earsGroup = new THREE.Group();
    earsGroup.position.set(0, 0.54, 0.06);
    headGroup.add(earsGroup);

    const makeBunnyEar = (side) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.25, 0, 0);
      earPivot.rotation.z = side * -0.18;

      // Tall softly tapered plush bunny ear
      const outer = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.135, 0.52, 10, 16),
        this.pal.hoodiePink
      );
      outer.scale.set(1.0, 1.0, 0.72);
      outer.position.y = 0.34;
      earPivot.add(outer);

      // Soft cream/white inner ear (visible both from front AND softly wrapped)
      const innerFront = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.078, 0.36, 8, 12),
        this.pal.earInnerCream
      );
      innerFront.scale.set(1.0, 1.0, 0.45);
      innerFront.position.set(0, 0.32, -0.072);
      earPivot.add(innerFront);

      // Matching subtle cream accent stripe on back of ear so rear view looks sculpted
      const innerBack = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.065, 0.3, 8, 12),
        this.pal.earInnerCream
      );
      innerBack.scale.set(1.0, 1.0, 0.35);
      innerBack.position.set(0, 0.31, 0.078);
      earPivot.add(innerBack);

      return earPivot;
    };

    const leftEar = makeBunnyEar(-1);
    const rightEar = makeBunnyEar(1);
    earsGroup.add(leftEar, rightEar);

    // Cute miniature strawberry-cream bow clipped at base of right bunny ear
    const earBow = this.createRibbonMesh(0.32);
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
   * "Liliebe World" 3D Floating Island Hero Diorama for the interactive Intro Screen:
   * Tiered matcha-pastel grass top, sculpted pastel-earth rock underside, floating accent rocks,
   * cozy pastel cottage, strawberry bushes, lollipop trees, pink ribbon archway,
   * glowing pastel rainbow arc, volumetric cream clouds, and floating heart hot-air balloons.
   */
  createIntroFloatingIsland() {
    const group = new THREE.Group();

    // --- 1. Tiered Matcha-Pastel Grass Top ---
    const mainGrass = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 4.75, 0.85, 28),
      this.pal.grassMain
    );
    mainGrass.position.y = -0.42;
    group.add(mainGrass);

    // Soft rounded grass edge cushion ring
    const grassRim = new THREE.Mesh(
      new THREE.TorusGeometry(4.95, 0.36, 10, 32),
      this.pal.grassStripe
    );
    grassRim.rotation.x = Math.PI / 2;
    grassRim.position.y = -0.15;
    group.add(grassRim);

    // Upper terraced hillock on back-left for cozy cottage
    const hill = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.75, 0.72, 20),
      this.pal.grassStripe
    );
    hill.position.set(-1.95, 0.22, -1.55);
    group.add(hill);

    // Winding cream stepping-stone pathway leading from cottage to center hero spot
    const pathStones = [
      [0, 0.03, 0.1, 0.95],
      [0.05, 0.03, 1.35, 0.68],
      [-0.2, 0.03, 2.45, 0.56],
      [-0.55, 0.04, -1.05, 0.62],
      [-1.15, 0.25, -1.7, 0.52],
    ];
    for (const [px, py, pz, r] of pathStones) {
      const stone = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r * 1.06, 0.09, 14),
        this.pal.cream
      );
      stone.position.set(px, py, pz);
      group.add(stone);
    }

    // --- 2. Sculpted Pastel-Earth / Biscuit Rock Underside ---
    const earthUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(4.55, 3.1, 1.85, 11),
      this.pal.biscuit
    );
    earthUpper.position.y = -1.72;
    group.add(earthUpper);

    const earthTip = new THREE.Mesh(
      new THREE.ConeGeometry(3.05, 2.75, 9),
      this.pal.rockEarth
    );
    earthTip.rotation.x = Math.PI;
    earthTip.position.y = -3.95;
    group.add(earthTip);

    // Sculpted side rock lobes & dripping lavender icing edge accent
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const lobe = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.95 + (i % 2) * 0.3, 0),
        i % 2 === 0 ? this.pal.rockEarthSoft : this.pal.biscuit
      );
      lobe.position.set(Math.cos(a) * 3.2, -1.9 - (i % 2) * 0.5, Math.sin(a) * 3.2);
      lobe.scale.set(1.1, 0.85, 1.0);
      group.add(lobe);
    }

    // --- 3. Floating Accent Rocks & Fluffy Clouds Hugging the Island ---
    const floatingRocks = [];
    const rockSpecs = [
      [-5.6, -1.4, 1.5, 0.68],
      [5.8, -1.1, -0.8, 0.82],
      [4.4, -2.9, 2.6, 0.52],
      [-4.2, -3.1, -2.4, 0.58],
    ];
    rockSpecs.forEach(([rx, ry, rz, sc], idx) => {
      const rockGroup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.DodecahedronGeometry(sc, 0), this.pal.biscuit);
      base.scale.set(1.15, 0.72, 1.05);
      rockGroup.add(base);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(sc * 0.95, sc * 0.8, sc * 0.32, 10),
        this.pal.grassMain
      );
      cap.position.y = sc * 0.48;
      rockGroup.add(cap);

      rockGroup.position.set(rx, ry, rz);
      rockGroup.userData.baseY = ry;
      rockGroup.userData.phase = idx * 1.4;
      group.add(rockGroup);
      floatingRocks.push(rockGroup);
    });

    const cloudSpecs = [
      [-4.8, -0.5, -1.6, 1.05],
      [4.9, -0.7, 1.4, 0.95],
      [0.4, -2.2, 3.6, 1.1],
      [-2.8, 3.8, -4.6, 1.15],
      [3.9, 3.4, -4.2, 1.0],
    ];
    const introClouds = [];
    cloudSpecs.forEach(([cx, cy, cz, sc], idx) => {
      const c = this.createFluffyCloud(sc);
      c.position.set(cx, cy, cz);
      c.userData.baseY = cy;
      c.userData.phase = idx * 1.15;
      group.add(c);
      introClouds.push(c);
    });

    // --- 4. Miniature Pastel Cottage on the Upper Hill ---
    const cottage = this.createPastelHouse('strawberry', 1.05);
    cottage.position.set(-2.05, 0.58, -1.65);
    cottage.rotation.y = 0.52;
    group.add(cottage);

    // --- 5. Pastel Lollipop Trees ---
    const treeSpecs = [
      [2.65, 0.0, -1.6, this.pal.mintRoof, 1.08],
      [3.55, 0.0, 0.35, this.pal.strawberryRoof, 0.84],
      [-3.75, 0.0, 0.75, this.pal.peachPastel, 0.92],
      [-0.1, 0.0, -3.55, this.pal.lavenderSoft, 0.96],
    ];
    for (const [tx, ty, tz, mat, sc] of treeSpecs) {
      const t = this.createLollipopTree(mat);
      t.position.set(tx, ty, tz);
      t.scale.setScalar(sc);
      group.add(t);
    }

    // --- 6. Tiny Strawberry Bushes Dotted with Glossy 3D Strawberries ---
    const bushCoords = [
      [-2.4, 0.0, 2.25],
      [2.35, 0.0, 2.1],
      [1.75, 0.0, -2.8],
      [-3.4, 0.0, -0.65],
    ];
    for (const [bx, by, bz] of bushCoords) {
      const bush = new THREE.Group();
      for (const [ox, oy, oz, r] of [[0, 0.3, 0, 0.48], [-0.34, 0.22, 0.14, 0.34], [0.34, 0.24, -0.1, 0.36]]) {
        const puff = new THREE.Mesh(this.shared.sphereLow, this.pal.grassDark);
        puff.scale.set(r, r * 0.82, r);
        puff.position.set(ox, oy, oz);
        bush.add(puff);
      }
      // Glossy little strawberries nestled in the bush
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.5;
        const berry = new THREE.Mesh(this.shared.sphereLow, this.pal.strawberryRed);
        berry.scale.set(0.11, 0.14, 0.11);
        berry.position.set(Math.cos(a) * 0.38, 0.36 + (i % 2) * 0.1, Math.sin(a) * 0.34);
        bush.add(berry);
      }
      bush.position.set(bx, by, bz);
      group.add(bush);
    }

    // --- 7. Pink Coquette Ribbon Archway Framing the Island Pathway ---
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, -1.9);
    const archCurve = new THREE.Mesh(
      new THREE.TorusGeometry(1.78, 0.14, 12, 32, Math.PI),
      this.pal.creamBright
    );
    archCurve.position.y = 0.72;
    archGroup.add(archCurve);

    const pinkWrap = new THREE.Mesh(
      new THREE.TorusGeometry(1.78, 0.165, 8, 28, Math.PI * 0.86),
      this.pal.ribbonPink
    );
    pinkWrap.position.y = 0.72;
    pinkWrap.rotation.z = Math.PI * 0.07;
    archGroup.add(pinkWrap);

    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.19, 0.85, 12),
        this.pal.creamBright
      );
      pillar.position.set(side * 1.78, 0.42, 0);
      archGroup.add(pillar);
    }
    const archBow = this.createRibbonMesh(1.15);
    archBow.position.set(0, 2.52, 0.16);
    archGroup.add(archBow);
    group.add(archGroup);

    // --- 8. Glowing Pastel Rainbow Arc Behind the Island ---
    const rainbow = this.createRainbowArch(6.1, 0.17);
    rainbow.position.set(0.2, 0.4, -3.5);
    rainbow.rotation.y = -0.14;
    group.add(rainbow);

    // --- 9. Floating Heart Hot-Air Balloons ---
    const b1 = this.createHeartBalloon(0.72);
    b1.position.set(-4.9, 2.9, -2.5);
    b1.userData.baseY = 2.9;
    b1.userData.phase = 0.4;

    const b2 = this.createHeartBalloon(0.56);
    b2.position.set(4.8, 3.6, -2.0);
    b2.userData.baseY = 3.6;
    b2.userData.phase = 2.2;
    group.add(b1, b2);

    // --- 10. Mini Spinning Carousel on the Right Side of Island ---
    const miniCarousel = this.createMiniCarousel(0.62);
    miniCarousel.position.set(2.5, 0.02, 0.95);
    group.add(miniCarousel);

    group.userData = {
      floatingRocks,
      introClouds,
      balloons: [b1, b2],
      carouselSpinner: miniCarousel.userData.spinner,
    };

    return group;
  }

  /**
   * Floating Sky-Island 3-Lane Track Segment
   */
  createTrackSegment(index = 0) {
    const group = new THREE.Group();

    const topGeo = new THREE.BoxGeometry(TRACK_WIDTH, 0.36, SEGMENT_LENGTH);
    const grassMat = index % 2 === 0 ? this.pal.grassMain : this.pal.grassStripe;
    const topMesh = new THREE.Mesh(topGeo, grassMat);
    topMesh.position.y = -0.18;
    group.add(topMesh);

    const curbGeo = new THREE.CylinderGeometry(0.24, 0.24, SEGMENT_LENGTH, 10);
    curbGeo.rotateX(Math.PI / 2);
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(curbGeo, this.pal.grassDark);
      curb.position.set(side * (TRACK_WIDTH / 2), -0.14, 0);
      group.add(curb);
    }

    const biscuitGeo = new THREE.BoxGeometry(TRACK_WIDTH - 0.15, 0.72, SEGMENT_LENGTH);
    const biscuitMesh = new THREE.Mesh(biscuitGeo, this.pal.biscuit);
    biscuitMesh.position.y = -0.7;
    group.add(biscuitMesh);

    const keelGeo = new THREE.BoxGeometry(TRACK_WIDTH - 1.5, 0.55, SEGMENT_LENGTH);
    const keelMesh = new THREE.Mesh(keelGeo, this.pal.biscuitLight);
    keelMesh.position.y = -1.28;
    group.add(keelMesh);

    const dashGeo = new THREE.BoxGeometry(0.11, 0.03, 1.85);
    const dividerXs = [(LANE_X[0] + LANE_X[1]) / 2, (LANE_X[1] + LANE_X[2]) / 2];
    for (const dx of dividerXs) {
      for (let z = -SEGMENT_LENGTH / 2 + 2; z < SEGMENT_LENGTH / 2; z += 4) {
        const dash = new THREE.Mesh(dashGeo, this.pal.creamBright);
        dash.position.set(dx, 0.015, z);
        group.add(dash);
      }
    }

    // Dripping Lavender Icing along edges
    const dripSpacing = 1.6;
    for (const side of [-1, 1]) {
      const lip = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.22, SEGMENT_LENGTH),
        this.pal.lavenderIcing
      );
      lip.position.set(side * (TRACK_WIDTH / 2 + 0.08), -0.34, 0);
      group.add(lip);

      for (let z = -SEGMENT_LENGTH / 2 + 0.8; z < SEGMENT_LENGTH / 2; z += dripSpacing) {
        const dripLen = 0.28 + Math.abs(Math.sin(z * 1.9 + side)) * 0.42;
        const drip = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.15, dripLen, 5, 8),
          this.pal.lavenderIcing
        );
        drip.position.set(side * (TRACK_WIDTH / 2 + 0.11), -0.45 - dripLen * 0.42, z);
        group.add(drip);
      }
    }

    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(this.shared.sphereLow, this.pal.cream);
      const sx = (i - 1) * 2.2;
      const sz = ((i * 5.1) % SEGMENT_LENGTH) - SEGMENT_LENGTH / 2 + 2;
      puff.scale.set(1.6, 0.72, 1.45);
      puff.position.set(sx, -1.7, sz);
      group.add(puff);
    }

    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const fz = -SEGMENT_LENGTH / 2 + 2.5 + f * 5.2;
        const flower = new THREE.Mesh(
          this.shared.sphereLow,
          f % 2 === 0 ? this.pal.pinkGloss : this.pal.butterYellow
        );
        flower.scale.set(0.12, 0.07, 0.12);
        flower.position.set(side * (TRACK_WIDTH / 2 - 0.38), 0.04, fz);
        group.add(flower);
      }
    }

    return group;
  }

  createFluffyCloud(scale = 1) {
    const group = new THREE.Group();
    const puffs = [
      [0, 0.15, 0, 1.15, 0.85, 0.95],
      [-0.95, -0.05, 0.1, 0.82, 0.68, 0.78],
      [0.95, -0.02, -0.08, 0.88, 0.72, 0.8],
      [-0.45, 0.48, -0.15, 0.72, 0.62, 0.72],
      [0.48, 0.42, 0.18, 0.68, 0.58, 0.68],
    ];
    for (const [x, y, z, sx, sy, sz] of puffs) {
      const m = new THREE.Mesh(this.shared.sphereLow, this.pal.cream);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      group.add(m);
    }
    group.scale.setScalar(scale);
    return group;
  }

  createLollipopTree(colorMat) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.22, 1.35, 10),
      this.pal.biscuit
    );
    trunk.position.y = 0.68;
    group.add(trunk);

    const canopy = new THREE.Mesh(this.shared.sphereMed, colorMat || this.pal.mintRoof);
    canopy.scale.set(0.88, 0.95, 0.88);
    canopy.position.y = 1.75;
    group.add(canopy);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.07, 8, 20),
      this.pal.creamBright
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.65;
    group.add(band);

    return group;
  }

  createPastelHouse(roofType = 'strawberry', scale = 1) {
    const group = new THREE.Group();
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.35, 1.55),
      this.pal.creamBright
    );
    wall.position.y = 0.68;
    group.add(wall);

    const roofMat = roofType === 'mint' ? this.pal.mintRoof : this.pal.strawberryRoof;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 1.15, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.88;
    group.add(roof);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.14, 1.72),
      this.pal.cream
    );
    trim.position.y = 1.32;
    group.add(trim);

    const door = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.24, 0.36, 5, 8),
      this.pal.biscuit
    );
    door.position.set(0, 0.34, 0.78);
    group.add(door);

    const winGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12);
    winGeo.rotateX(Math.PI / 2);
    for (const sx of [-0.52, 0.52]) {
      const win = new THREE.Mesh(winGeo, this.pal.windowGlow);
      win.position.set(sx, 0.82, 0.78);
      group.add(win);
    }

    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.55, 0.28),
      this.pal.lavenderSoft
    );
    chimney.position.set(0.55, 2.0, -0.32);
    group.add(chimney);

    group.scale.setScalar(scale);
    return group;
  }

  createMiniCarousel(scale = 1) {
    const group = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.55, 0.32, 16),
      this.pal.creamBright
    );
    base.position.y = 0.16;
    group.add(base);

    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.09, 8, 24),
      this.pal.ribbonPink
    );
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.32;
    group.add(trim);

    const spinner = new THREE.Group();
    group.add(spinner);

    const centerPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 2.1, 12),
      this.pal.butterYellow
    );
    centerPole.position.y = 1.25;
    spinner.add(centerPole);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 1.75, 8),
        this.pal.chrome
      );
      pole.position.set(Math.cos(a) * 1.05, 1.15, Math.sin(a) * 1.05);
      spinner.add(pole);

      const seat = new THREE.Mesh(
        this.shared.sphereLow,
        i % 2 === 0 ? this.pal.pinkGloss : this.pal.lavenderSoft
      );
      seat.scale.set(0.24, 0.2, 0.32);
      seat.position.set(
        Math.cos(a) * 1.05,
        0.92 + (i % 2) * 0.22,
        Math.sin(a) * 1.05
      );
      spinner.add(seat);
    }

    const canopyGroup = new THREE.Group();
    canopyGroup.position.y = 2.05;
    spinner.add(canopyGroup);

    const segments = 12;
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 1.56, 0.95, 3, 1, false, a0, a1 - a0),
        i % 2 === 0 ? this.pal.strawberryRoof : this.pal.creamBright
      );
      cone.position.y = 0.45;
      canopyGroup.add(cone);
    }

    const topper = new THREE.Mesh(this.shared.miniStarGeo, this.pal.butterYellow);
    topper.position.y = 1.15;
    canopyGroup.add(topper);

    group.scale.setScalar(scale);
    group.userData.spinner = spinner;
    return group;
  }

  createRainbowArch(radius = 3.2, tubeRadius = 0.14) {
    const group = new THREE.Group();
    this.pal.rainbow.forEach((mat, idx) => {
      const r = radius - idx * (tubeRadius * 1.68);
      if (r <= 0.3) return;
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(r, tubeRadius, 8, 28, Math.PI),
        mat
      );
      group.add(arc);
    });
    return group;
  }

  createHeartBalloon(scale = 1) {
    const group = new THREE.Group();
    const balloon = new THREE.Mesh(this.shared.balloonHeartGeo, this.pal.pinkGloss);
    balloon.position.y = 2.2;
    group.add(balloon);

    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.34, 0.52, 12),
      this.pal.biscuit
    );
    basket.position.y = 0.25;
    group.add(basket);

    const ropeGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.15, 6);
    for (const [rx, rz] of [[-0.28, 0.2], [0.28, 0.2], [-0.28, -0.2], [0.28, -0.2]]) {
      const rope = new THREE.Mesh(ropeGeo, this.pal.cream);
      rope.position.set(rx, 0.9, rz);
      group.add(rope);
    }

    group.scale.setScalar(scale);
    return group;
  }

  createSideIsland(variant = 0) {
    const group = new THREE.Group();

    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.4, 0.65, 16),
      variant % 2 === 0 ? this.pal.grassMain : this.pal.grassStripe
    );
    grass.position.y = -0.2;
    group.add(grass);

    const earth = new THREE.Mesh(
      new THREE.ConeGeometry(2.35, 2.1, 14),
      this.pal.biscuit
    );
    earth.rotation.x = Math.PI;
    earth.position.y = -1.55;
    group.add(earth);

    const cloud = this.createFluffyCloud(1.05);
    cloud.position.set(0, -1.25, 0.35);
    group.add(cloud);

    let spinner = null;
    const type = variant % 4;
    if (type === 0) {
      const house = this.createPastelHouse('mint', 0.95);
      house.position.set(-0.3, 0.1, -0.1);
      house.rotation.y = 0.35;
      group.add(house);

      const t1 = this.createLollipopTree(this.pal.strawberryRoof);
      t1.position.set(1.45, 0.1, 0.6);
      t1.scale.setScalar(0.82);
      const t2 = this.createLollipopTree(this.pal.peachPastel);
      t2.position.set(-1.55, 0.1, 0.85);
      t2.scale.setScalar(0.68);
      group.add(t1, t2);
    } else if (type === 1) {
      const carousel = this.createMiniCarousel(0.95);
      carousel.position.set(0, 0.12, 0);
      spinner = carousel.userData.spinner;
      group.add(carousel);

      const t1 = this.createLollipopTree(this.pal.mintRoof);
      t1.position.set(1.8, 0.1, -0.8);
      t1.scale.setScalar(0.7);
      group.add(t1);
    } else if (type === 2) {
      const house = this.createPastelHouse('strawberry', 0.9);
      house.position.set(0.35, 0.1, 0.15);
      house.rotation.y = -0.45;
      group.add(house);

      const rainbow = this.createRainbowArch(2.35, 0.1);
      rainbow.position.set(0, 0.15, -0.4);
      rainbow.rotation.y = 0.25;
      group.add(rainbow);
    } else {
      const colors = [this.pal.strawberryRoof, this.pal.mintRoof, this.pal.lavenderSoft, this.pal.peachPastel];
      const pos = [[-1.1, -0.3], [1.1, -0.4], [0, 0.9]];
      pos.forEach(([px, pz], idx) => {
        const tree = this.createLollipopTree(colors[(variant + idx) % colors.length]);
        tree.position.set(px, 0.1, pz);
        tree.scale.setScalar(0.75 + idx * 0.12);
        group.add(tree);
      });
      const balloon = this.createHeartBalloon(0.68);
      balloon.position.set(0.2, 3.2, -0.2);
      group.add(balloon);
    }

    group.userData.spinner = spinner;
    return group;
  }

  createOrbitalBackdrop() {
    const group = new THREE.Group();

    const ring1Group = new THREE.Group();
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(22, 0.14, 12, 72),
      this.pal.chrome
    );
    ring1Group.add(ring1);

    const charmCount = 14;
    for (let i = 0; i < charmCount; i++) {
      const a = (i / charmCount) * Math.PI * 2;
      const x = Math.cos(a) * 22;
      const y = Math.sin(a) * 22;
      if (i % 2 === 0) {
        const pearl = new THREE.Mesh(this.shared.sphereLow, this.pal.pearl);
        pearl.scale.setScalar(0.65);
        pearl.position.set(x, y, 0);
        ring1Group.add(pearl);
      } else {
        const star = new THREE.Mesh(this.shared.starGeo, this.pal.butterYellow);
        star.scale.setScalar(1.9);
        star.position.set(x, y, 0);
        ring1Group.add(star);
      }
    }
    ring1Group.rotation.set(0.45, 0.18, 0.2);
    group.add(ring1Group);

    const ring2Group = new THREE.Group();
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(16.5, 0.1, 10, 64),
      this.pal.chrome
    );
    ring2Group.add(ring2);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const pearl = new THREE.Mesh(
        this.shared.sphereLow,
        i % 3 === 0 ? this.pal.pinkGloss : this.pal.pearl
      );
      pearl.scale.setScalar(0.5);
      pearl.position.set(Math.cos(a) * 16.5, Math.sin(a) * 16.5, 0);
      ring2Group.add(pearl);
    }
    ring2Group.rotation.set(-0.55, -0.25, -0.35);
    group.add(ring2Group);

    const grandRainbow = this.createRainbowArch(29, 0.55);
    grandRainbow.position.set(0, -10, -10);
    group.add(grandRainbow);

    group.userData.ring1 = ring1Group;
    group.userData.ring2 = ring2Group;
    return group;
  }

  createRibbonMesh(scale = 1) {
    const group = new THREE.Group();
    const loopGeo = new THREE.TorusGeometry(0.28, 0.1, 8, 16);

    const leftLoop = new THREE.Mesh(loopGeo, this.pal.ribbonPink);
    leftLoop.scale.set(1.2, 0.85, 0.6);
    leftLoop.position.set(-0.28, 0.04, 0);
    leftLoop.rotation.z = 0.22;

    const rightLoop = leftLoop.clone();
    rightLoop.position.x = 0.28;
    rightLoop.rotation.z = -0.22;

    const knot = new THREE.Mesh(this.shared.sphereLow, this.pal.pinkGloss);
    knot.scale.set(0.16, 0.16, 0.14);

    const tailGeo = new THREE.BoxGeometry(0.14, 0.42, 0.05);
    const tailL = new THREE.Mesh(tailGeo, this.pal.ribbonPink);
    tailL.position.set(-0.14, -0.26, 0);
    tailL.rotation.z = -0.25;

    const tailR = tailL.clone();
    tailR.position.x = 0.14;
    tailR.rotation.z = 0.25;

    group.add(leftLoop, rightLoop, knot, tailL, tailR);
    group.scale.setScalar(scale);
    return group;
  }

  createCollectible(type = 'strawberry') {
    const group = new THREE.Group();

    if (type === 'strawberry') {
      const berry = new THREE.Mesh(
        new THREE.ConeGeometry(0.36, 0.68, 14),
        this.pal.strawberryRed
      );
      berry.rotation.x = Math.PI;
      berry.position.y = 0.02;
      group.add(berry);

      const topDome = new THREE.Mesh(this.shared.sphereLow, this.pal.strawberryRed);
      topDome.scale.set(0.36, 0.26, 0.36);
      topDome.position.y = 0.32;
      group.add(topDome);

      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(this.shared.sphereLow, this.pal.grassMain);
        leaf.scale.set(0.18, 0.06, 0.09);
        leaf.position.set(Math.cos(a) * 0.18, 0.52, Math.sin(a) * 0.18);
        leaf.rotation.y = -a;
        group.add(leaf);
      }

      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        const seed = new THREE.Mesh(this.shared.sphereLow, this.pal.butterYellow);
        seed.scale.setScalar(0.038);
        seed.position.set(Math.cos(a) * 0.28, 0.06 + (s % 2) * 0.14, Math.sin(a) * 0.28);
        group.add(seed);
      }
    } else if (type === 'ribbon') {
      group.add(this.createRibbonMesh(1.1));
    } else if (type === 'heart') {
      group.add(new THREE.Mesh(this.shared.heartGeo, this.pal.pinkGloss));
    } else {
      const star = new THREE.Mesh(this.shared.starGeo, this.pal.butterYellow);
      star.scale.setScalar(1.15);
      group.add(star);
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
        const c = this.createFluffyCloud(0.65);
        c.position.set(x, 0.45, 0);
        group.add(c);
      }
      const blushL = new THREE.Mesh(this.shared.sphereLow, this.pal.blush);
      blushL.scale.set(0.18, 0.1, 0.08);
      blushL.position.set(-0.35, 0.55, 0.64);
      const blushR = blushL.clone();
      blushR.position.x = 0.35;
      group.add(blushL, blushR);
    } else if (variant === 'cakeFence') {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.62, 0.52),
        this.pal.biscuitLight
      );
      bar.position.y = 0.36;
      group.add(bar);

      const icing = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.12, 0.24, 0.6),
        this.pal.strawberryIcing
      );
      icing.position.y = 0.72;
      group.add(icing);

      const berryCount = laneSpan * 2 + 1;
      for (let i = 0; i < berryCount; i++) {
        const bx = (i - (berryCount - 1) / 2) * (width / berryCount);
        const top = new THREE.Mesh(this.shared.sphereLow, this.pal.strawberryRed);
        top.scale.set(0.14, 0.18, 0.14);
        top.position.set(bx, 0.94, 0);
        group.add(top);
      }
    } else {
      const mound = new THREE.Mesh(this.shared.sphereMed, this.pal.grassDark);
      mound.scale.set(width * 0.52, 0.78, 0.75);
      mound.position.y = 0.12;
      group.add(mound);

      const flowerMats = [this.pal.pinkGloss, this.pal.butterYellow, this.pal.creamBright, this.pal.lavenderIcing];
      for (let i = 0; i < laneSpan * 5; i++) {
        const fx = (i / (laneSpan * 5 - 1 || 1) - 0.5) * width * 0.85;
        const fy = 0.55 + Math.cos(fx * 1.1) * 0.24;
        const fz = (i % 2 === 0 ? 1 : -1) * 0.26;
        const fl = new THREE.Mesh(this.shared.sphereLow, flowerMats[i % flowerMats.length]);
        fl.scale.setScalar(0.14);
        fl.position.set(fx, fy, fz);
        group.add(fl);
      }
    }

    return group;
  }

  createSquatObstacle(variant = 'rainbowGate', laneSpan = 3) {
    const group = new THREE.Group();
    const halfSpan = laneSpan === 3 ? 3.55 : laneSpan * 1.15;

    const postGeo = new THREE.CylinderGeometry(0.18, 0.22, 2.7, 10);
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(postGeo, this.pal.creamBright);
      post.position.set(side * halfSpan, 1.35, 0);
      group.add(post);

      const cloudCap = new THREE.Mesh(this.shared.sphereLow, this.pal.cream);
      cloudCap.scale.set(0.45, 0.34, 0.45);
      cloudCap.position.set(side * halfSpan, 2.75, 0);
      group.add(cloudCap);
    }

    if (variant === 'rainbowGate') {
      const barColors = [this.pal.rainbow[0], this.pal.rainbow[2], this.pal.rainbow[3], this.pal.rainbow[5]];
      barColors.forEach((mat, idx) => {
        const beam = new THREE.Mesh(
          new THREE.BoxGeometry(halfSpan * 2, 0.24, 0.44),
          mat
        );
        beam.position.y = 1.55 + idx * 0.25;
        group.add(beam);
      });
    } else if (variant === 'ribbonGate') {
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(halfSpan * 2, 0.85, 0.26),
        this.pal.ribbonPink
      );
      banner.position.y = 1.9;
      group.add(banner);

      const trimTop = new THREE.Mesh(
        new THREE.BoxGeometry(halfSpan * 2, 0.1, 0.3),
        this.pal.creamBright
      );
      trimTop.position.y = 2.34;
      const trimBot = trimTop.clone();
      trimBot.position.y = 1.46;
      group.add(trimTop, trimBot);

      const bigBow = this.createRibbonMesh(1.55);
      bigBow.position.set(0, 1.9, 0.24);
      group.add(bigBow);
    } else {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, halfSpan * 2, 10),
        this.pal.chrome
      );
      beam.rotation.z = Math.PI / 2;
      beam.position.y = 2.05;
      group.add(beam);

      const ringCount = laneSpan === 3 ? 3 : 1;
      for (let i = 0; i < ringCount; i++) {
        const rx = ringCount === 3 ? LANE_X[i] : 0;
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.68, 0.08, 10, 24),
          this.pal.chrome
        );
        ring.position.set(rx, 1.95, 0);
        group.add(ring);

        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          const pearl = new THREE.Mesh(this.shared.sphereLow, this.pal.pearl);
          pearl.scale.setScalar(0.14);
          pearl.position.set(rx + Math.cos(a) * 0.68, 1.95 + Math.sin(a) * 0.68, 0);
          group.add(pearl);
        }
      }
    }

    return group;
  }

  createDodgeObstacle(variant = 'cottage') {
    const group = new THREE.Group();

    if (variant === 'cottage') {
      group.add(this.createPastelHouse(Math.random() > 0.5 ? 'mint' : 'strawberry', 0.96));
    } else if (variant === 'photobooth') {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.62, 2.55, 1.38),
        this.pal.photoboothRed
      );
      body.position.y = 1.28;
      group.add(body);

      const marquee = new THREE.Mesh(
        new THREE.BoxGeometry(1.76, 0.42, 1.48),
        this.pal.creamBright
      );
      marquee.position.y = 2.7;
      group.add(marquee);

      const heartSign = new THREE.Mesh(this.shared.heartGeo, this.pal.pinkGloss);
      heartSign.scale.setScalar(0.62);
      heartSign.position.set(0, 2.72, 0.78);
      group.add(heartSign);

      const curtain = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 1.75, 0.12),
        this.pal.berryDark
      );
      curtain.position.set(0, 0.96, 0.68);
      group.add(curtain);

      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.12, 0.16),
        this.pal.creamBright
      );
      frame.position.set(0, 1.88, 0.69);
      group.add(frame);
    } else {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.86, 0.94, 0.35, 14),
        this.pal.creamBright
      );
      base.position.y = 0.18;
      group.add(base);

      for (let i = 0; i < 4; i++) {
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.68, 0.5, 14),
          i % 2 === 0 ? this.pal.strawberryRoof : this.pal.creamBright
        );
        band.position.y = 0.6 + i * 0.5;
        group.add(band);
      }

      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.05, 0.88, 12),
        this.pal.lavenderIcing
      );
      roof.position.y = 2.8;
      group.add(roof);

      const star = new THREE.Mesh(this.shared.miniStarGeo, this.pal.butterYellow);
      star.position.y = 3.42;
      group.add(star);
    }

    return group;
  }
}
