import * as THREE from 'three';

const POOL_SIZE = 72;

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.group = new THREE.Group();
    scene.add(this.group);

    // Build small heart & star geometries once for pooled particles
    const starGeo = new THREE.OctahedronGeometry(0.14, 0);
    const puffGeo = new THREE.SphereGeometry(0.13, 8, 8);
    const colors = ['#FF8AB4', '#FFFDFB', '#FFE27A', '#D9A7F5', '#A9E5B5'];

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

    // Ambient floating sky sparkles
    this.skyCount = 110;
    const skyPositions = new Float32Array(this.skyCount * 3);
    this.skySeeds = new Float32Array(this.skyCount);
    for (let i = 0; i < this.skyCount; i++) {
      skyPositions[i * 3] = (Math.random() - 0.5) * 44;
      skyPositions[i * 3 + 1] = 1 + Math.random() * 18;
      skyPositions[i * 3 + 2] = -Math.random() * 75 + 6;
      this.skySeeds[i] = Math.random() * Math.PI * 2;
    }

    const skyGeo = new THREE.BufferGeometry();
    skyGeo.setAttribute('position', new THREE.BufferAttribute(skyPositions, 3));
    this.skyMat = new THREE.PointsMaterial({
      color: '#FFFFFF',
      size: 0.28,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.skyPoints = new THREE.Points(skyGeo, this.skyMat);
    scene.add(this.skyPoints);
  }

  setSkySparkleColor(hex) {
    this.skyMat.color.set(hex);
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
    const palette = [accentHex, '#FFFDFB', '#FFE27A', '#D9A7F5'];
    const v = new THREE.Vector3();
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 2.0 + Math.random() * 2.4;
      v.set(Math.cos(angle) * spd, 2.2 + Math.random() * 2.5, Math.sin(angle) * spd);
      this._spawn(pos, v, palette[i % palette.length], 0.55 + Math.random() * 0.2, 1.05, -4.5);
    }
  }

  emitSprintTrail(pos) {
    const palette = ['#FF94BA', '#FFE27A', '#D9A7F5', '#FFFDFB'];
    const v = new THREE.Vector3(
      (Math.random() - 0.5) * 1.1,
      0.7 + Math.random() * 1.0,
      2.6 + Math.random() * 1.8
    );
    const origin = pos.clone();
    origin.x += (Math.random() - 0.5) * 0.55;
    origin.y += 0.4 + Math.random() * 0.6;
    origin.z += 0.35;
    this._spawn(
      origin,
      v,
      palette[Math.floor(Math.random() * palette.length)],
      0.45,
      0.85,
      -0.8
    );
  }

  emitDustPuff(pos) {
    const v = new THREE.Vector3();
    for (let i = 0; i < 5; i++) {
      v.set((Math.random() - 0.5) * 2.2, 0.8 + Math.random() * 0.9, 1.2 + Math.random());
      this._spawn(pos, v, '#FFF5EB', 0.38, 0.8, -1.6);
    }
  }

  update(dt, time, worldSpeed) {
    // Active burst / trail particles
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

    // Drift ambient sparkles gently towards camera
    const posAttr = this.skyPoints.geometry.getAttribute('position');
    const arr = posAttr.array;
    const dz = Math.max(2.5, worldSpeed * 0.32) * dt;
    for (let i = 0; i < this.skyCount; i++) {
      const idx = i * 3;
      arr[idx + 2] += dz;
      arr[idx + 1] += Math.sin(time * 1.4 + this.skySeeds[i]) * dt * 0.35;
      if (arr[idx + 2] > 9) {
        arr[idx + 2] = -72 - Math.random() * 10;
        arr[idx] = (Math.random() - 0.5) * 44;
        arr[idx + 1] = 1.5 + Math.random() * 17;
      }
    }
    posAttr.needsUpdate = true;
  }
}
