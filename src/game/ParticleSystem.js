import * as THREE from 'three';

const POOL_SIZE = 72;

function createDotTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.88)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.group = new THREE.Group();
    scene.add(this.group);

    const starGeo = new THREE.OctahedronGeometry(0.14, 0);
    const puffGeo = new THREE.SphereGeometry(0.13, 8, 8);
    const colors = ['#FF7EA8', '#FFFDFB', '#FFE27A', '#C9A7FF', '#9FD8FF'];

    this.materials = colors.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity: 0.95,
        })
    );

    for (let i = 0; i < POOL_SIZE; i++) {
      const geo = i % 2 === 0 ? starGeo : puffGeo;
      const mat = this.materials[i % this.materials.length].clone();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.6,
        spin: 0,
        gravity: 0,
        active: false,
      });
    }

    const dotTex = createDotTexture();

    // Soft glowing Liliebe World floating sparkles (additive blending + pastel vertex colors!)
    this.skyCount = 160;
    const skyPositions = new Float32Array(this.skyCount * 3);
    const skyColors = new Float32Array(this.skyCount * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#FFB7D5'),
      new THREE.Color('#c9f5ff'),
      new THREE.Color('#fff0b3'),
    ];
    this.skySeeds = new Float32Array(this.skyCount);
    for (let i = 0; i < this.skyCount; i++) {
      skyPositions[i * 3] = (Math.random() - 0.5) * 44;
      skyPositions[i * 3 + 1] = -2 + Math.random() * 20;
      skyPositions[i * 3 + 2] = -Math.random() * 72 + 12;
      this.skySeeds[i] = Math.random() * Math.PI * 2;
      const col = palette[i % palette.length];
      skyColors.set([col.r, col.g, col.b], i * 3);
    }

    const skyGeo = new THREE.BufferGeometry();
    skyGeo.setAttribute('position', new THREE.BufferAttribute(skyPositions, 3));
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyColors, 3));
    this.skyMat = new THREE.PointsMaterial({
      size: 0.44,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.85,
    });
    this.skyPoints = new THREE.Points(skyGeo, this.skyMat);
    scene.add(this.skyPoints);

    // Night/Sunset Fireflies orbiting gently around the island & track
    this.ffCount = 56;
    const ffPos = new Float32Array(this.ffCount * 3);
    const ffCol = new Float32Array(this.ffCount * 3);
    const ffCols = [new THREE.Color('#fff7a8'), new THREE.Color('#ff9fd0'), new THREE.Color('#9ff6ff')];
    this.ffSeeds = [];
    for (let i = 0; i < this.ffCount; i++) {
      this.ffSeeds.push({
        a: Math.random() * Math.PI * 2,
        r: 2.5 + Math.random() * 7.5,
        y: 0.6 + Math.random() * 4.2,
        sp: 0.25 + Math.random() * 0.4,
      });
      const c = ffCols[i % ffCols.length];
      ffCol.set([c.r, c.g, c.b], i * 3);
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    ffGeo.setAttribute('color', new THREE.BufferAttribute(ffCol, 3));
    this.ffMat = new THREE.PointsMaterial({
      size: 0.36,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.28,
    });
    this.fireflies = new THREE.Points(ffGeo, this.ffMat);
    scene.add(this.fireflies);
  }

  setMoodOpacities(sparkleOpacity, fireflyOpacity) {
    this.baseSparkleOpacity = sparkleOpacity;
    this.ffMat.opacity = fireflyOpacity;
    this.fireflies.visible = fireflyOpacity > 0.02;
  }

  _spawn(pos, vel, colorHex, maxLife = 0.55, scale = 1, gravity = -3.2) {
    const p = this.particles.find((item) => !item.active);
    if (!p) return;
    p.active = true;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.vel.copy(vel);
    p.gravity = gravity;
    p.spin = (Math.random() - 0.5) * 8;
    p.mesh.visible = true;
    p.mesh.position.copy(pos);
    p.mesh.scale.setScalar(scale);
    p.mesh.material.color.set(colorHex);
    p.mesh.material.opacity = 1;
  }

  emitCollectBurst(pos, accentHex = '#FF7EA8') {
    const palette = [accentHex, '#FFFDFB', '#FFE27A', '#C9A7FF'];
    const v = new THREE.Vector3();
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 2.0 + Math.random() * 2.4;
      v.set(Math.cos(angle) * spd, 2.2 + Math.random() * 2.5, Math.sin(angle) * spd);
      this._spawn(pos, v, palette[i % palette.length], 0.55 + Math.random() * 0.2, 1.05, -4.5);
    }
  }

  emitSprintTrail(pos) {
    const palette = ['#FF94BA', '#FFE27A', '#C9A7FF', '#9FD8FF', '#FFFDFB'];
    const v = new THREE.Vector3(
      (Math.random() - 0.5) * 1.1,
      0.7 + Math.random() * 1.0,
      2.6 + Math.random() * 1.8
    );
    const origin = pos.clone();
    origin.x += (Math.random() - 0.5) * 0.55;
    origin.y += 0.4 + Math.random() * 0.6;
    origin.z += 0.35;
    this._spawn(origin, v, palette[Math.floor(Math.random() * palette.length)], 0.45, 0.85, -0.8);
  }

  emitDustPuff(pos) {
    const v = new THREE.Vector3();
    for (let i = 0; i < 5; i++) {
      v.set((Math.random() - 0.5) * 2.2, 0.8 + Math.random() * 0.9, 1.2 + Math.random());
      this._spawn(pos, v, '#FFF5F8', 0.38, 0.8, -1.6);
    }
  }

  update(dt, time, worldSpeed) {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.y += p.spin * dt;
      p.mesh.rotation.x += p.spin * 0.6 * dt;
      const ratio = p.life / p.maxLife;
      p.mesh.material.opacity = ratio;
      p.mesh.scale.setScalar(0.35 + ratio * 0.9);
    }

    // Soft glowing radial sparkles
    const posAttr = this.skyPoints.geometry.getAttribute('position');
    const arr = posAttr.array;
    const dz = Math.max(1.2, worldSpeed * 0.28) * dt;
    for (let i = 0; i < this.skyCount; i++) {
      const idx = i * 3;
      arr[idx + 2] += dz;
      arr[idx + 1] += Math.sin(time * 1.4 + this.skySeeds[i]) * dt * 0.3;
      if (arr[idx + 2] > 14) {
        arr[idx + 2] = -60 - Math.random() * 10;
        arr[idx] = (Math.random() - 0.5) * 44;
        arr[idx + 1] = -1 + Math.random() * 18;
      }
    }
    posAttr.needsUpdate = true;
    this.skyMat.opacity = (this.baseSparkleOpacity ?? 0.88) * (0.68 + Math.sin(time * 2.3) * 0.25);

    if (this.fireflies.visible) {
      const fp = this.fireflies.geometry.getAttribute('position');
      this.ffSeeds.forEach((s, i) => {
        s.a += dt * s.sp * 0.32;
        fp.setXYZ(
          i,
          Math.cos(s.a) * s.r + Math.sin(time * s.sp * 3 + i) * 0.4,
          s.y + Math.sin(time * s.sp * 2 + i) * 0.5,
          Math.sin(s.a) * s.r
        );
      });
      fp.needsUpdate = true;
    }
  }
}
