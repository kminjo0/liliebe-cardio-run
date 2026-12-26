import * as THREE from 'three';
import { LANE_X, SEGMENT_LENGTH, TRACK_WIDTH } from './themes.js';

// Shared soft-clay / satin pastel materials for optimal iPad GPU performance
export function createPalette() {
  const clay = (hex, roughness = 0.74, metalness = 0.02, emissive = '#000000', emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({
      color: hex,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
    });

  const satin = (hex, roughness = 0.34, metalness = 0.06, emissive = '#000000', emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({
      color: hex,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
    });

  return {
    grassMain: clay('#A7D78C', 0.82),
    grassStripe: clay('#B7DB8E', 0.82),
    grassDark: clay('#95CB79', 0.82),
    biscuit: clay('#C99E76', 0.78),
    biscuitLight: clay('#DFBA93', 0.76),
    lavenderIcing: satin('#C69EE0', 0.35, 0.04, '#A475C8', 0.08),
    strawberryIcing: satin('#F696B8', 0.32, 0.04, '#E8739C', 0.08),
    cream: clay('#FFF5EB', 0.84),
    creamBright: clay('#FFFDFB', 0.78),
    berryDark: clay('#522330', 0.48),
    berryRose: satin('#D9738E', 0.42),
    strawberryRed: satin('#F25C7A', 0.24, 0.05, '#D43E60', 0.12),
    pinkGloss: satin('#FF7EA8', 0.22, 0.08, '#F26493', 0.14),
    ribbonPink: satin('#F58BB2', 0.36, 0.05, '#E26C98', 0.08),
    blush: clay('#FF9EBC', 0.8),
    skinCream: clay('#FFF0E6', 0.76),
    dressPink: clay('#FFD3E4', 0.76),
    mintRoof: clay('#9AE0C4', 0.72),
    strawberryRoof: clay('#F69BB9', 0.72),
    peachPastel: clay('#FBC197', 0.74),
    lavenderSoft: clay('#DFB8F2', 0.72),
    butterYellow: satin('#FFE17D', 0.32, 0.08, '#F2C550', 0.15),
    photoboothRed: satin('#DE4F64', 0.36, 0.06),
    windowGlow: new THREE.MeshStandardMaterial({
      color: '#FFF4C7',
      emissive: '#FFE18A',
      emissiveIntensity: 0.65,
      roughness: 0.35,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#F3EEFA',
      metalness: 0.86,
      roughness: 0.16,
      emissive: '#D8BFEF',
      emissiveIntensity: 0.18,
    }),
    pearl: new THREE.MeshStandardMaterial({
      color: '#FFF9FC',
      metalness: 0.25,
      roughness: 0.18,
      emissive: '#FFEAF5',
      emissiveIntensity: 0.22,
    }),
    rainbow: [
      satin('#FF99B6', 0.4, 0.04, '#FF7EA4', 0.12),
      satin('#FFC496', 0.4, 0.04, '#FFB074', 0.1),
      satin('#FFF099', 0.4, 0.04, '#FFE566', 0.1),
      satin('#A9E5B5', 0.4, 0.04, '#8CD89C', 0.1),
      satin('#B4D4FF', 0.4, 0.04, '#92BFFF', 0.1),
      satin('#D7B2F5', 0.4, 0.04, '#C291EC', 0.12),
    ],
    shadowBlob: new THREE.MeshBasicMaterial({
      color: '#6E4662',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  };
}

// Reusable Heart Shape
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

// Reusable 5-Point Star Geometry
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
      sphereMed: new THREE.SphereGeometry(1, 18, 14),
      cylLow: new THREE.CylinderGeometry(1, 1, 1, 12),
    };
  }

  /**
   * Cute chunky chibi Liliebe bunny-doll character with articulated limbs & squash-stretch rig
   */
  createPlayerCharacter() {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    // Soft contact shadow blob on grass
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.72, 20),
      this.pal.shadowBlob
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    root.add(shadow);

    // Legs (with chunky pastel boots)
    const makeLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.22, 0.44, 0);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 6, 10), this.pal.creamBright);
      leg.position.y = -0.14;
      pivot.add(leg);
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), this.pal.berryRose);
      shoe.scale.set(1.0, 0.72, 1.32);
      shoe.position.set(0, -0.32, 0.04);
      pivot.add(shoe);
      return pivot;
    };

    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);
    rig.add(leftLeg, rightLeg);

    // Plump Chibi Body / Pastel Dress
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.76;
    rig.add(torsoGroup);

    const dress = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.48, 0.62, 16),
      this.pal.dressPink
    );
    dress.position.y = 0.04;
    torsoGroup.add(dress);

    // Cream scalloped apron hem puffs
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const puff = new THREE.Mesh(this.shared.sphereLow, this.pal.creamBright);
      puff.scale.setScalar(0.11);
      puff.position.set(Math.cos(angle) * 0.42, -0.24, Math.sin(angle) * 0.42);
      torsoGroup.add(puff);
    }

    // Back coquette ribbon bow (super visible from behind in runner camera!)
    const backBow = this.createRibbonMesh(0.42);
    backBow.position.set(0, 0.06, 0.36);
    torsoGroup.add(backBow);

    // Tiny angel/pastel plush backpack
    const pack = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), this.pal.lavenderSoft);
    pack.scale.set(1.05, 1.0, 0.65);
    pack.position.set(0, 0.14, 0.28);
    torsoGroup.add(pack);

    // Arms
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.36, 0.22, 0);
      const sleeve = new THREE.Mesh(this.shared.sphereLow, this.pal.creamBright);
      sleeve.scale.setScalar(0.15);
      pivot.add(sleeve);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 10), this.pal.skinCream);
      arm.position.set(side * 0.05, -0.17, 0);
      arm.rotation.z = side * 0.25;
      pivot.add(arm);
      return pivot;
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    torsoGroup.add(leftArm, rightArm);

    // Chibi Head (oversized cute proportion!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.68, 0);
    torsoGroup.add(headGroup);

    const head = new THREE.Mesh(this.shared.sphereMed, this.pal.skinCream);
    head.scale.set(0.56, 0.52, 0.52);
    headGroup.add(head);

    // Soft pastel strawberry-cream hair bob
    const hair = new THREE.Mesh(this.shared.sphereMed, this.pal.strawberryIcing);
    hair.scale.set(0.6, 0.54, 0.57);
    hair.position.set(0, 0.07, 0.05);
    headGroup.add(hair);

    // Hair bangs / side tufts
    const leftTuft = new THREE.Mesh(this.shared.sphereLow, this.pal.strawberryIcing);
    leftTuft.scale.set(0.18, 0.24, 0.18);
    leftTuft.position.set(-0.46, -0.1, -0.12);
    const rightTuft = leftTuft.clone();
    rightTuft.position.x = 0.46;
    headGroup.add(leftTuft, rightTuft);

    // Face features (facing -Z forward, plus visible cheek glow on sides)
    const eyeGeo = new THREE.SphereGeometry(0.065, 10, 10);
    const leftEye = new THREE.Mesh(eyeGeo, this.pal.berryDark);
    leftEye.position.set(-0.18, -0.02, -0.47);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.18;
    headGroup.add(leftEye, rightEye);

    const blushL = new THREE.Mesh(this.shared.sphereLow, this.pal.blush);
    blushL.scale.set(0.12, 0.07, 0.06);
    blushL.position.set(-0.32, -0.1, -0.42);
    const blushR = blushL.clone();
    blushR.position.x = 0.32;
    headGroup.add(blushL, blushR);

    // Cute Liliebe Pastel Beret Hat
    const beret = new THREE.Mesh(this.shared.sphereMed, this.pal.creamBright);
    beret.scale.set(0.54, 0.23, 0.52);
    beret.position.set(0.04, 0.48, 0.02);
    beret.rotation.z = -0.12;
    headGroup.add(beret);

    const beretStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 8), this.pal.berryRose);
    beretStem.position.set(0.06, 0.68, 0.02);
    headGroup.add(beretStem);

    // Bouncy Bunny Ears sticking up gracefully from the beret!
    const earsGroup = new THREE.Group();
    earsGroup.position.set(0, 0.48, 0.02);
    headGroup.add(earsGroup);

    const makeEar = (side) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.22, 0, 0);
      earPivot.rotation.z = side * -0.22;
      earPivot.rotation.x = 0.15;

      const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.38, 6, 12), this.pal.creamBright);
      outer.position.y = 0.25;
      earPivot.add(outer);

      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.26, 4, 8), this.pal.pinkGloss);
      inner.position.set(0, 0.24, 0.055);
      earPivot.add(inner);

      return earPivot;
    };

    const leftEar = makeEar(-1);
    const rightEar = makeEar(1);
    earsGroup.add(leftEar, rightEar);

    // Little strawberry charm on right ear
    const earBerry = new THREE.Mesh(this.shared.sphereLow, this.pal.strawberryRed);
    earBerry.scale.set(0.09, 0.11, 0.09);
    earBerry.position.set(0.32, 0.14, 0.1);
    earsGroup.add(earBerry);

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
      leftLeg,
      rightLeg,
      backBow,
    };
  }

  /**
   * Floating Sky-Island 3-Lane Track Segment:
   * Matcha pastel grass + smooth lane dividers + biscuit edge + dripping lavender icing
   */
  createTrackSegment(index = 0) {
    const group = new THREE.Group();

    // Main matcha grass deck
    const topGeo = new THREE.BoxGeometry(TRACK_WIDTH, 0.36, SEGMENT_LENGTH);
    const grassMat = index % 2 === 0 ? this.pal.grassMain : this.pal.grassStripe;
    const topMesh = new THREE.Mesh(topGeo, grassMat);
    topMesh.position.y = -0.18;
    group.add(topMesh);

    // Soft rounded grass edge curbs
    const curbGeo = new THREE.CylinderGeometry(0.24, 0.24, SEGMENT_LENGTH, 10);
    curbGeo.rotateX(Math.PI / 2);
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(curbGeo, this.pal.grassDark);
      curb.position.set(side * (TRACK_WIDTH / 2), -0.14, 0);
      group.add(curb);
    }

    // Biscuit-caramel crust layer underneath grass
    const biscuitGeo = new THREE.BoxGeometry(TRACK_WIDTH - 0.15, 0.72, SEGMENT_LENGTH);
    const biscuitMesh = new THREE.Mesh(biscuitGeo, this.pal.biscuit);
    biscuitMesh.position.y = -0.7;
    group.add(biscuitMesh);

    // Tapered soft underside island keel
    const keelGeo = new THREE.BoxGeometry(TRACK_WIDTH - 1.5, 0.55, SEGMENT_LENGTH);
    const keelMesh = new THREE.Mesh(keelGeo, this.pal.biscuitLight);
    keelMesh.position.y = -1.28;
    group.add(keelMesh);

    // Delicate pastel cream lane divider dashes (between Left/Center & Center/Right)
    const dashGeo = new THREE.BoxGeometry(0.11, 0.03, 1.85);
    const dividerXs = [(LANE_X[0] + LANE_X[1]) / 2, (LANE_X[1] + LANE_X[2]) / 2];
    for (const dx of dividerXs) {
      for (let z = -SEGMENT_LENGTH / 2 + 2; z < SEGMENT_LENGTH / 2; z += 4) {
        const dash = new THREE.Mesh(dashGeo, this.pal.creamBright);
        dash.position.set(dx, 0.015, z);
        group.add(dash);
      }
    }

    // Dripping Lavender Icing (#C69EE0) along both sides!
    const dripSpacing = 1.6;
    for (const side of [-1, 1]) {
      // Continuous icing lip
      const lip = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.22, SEGMENT_LENGTH),
        this.pal.lavenderIcing
      );
      lip.position.set(side * (TRACK_WIDTH / 2 + 0.08), -0.34, 0);
      group.add(lip);

      for (let z = -SEGMENT_LENGTH / 2 + 0.8; z < SEGMENT_LENGTH / 2; z += dripSpacing) {
        const dripLen = 0.28 + ((Math.abs(Math.sin(z * 1.9 + side)) * 0.42));
        const drip = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.15, dripLen, 5, 8),
          this.pal.lavenderIcing
        );
        drip.position.set(side * (TRACK_WIDTH / 2 + 0.11), -0.45 - dripLen * 0.42, z);
        group.add(drip);
      }
    }

    // Soft floating cloud cushions tucked under the island
    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(this.shared.sphereLow, this.pal.cream);
      const sx = (i - 1) * 2.2;
      const sz = ((i * 5.1) % SEGMENT_LENGTH) - SEGMENT_LENGTH / 2 + 2;
      puff.scale.set(1.6, 0.72, 1.45);
      puff.position.set(sx, -1.7, sz);
      group.add(puff);
    }

    // Occasional cute tiny flowers on the grass borders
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

  /**
   * Fluffy 3D Cream Cloud (#FFF5EB)
   */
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

  /**
   * Lollipop pastel tree
   */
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

    // Cute tiny icing swirl band on lollipop tree
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.07, 8, 20),
      this.pal.creamBright
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.65;
    group.add(band);

    return group;
  }

  /**
   * Pastel Mini House (mint or strawberry pitched roof)
   */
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

    // Scalloped roof trim
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.14, 1.72),
      this.pal.cream
    );
    trim.position.y = 1.32;
    group.add(trim);

    // Arched biscuit door
    const door = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.24, 0.36, 5, 8),
      this.pal.biscuit
    );
    door.position.set(0, 0.34, 0.78);
    group.add(door);

    // Warm glowing circular windows
    const winGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12);
    winGeo.rotateX(Math.PI / 2);
    for (const sx of [-0.52, 0.52]) {
      const win = new THREE.Mesh(winGeo, this.pal.windowGlow);
      win.position.set(sx, 0.82, 0.78);
      group.add(win);
    }

    // Mini chimney
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.55, 0.28),
      this.pal.lavenderSoft
    );
    chimney.position.set(0.55, 2.0, -0.32);
    group.add(chimney);

    group.scale.setScalar(scale);
    return group;
  }

  /**
   * Mini Pink-and-White Striped Carousel (rotates softly!)
   */
  createMiniCarousel(scale = 1) {
    const group = new THREE.Group();

    // Base platform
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

    // Spinning part
    const spinner = new THREE.Group();
    group.add(spinner);

    // Center pole
    const centerPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 2.1, 12),
      this.pal.butterYellow
    );
    centerPole.position.y = 1.25;
    spinner.add(centerPole);

    // 6 pastel candy poles with cute round plush steeds/hearts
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

    // Striped Pink & White Canopy (alternating wedge cones/boxes)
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

    // Golden star topper
    const topper = new THREE.Mesh(this.shared.miniStarGeo, this.pal.butterYellow);
    topper.position.y = 1.15;
    canopyGroup.add(topper);

    group.scale.setScalar(scale);
    group.userData.spinner = spinner;
    return group;
  }

  /**
   * Pastel Rainbow Arch
   */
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

  /**
   * Glossy Pink Heart Hot Air Balloon
   */
  createHeartBalloon(scale = 1) {
    const group = new THREE.Group();
    const balloon = new THREE.Mesh(this.shared.balloonHeartGeo, this.pal.pinkGloss);
    balloon.position.y = 2.2;
    group.add(balloon);

    // Basket
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.34, 0.52, 12),
      this.pal.biscuit
    );
    basket.position.y = 0.25;
    group.add(basket);

    // Delicate ropes
    const ropeGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.15, 6);
    for (const [rx, rz] of [[-0.28, 0.2], [0.28, 0.2], [-0.28, -0.2], [0.28, -0.2]]) {
      const rope = new THREE.Mesh(ropeGeo, this.pal.cream);
      rope.position.set(rx, 0.9, rz);
      group.add(rope);
    }

    group.scale.setScalar(scale);
    return group;
  }

  /**
   * Floating Parallax Mini Island with cozy Liliebe diorama props
   */
  createSideIsland(variant = 0) {
    const group = new THREE.Group();

    // Floating rounded island base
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

    // Cloud collar around island bottom
    const cloud = this.createFluffyCloud(1.05);
    cloud.position.set(0, -1.25, 0.35);
    group.add(cloud);

    let spinner = null;
    const type = variant % 4;
    if (type === 0) {
      // Mint house + 2 lollipop trees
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
      // Rotating mini striped carousel + lollipop tree!
      const carousel = this.createMiniCarousel(0.95);
      carousel.position.set(0, 0.12, 0);
      spinner = carousel.userData.spinner;
      group.add(carousel);

      const t1 = this.createLollipopTree(this.pal.mintRoof);
      t1.position.set(1.8, 0.1, -0.8);
      t1.scale.setScalar(0.7);
      group.add(t1);
    } else if (type === 2) {
      // Strawberry house + pastel rainbow arch
      const house = this.createPastelHouse('strawberry', 0.9);
      house.position.set(0.35, 0.1, 0.15);
      house.rotation.y = -0.45;
      group.add(house);

      const rainbow = this.createRainbowArch(2.35, 0.1);
      rainbow.position.set(0, 0.15, -0.4);
      rainbow.rotation.y = 0.25;
      group.add(rainbow);
    } else {
      // Cozy grove of lollipop trees + floating heart balloon tethered nearby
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

  /**
   * Iconic Liliebe Sky Centerpiece:
   * Thin Chrome/Silver Orbital Rings with hanging Pearls & Stars + Distant Pastel Rainbow
   */
  createOrbitalBackdrop() {
    const group = new THREE.Group();

    // Primary chrome orbital ring
    const ring1Group = new THREE.Group();
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(22, 0.14, 12, 72),
      this.pal.chrome
    );
    ring1Group.add(ring1);

    // Hanging pearls & 3D stars around Ring 1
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

    // Secondary intersecting delicate chrome ring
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

    // Grand pastel horizon rainbow behind the orbital rings
    const grandRainbow = this.createRainbowArch(29, 0.55);
    grandRainbow.position.set(0, -10, -10);
    group.add(grandRainbow);

    group.userData.ring1 = ring1Group;
    group.userData.ring2 = ring2Group;
    return group;
  }

  /**
   * Reusable Coquette Pink Ribbon Bow
   */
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

  /**
   * Collectibles: strawberry | ribbon | heart | star
   */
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

      // Cute matcha calyx leaves
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(this.shared.sphereLow, this.pal.grassMain);
        leaf.scale.set(0.18, 0.06, 0.09);
        leaf.position.set(Math.cos(a) * 0.18, 0.52, Math.sin(a) * 0.18);
        leaf.rotation.y = -a;
        group.add(leaf);
      }

      // Tiny butter-cream seeds
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        const seed = new THREE.Mesh(this.shared.sphereLow, this.pal.butterYellow);
        seed.scale.setScalar(0.038);
        seed.position.set(Math.cos(a) * 0.28, 0.06 + (s % 2) * 0.14, Math.sin(a) * 0.28);
        group.add(seed);
      }
    } else if (type === 'ribbon') {
      const bow = this.createRibbonMesh(1.1);
      group.add(bow);
    } else if (type === 'heart') {
      const heart = new THREE.Mesh(this.shared.heartGeo, this.pal.pinkGloss);
      group.add(heart);
    } else {
      const star = new THREE.Mesh(this.shared.starGeo, this.pal.butterYellow);
      star.scale.setScalar(1.15);
      group.add(star);
    }

    return group;
  }

  /**
   * Jump Obstacles (Low barriers ~0.95m high, clearable by jumping or low-impact hands-up)
   * Variants: 'cloud' | 'cakeFence' | 'flowerMound'
   */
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
      // Cute pink blush pillows on front
      const blushL = new THREE.Mesh(this.shared.sphereLow, this.pal.blush);
      blushL.scale.set(0.18, 0.1, 0.08);
      blushL.position.set(-0.35, 0.55, 0.64);
      const blushR = blushL.clone();
      blushR.position.x = 0.35;
      group.add(blushL, blushR);
    } else if (variant === 'cakeFence') {
      // Biscuit base + strawberry icing top rail + mini strawberries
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
      // Mini flower mound
      const mound = new THREE.Mesh(this.shared.sphereMed, this.pal.grassDark);
      mound.scale.set(width * 0.52, 0.78, 0.75);
      mound.position.y = 0.12;
      group.add(mound);

      const flowerMats = [this.pal.pinkGloss, this.pal.butterYellow, this.pal.creamBright, this.pal.lavenderIcing];
      for (let i = 0; i < laneSpan * 5; i++) {
        const fx = ((i / (laneSpan * 5 - 1 || 1)) - 0.5) * width * 0.85;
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

  /**
   * Squat / Duck Obstacles (Overhead barriers with open clearance below y = 1.2)
   * Variants: 'rainbowGate' | 'ribbonGate' | 'pearlRing'
   */
  createSquatObstacle(variant = 'rainbowGate', laneSpan = 3) {
    const group = new THREE.Group();
    const halfSpan = laneSpan === 3 ? 3.55 : laneSpan * 1.15;

    // Two slender pastel side posts outside the tunnel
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
      // Overhead pastel rainbow beam + soft fringe at y ~ 1.45..2.8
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
      // Giant coquette pink ribbon banner stretched overhead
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
      // Floating chrome & pearl ring barrier hovering overhead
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

  /**
   * Lane Dodge Obstacles (Full-height single-lane blocker requiring left/right lane shift)
   * Variants: 'cottage' | 'photobooth' | 'carouselPillar'
   */
  createDodgeObstacle(variant = 'cottage') {
    const group = new THREE.Group();

    if (variant === 'cottage') {
      const house = this.createPastelHouse(Math.random() > 0.5 ? 'mint' : 'strawberry', 0.96);
      group.add(house);
    } else if (variant === 'photobooth') {
      // Retro red photobooth arch/booth!
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.62, 2.55, 1.38),
        this.pal.photoboothRed
      );
      body.position.y = 1.28;
      group.add(body);

      // Cream & red striped top marquee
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

      // Cozy curtain doorway
      const curtain = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 1.75, 0.12),
        this.pal.berryDark
      );
      curtain.position.set(0, 0.96, 0.68);
      group.add(curtain);

      // Cream trim frame around curtain
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.12, 0.16),
        this.pal.creamBright
      );
      frame.position.set(0, 1.88, 0.69);
      group.add(frame);
    } else {
      // Striped Pink-White Carousel Pillar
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
