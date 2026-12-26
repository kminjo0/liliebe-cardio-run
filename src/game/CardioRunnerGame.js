import * as THREE from 'three';
import { LANE_X, SEGMENT_LENGTH, SKY_THEMES, WORKOUT_MODES } from './themes.js';
import { DioramaAssets } from './DioramaAssets.js';
import { ParticleSystem } from './ParticleSystem.js';

const SKY_VERT = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAG = `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uBottomColor;
  uniform float uStarOpacity;
  uniform float uAuroraOpacity;
  uniform float uTime;
  varying vec3 vWorldPosition;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.85 + 0.28, 0.0, 1.0);
    vec3 col = h < 0.5
      ? mix(uBottomColor, uMidColor, smoothstep(0.0, 0.5, h))
      : mix(uMidColor, uTopColor, smoothstep(0.5, 1.0, h));

    // Soft pastel rainbow aura for night / sunset
    float wave = sin(dir.x * 5.0 + uTime * 0.35) * 0.06;
    float band = smoothstep(0.18, 0.34, dir.y + wave) * (1.0 - smoothstep(0.34, 0.56, dir.y + wave));
    vec3 auraCol = mix(vec3(1.0, 0.72, 0.88), vec3(0.76, 0.92, 1.0), dir.x * 0.5 + 0.5);
    col += auraCol * band * uAuroraOpacity * 0.45;

    // Gentle round twinkling stars (spherical projection so stars stay crisp)
    if (uStarOpacity > 0.01 && dir.y > 0.04) {
      vec2 sph = vec2(atan(dir.z, dir.x) * 24.0, asin(clamp(dir.y, -1.0, 1.0)) * 24.0);
      vec2 cell = floor(sph);
      vec2 f = fract(sph) - 0.5;
      float r = hash(cell);
      if (r > 0.945) {
        float dist = length(f);
        float dotStar = smoothstep(0.16, 0.03, dist);
        float twinkle = 0.55 + 0.45 * sin(uTime * 3.2 + r * 60.0);
        col += vec3(1.0, 0.98, 0.94) * dotStar * twinkle * uStarOpacity * smoothstep(0.04, 0.22, dir.y);
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export class CardioRunnerGame {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.modeId = 'cardio';
    this.themeId = 'sunset';
    this.lowImpact = false;
    this.state = 'menu'; // 'menu' | 'calibrating' | 'countdown' | 'playing' | 'paused' | 'summary'

    this._initRenderer();
    this._initScene();
    this._initWorld();
    this._resetStats();

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.trailTimer = 0;
    this.hudTimer = 0;
    this.activeCueText = '';
    this.activeCueType = '';

    this._onResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._onResize);
    this._handleResize();

    this._rafId = null;
    this._loop = this._tick.bind(this);
    this._rafId = requestAnimationFrame(this._loop);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    // iPad 60fps optimization: cap pixel ratio at 1.5
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    const theme = SKY_THEMES[this.themeId];
    this.scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 220);
    this.camera.position.set(0, 4.3, 8.2);
    this.camera.lookAt(0, 1.5, -10);

    // Warm soft lighting (no harsh dark shadows)
    this.ambientLight = new THREE.AmbientLight(theme.ambientColor, theme.ambientIntensity);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(theme.sunColor, theme.sunIntensity);
    this.sunLight.position.set(...theme.sunPosition);
    this.scene.add(this.sunLight);

    // Subtle soft back-rim light for clay highlights
    this.rimLight = new THREE.DirectionalLight('#FFD9EE', 0.48);
    this.rimLight.position.set(-10, 10, -14);
    this.scene.add(this.rimLight);

    // Gradient Sky Dome
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color(theme.topColor) },
      uMidColor: { value: new THREE.Color(theme.midColor) },
      uBottomColor: { value: new THREE.Color(theme.bottomColor) },
      uStarOpacity: { value: theme.starOpacity },
      uAuroraOpacity: { value: theme.auroraOpacity },
      uTime: { value: 0 },
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(140, 24, 18),
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: this.skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    this.scene.add(skyDome);
  }

  _initWorld() {
    this.assets = new DioramaAssets();
    this.particles = new ParticleSystem(this.scene);

    // 1. Track segments (7 segments covering z = +16 to z = -96)
    this.segments = [];
    this.segmentCount = 7;
    for (let i = 0; i < this.segmentCount; i++) {
      const seg = this.assets.createTrackSegment(i);
      seg.position.z = SEGMENT_LENGTH - i * SEGMENT_LENGTH;
      this.scene.add(seg);
      this.segments.push(seg);
    }

    // 2. Floating Side Islands (parallax diorama)
    this.sideIslands = [];
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const island = this.assets.createSideIsland(i);
      const xOffset = side * (9.5 + (i % 3) * 3.4);
      const yOffset = -0.8 + Math.sin(i * 1.7) * 2.1;
      const zOffset = 6 - i * 11.5;
      island.position.set(xOffset, yOffset, zOffset);
      island.userData.baseY = yOffset;
      island.userData.bobPhase = i * 1.1;
      island.userData.side = side;
      this.scene.add(island);
      this.sideIslands.push(island);
    }

    // 3. Floating Background Clouds & Heart Hot-Air Balloons
    this.skyClouds = [];
    for (let i = 0; i < 14; i++) {
      const c = this.assets.createFluffyCloud(1.3 + (i % 3) * 0.55);
      const side = i % 2 === 0 ? -1 : 1;
      c.position.set(
        side * (7 + (i * 3.7) % 18),
        5.5 + (i % 4) * 2.4,
        -8 - i * 7.5
      );
      c.userData.baseY = c.position.y;
      c.userData.phase = i * 0.9;
      this.scene.add(c);
      this.skyClouds.push(c);
    }

    this.balloons = [];
    for (let i = 0; i < 3; i++) {
      const b = this.assets.createHeartBalloon(0.9 + i * 0.18);
      b.position.set(i === 1 ? 15 : -14 - i * 2, 7.5 + i * 2.2, -32 - i * 22);
      b.userData.baseY = b.position.y;
      b.userData.phase = i * 2.1;
      this.scene.add(b);
      this.balloons.push(b);
    }

    // 4. Liliebe Chrome Orbital Rings & Horizon Rainbow
    this.orbitalBackdrop = this.assets.createOrbitalBackdrop();
    this.orbitalBackdrop.position.set(0, 12.5, -78);
    this.scene.add(this.orbitalBackdrop);

    // 5. Player Character
    this.player = this.assets.createPlayerCharacter();
    this.player.root.position.set(0, 0, 0);
    this.scene.add(this.player.root);

    // Dynamic obstacle & collectible pools
    this.obstacles = [];
    this.collectibles = [];

    // Player physics & animation state
    this.playerLane = 1; // 0 = left, 1 = center, 2 = right
    this.playerX = 0;
    this.playerY = 0;
    this.playerVelY = 0;
    this.isJumping = false;
    this.isSquatting = false;
    this.squatTimer = 0;
    this.squatBlend = 0;
    this.squashY = 1;
    this.squashXZ = 1;
    this.invincibleTimer = 0;
    this.hitShake = 0;
    this.stamina = 0; // 0..100
    this.boostTimer = 0;
    this.externalCadence = 0; // 0..1 from pose tracker
  }

  _resetStats() {
    const mode = WORKOUT_MODES[this.modeId];
    this.score = 0;
    this.strawberries = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.jumpsCount = 0;
    this.squatsCount = 0;
    this.dodgesCount = 0;
    this.distance = 0;
    this.runElapsed = 0;
    this.lives = mode.lives;
    this.spawnTimer = 1.1;
    this.patternIndex = 0;
    this.hiitPhase = 'work';
    this.activeCueText = '';
    this.activeCueType = '';
  }

  setTheme(themeId) {
    const theme = SKY_THEMES[themeId];
    if (!theme) return;
    this.themeId = themeId;

    this.skyUniforms.uTopColor.value.set(theme.topColor);
    this.skyUniforms.uMidColor.value.set(theme.midColor);
    this.skyUniforms.uBottomColor.value.set(theme.bottomColor);
    this.skyUniforms.uStarOpacity.value = theme.starOpacity;
    this.skyUniforms.uAuroraOpacity.value = theme.auroraOpacity;

    this.scene.fog.color.set(theme.fogColor);
    this.scene.fog.near = theme.fogNear;
    this.scene.fog.far = theme.fogFar;

    this.ambientLight.color.set(theme.ambientColor);
    this.ambientLight.intensity = theme.ambientIntensity;
    this.hemiLight.color.set(theme.hemiSky);
    this.hemiLight.groundColor.set(theme.hemiGround);
    this.hemiLight.intensity = theme.hemiIntensity;
    this.sunLight.color.set(theme.sunColor);
    this.sunLight.intensity = theme.sunIntensity;
    this.sunLight.position.set(...theme.sunPosition);

    this.assets.pal.cream.color.set(theme.cloudTint);
    this.particles.setSkySparkleColor(theme.sparkleColor);
  }

  setMode(modeId) {
    if (!WORKOUT_MODES[modeId]) return;
    this.modeId = modeId;
    if (this.state !== 'playing') {
      this._resetStats();
    }
  }

  setLowImpact(enabled) {
    this.lowImpact = Boolean(enabled);
  }

  setState(nextState) {
    this.state = nextState;
    if (nextState === 'menu' || nextState === 'calibrating') {
      this._clearDynamicObjects();
      this._resetStats();
      this.playerLane = 1;
      this.playerY = 0;
      this.playerVelY = 0;
      this.isJumping = false;
      this.isSquatting = false;
      this.stamina = 0;
      this.boostTimer = 0;
    }
  }

  startRun() {
    this._clearDynamicObjects();
    this._resetStats();
    this.playerLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.playerVelY = 0;
    this.isJumping = false;
    this.isSquatting = false;
    this.squatTimer = 0;
    this.stamina = 15;
    this.boostTimer = 0;
    this.invincibleTimer = 0;
    this.state = 'playing';
    this.callbacks.onCoachEvent?.('start');
    this._emitHud(true);
  }

  pauseRun() {
    if (this.state === 'playing') {
      this.state = 'paused';
    }
  }

  resumeRun() {
    if (this.state === 'paused') {
      this.state = 'playing';
      this.clock.getDelta();
    }
  }

  finishRunEarly() {
    if (this.state === 'playing' || this.state === 'paused') {
      this._completeWorkout();
    }
  }

  // --- Controls (called by PoseTracker, Touch, or Keyboard) ---

  setTargetLane(laneIndex) {
    const clamped = Math.max(0, Math.min(2, laneIndex));
    if (clamped !== this.playerLane && this.state === 'playing') {
      this.playerLane = clamped;
      this.dodgesCount += 1;
      this.callbacks.onSoundEvent?.('lane');
    } else if (this.state !== 'playing') {
      this.playerLane = clamped;
    }
  }

  shiftLane(delta) {
    this.setTargetLane(this.playerLane + delta);
  }

  triggerJump(source = 'jump') {
    if (this.state !== 'playing') return;
    if (!this.isJumping && this.playerY <= 0.08) {
      this.isJumping = true;
      this.isSquatting = false;
      this.squatTimer = 0;
      this.playerVelY = 12.6;
      this.squashY = 1.28;
      this.squashXZ = 0.82;
      this.jumpsCount += 1;
      this.stamina = Math.min(100, this.stamina + 6);
      this.particles.emitDustPuff(new THREE.Vector3(this.playerX, 0.12, 0.1));
      this.callbacks.onSoundEvent?.('jump');
      if (this.jumpsCount % 3 === 1) {
        this.callbacks.onCoachEvent?.(source === 'hands' ? 'lowimpact_jump' : 'jump');
      }
    }
  }

  triggerSquat(holdDuration = 0.72) {
    if (this.state !== 'playing') return;
    const wasSquatting = this.isSquatting;
    this.isSquatting = true;
    this.squatTimer = Math.max(this.squatTimer, holdDuration);

    // Fast-drop if mid-air!
    if (this.isJumping && this.playerY > 0.1) {
      this.playerVelY = Math.min(this.playerVelY, -18);
    }

    if (!wasSquatting) {
      this.squatsCount += 1;
      this.squashY = 0.68;
      this.squashXZ = 1.22;
      this.stamina = Math.min(100, this.stamina + 7);
      this.particles.emitDustPuff(new THREE.Vector3(this.playerX, 0.1, 0.2));
      this.callbacks.onSoundEvent?.('squat');
      if (this.squatsCount % 2 === 1) {
        this.callbacks.onCoachEvent?.('squat');
      }
    }
  }

  setSquatHeld(held) {
    if (this.state !== 'playing') return;
    if (held) {
      this.triggerSquat(0.32);
    }
  }

  feedCadence(intensity01) {
    this.externalCadence = intensity01;
  }

  triggerManualBoost() {
    if (this.state !== 'playing') return;
    this.stamina = Math.min(100, this.stamina + 25);
  }

  // --- Spawning & World Management ---

  _clearDynamicObjects() {
    for (const obs of this.obstacles) {
      this.scene.remove(obs.mesh);
    }
    for (const col of this.collectibles) {
      this.scene.remove(col.mesh);
    }
    this.obstacles = [];
    this.collectibles = [];
    this._setCue('', '');
  }

  _spawnPattern() {
    const spawnZ = -68;
    const roll = Math.random();
    this.patternIndex += 1;

    // Cycle generously among jump, squat, and lane-dodge so cardio stays varied!
    if (roll < 0.34) {
      // JUMP obstacle (across all 3 lanes OR 2 lanes so player truly gets to jump!)
      const variants = ['cloud', 'cakeFence', 'flowerMound'];
      const variant = variants[this.patternIndex % variants.length];
      const fullWidth = Math.random() < 0.72;

      if (fullWidth) {
        const mesh = this.assets.createJumpObstacle(variant, 3);
        mesh.position.set(0, 0, spawnZ);
        this.scene.add(mesh);
        this.obstacles.push({
          type: 'jump',
          lanes: [0, 1, 2],
          mesh,
          z: spawnZ,
          hit: false,
          cleared: false,
        });
        // Arc of strawberries above the jump!
        const rewardLane = Math.floor(Math.random() * 3);
        this._spawnCollectibleArc(rewardLane, spawnZ, 'strawberry');
      } else {
        const openLane = Math.floor(Math.random() * 3);
        for (let l = 0; l < 3; l++) {
          if (l === openLane) continue;
          const mesh = this.assets.createJumpObstacle(variant, 1);
          mesh.position.set(LANE_X[l], 0, spawnZ);
          this.scene.add(mesh);
          this.obstacles.push({
            type: 'jump',
            lanes: [l],
            mesh,
            z: spawnZ,
            hit: false,
            cleared: false,
          });
        }
        this._spawnCollectibleArc(openLane, spawnZ, 'heart');
      }
    } else if (roll < 0.66) {
      // SQUAT / DUCK obstacle across all 3 lanes!
      const variants = ['rainbowGate', 'ribbonGate', 'pearlRing'];
      const variant = variants[this.patternIndex % variants.length];
      const mesh = this.assets.createSquatObstacle(variant, 3);
      mesh.position.set(0, 0, spawnZ);
      this.scene.add(mesh);
      this.obstacles.push({
        type: 'squat',
        lanes: [0, 1, 2],
        mesh,
        z: spawnZ,
        hit: false,
        cleared: false,
      });
      // Low collectible trail under the squat gate
      const lane = Math.floor(Math.random() * 3);
      for (let i = -1; i <= 1; i++) {
        this._spawnCollectible(lane, 0.52, spawnZ + i * 2.2, i === 0 ? 'ribbon' : 'strawberry');
      }
    } else {
      // LANE DODGE obstacle (1 or 2 tall pastel blockers, always leaving >= 1 safe lane!)
      const variants = ['cottage', 'photobooth', 'carouselPillar'];
      const safeLane = Math.floor(Math.random() * 3);
      const blockCount = Math.random() < 0.65 ? 2 : 1;
      const blockedLanes = [0, 1, 2].filter((l) => l !== safeLane);
      const chosenBlocked = blockCount === 2 ? blockedLanes : [blockedLanes[Math.floor(Math.random() * blockedLanes.length)]];

      for (const l of chosenBlocked) {
        const variant = variants[(this.patternIndex + l) % variants.length];
        const mesh = this.assets.createDodgeObstacle(variant);
        mesh.position.set(LANE_X[l], 0, spawnZ);
        this.scene.add(mesh);
        this.obstacles.push({
          type: 'dodge',
          lanes: [l],
          safeLane,
          mesh,
          z: spawnZ,
          hit: false,
          cleared: false,
        });
      }

      // Guide trail of strawberries & stars along the safe lane!
      for (let i = -2; i <= 2; i++) {
        this._spawnCollectible(
          safeLane,
          0.95,
          spawnZ + i * 2.1,
          i === 0 ? 'star' : 'strawberry'
        );
      }
    }
  }

  _spawnCollectibleArc(lane, centerZ, type) {
    const heights = [0.95, 1.85, 2.35, 1.85, 0.95];
    for (let i = 0; i < heights.length; i++) {
      const z = centerZ + (i - 2) * 1.9;
      this._spawnCollectible(lane, heights[i], z, i === 2 ? 'heart' : type);
    }
  }

  _spawnCollectible(lane, y, z, type) {
    const mesh = this.assets.createCollectible(type);
    mesh.position.set(LANE_X[lane], y, z);
    this.scene.add(mesh);
    this.collectibles.push({
      type,
      lane,
      baseY: y,
      mesh,
      z,
      collected: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // --- Main Loop ---

  _getCurrentSpeed() {
    if (this.state !== 'playing') return 6.2; // Cozy idle cruise in menu/calibration
    const mode = WORKOUT_MODES[this.modeId];
    let progress = mode.durationSec > 0
      ? Math.min(1, this.runElapsed / mode.durationSec)
      : Math.min(1, this.runElapsed / 300);

    let speed = mode.baseSpeed + (mode.maxSpeed - mode.baseSpeed) * progress;

    // HIIT interval modulation
    if (mode.hiit) {
      const cycle = mode.hiitWorkSec + mode.hiitRestSec;
      const inCycle = this.runElapsed % cycle;
      const nextPhase = inCycle < mode.hiitWorkSec ? 'work' : 'rest';
      if (nextPhase !== this.hiitPhase) {
        this.hiitPhase = nextPhase;
        this.callbacks.onCoachEvent?.(nextPhase === 'work' ? 'hiit_work' : 'hiit_rest');
      }
      speed *= nextPhase === 'work' ? 1.12 : 0.82;
    }

    // Sparkle boost speed bonus
    if (this.boostTimer > 0) {
      speed *= 1.24;
    }
    return speed;
  }

  _tick() {
    this._rafId = requestAnimationFrame(this._loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    this.skyUniforms.uTime.value = this.elapsed;

    const paused = this.state === 'paused';
    const worldSpeed = paused ? 0 : this._getCurrentSpeed();

    if (!paused) {
      this._updateScenery(dt, worldSpeed);
      this._updatePlayer(dt, worldSpeed);

      if (this.state === 'playing') {
        this._updateGameplay(dt, worldSpeed);
      }

      this.particles.update(dt, this.elapsed, worldSpeed);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _updateScenery(dt, worldSpeed) {
    // Scroll track segments seamlessly
    for (const seg of this.segments) {
      seg.position.z += worldSpeed * dt;
      if (seg.position.z > SEGMENT_LENGTH * 1.5) {
        seg.position.z -= this.segmentCount * SEGMENT_LENGTH;
      }
    }

    // Parallax floating islands
    const islandSpeed = worldSpeed * 0.56;
    for (const isl of this.sideIslands) {
      isl.position.z += islandSpeed * dt;
      isl.position.y = isl.userData.baseY + Math.sin(this.elapsed * 0.9 + isl.userData.bobPhase) * 0.45;
      if (isl.userData.spinner) {
        isl.userData.spinner.rotation.y += dt * 0.9;
      }
      if (isl.position.z > 18) {
        isl.position.z -= 115;
      }
    }

    // Drifting cream clouds
    const cloudSpeed = worldSpeed * 0.25;
    for (const c of this.skyClouds) {
      c.position.z += cloudSpeed * dt;
      c.position.y = c.userData.baseY + Math.sin(this.elapsed * 0.6 + c.userData.phase) * 0.35;
      if (c.position.z > 16) {
        c.position.z -= 108;
      }
    }

    // Floating heart hot air balloons
    for (const b of this.balloons) {
      b.position.y = b.userData.baseY + Math.sin(this.elapsed * 0.75 + b.userData.phase) * 0.9;
      b.rotation.y = Math.sin(this.elapsed * 0.4 + b.userData.phase) * 0.25;
    }

    // Slowly spinning chrome orbital rings in sky
    if (this.orbitalBackdrop) {
      this.orbitalBackdrop.userData.ring1.rotation.z += dt * 0.14;
      this.orbitalBackdrop.userData.ring2.rotation.z -= dt * 0.19;
    }
  }

  _updatePlayer(dt, worldSpeed) {
    // Smooth lane horizontal glide + cute banking tilt
    const targetX = LANE_X[this.playerLane];
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.lerp(this.playerX, targetX, Math.min(1, dt * 13));
    const vx = (this.playerX - prevX) / Math.max(dt, 0.001);

    // Vertical jump arc
    if (this.isJumping || this.playerY > 0) {
      this.playerVelY -= 31.5 * dt;
      this.playerY += this.playerVelY * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVelY = 0;
        this.isJumping = false;
        // Landing squash!
        this.squashY = 0.76;
        this.squashXZ = 1.2;
        this.particles.emitDustPuff(new THREE.Vector3(this.playerX, 0.08, 0.15));
      }
    }

    // Squat timer & smooth crouch blend
    if (this.squatTimer > 0) {
      this.squatTimer -= dt;
      if (this.squatTimer <= 0) {
        this.isSquatting = false;
      }
    }
    this.squatBlend = THREE.MathUtils.lerp(
      this.squatBlend,
      this.isSquatting ? 1 : 0,
      Math.min(1, dt * 14)
    );

    // Recover elastic squash-and-stretch
    this.squashY = THREE.MathUtils.lerp(this.squashY, 1, Math.min(1, dt * 10));
    this.squashXZ = THREE.MathUtils.lerp(this.squashXZ, 1, Math.min(1, dt * 10));

    // Apply position
    this.player.root.position.set(this.playerX, 0, 0);

    // Rhythmic bouncy run cycle
    const strideFreq = 7.5 + worldSpeed * 0.34;
    const stride = this.elapsed * strideFreq;
    const runBounce = this.isJumping ? 0 : Math.abs(Math.sin(stride)) * 0.19 * (1 - this.squatBlend * 0.7);

    this.player.rig.position.y = this.playerY + runBounce - this.squatBlend * 0.32;

    // Combine elastic squash-stretch + squat crouch
    const finalScaleY = this.squashY * (1 - this.squatBlend * 0.44);
    const finalScaleXZ = this.squashXZ * (1 + this.squatBlend * 0.22);
    this.player.rig.scale.set(finalScaleXZ, finalScaleY, finalScaleXZ);

    // Cute banking lean when changing lanes & forward tuck when squatting
    this.player.rig.rotation.z = THREE.MathUtils.clamp(-vx * 0.032, -0.28, 0.28);
    this.player.rig.rotation.x = this.squatBlend * 0.42 + (this.isJumping ? -0.14 : 0.08);

    // Limb & bunny ear bounce
    const swing = this.isJumping ? 0.55 : Math.sin(stride) * 0.65 * (1 - this.squatBlend * 0.6);
    this.player.leftLeg.rotation.x = swing;
    this.player.rightLeg.rotation.x = -swing;
    this.player.leftArm.rotation.x = -swing * 0.85;
    this.player.rightArm.rotation.x = swing * 0.85;
    this.player.leftEar.rotation.x = 0.18 + Math.sin(stride * 2) * 0.14 + this.squatBlend * 0.45;
    this.player.rightEar.rotation.x = 0.18 + Math.cos(stride * 2) * 0.14 + this.squatBlend * 0.45;

    // Shadow shrinks softly when jumping high
    const shadowScale = Math.max(0.45, 1 - this.playerY * 0.16);
    this.player.shadow.scale.setScalar(shadowScale);
    this.player.shadow.material.opacity = 0.24 * shadowScale;

    // Gentle invincibility shimmer after a bump
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
      this.player.rig.visible = Math.floor(this.invincibleTimer * 16) % 2 === 0;
    } else {
      this.player.rig.visible = true;
    }

    // Sparkle trail when Boost or High Combo is active!
    if (this.state === 'playing' && (this.boostTimer > 0 || this.combo >= 8)) {
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = this.boostTimer > 0 ? 0.04 : 0.09;
        this.particles.emitSprintTrail(
          new THREE.Vector3(this.playerX, this.playerY, 0.25)
        );
      }
    }

    // Smooth camera follow + slight FOV zoom on Sparkle Boost + gentle bump shake
    if (this.hitShake > 0) {
      this.hitShake = Math.max(0, this.hitShake - dt * 3.5);
    }
    const shakeX = Math.sin(this.elapsed * 45) * this.hitShake * 0.18;
    const shakeY = Math.cos(this.elapsed * 38) * this.hitShake * 0.12;
    const camTargetX = this.playerX * 0.36 + shakeX;
    const camTargetY = 4.25 + this.playerY * 0.18 + shakeY;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camTargetX, Math.min(1, dt * 6));
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, camTargetY, Math.min(1, dt * 6));

    const baseFov = this._isPortrait ? 68 : 55;
    const targetFov = baseFov + (this.boostTimer > 0 ? 6 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 5));
      this.camera.updateProjectionMatrix();
    }
    this.camera.lookAt(this.playerX * 0.22, 1.55, -10);
  }

  _updateGameplay(dt, worldSpeed) {
    const mode = WORKOUT_MODES[this.modeId];
    this.runElapsed += dt;
    this.distance += worldSpeed * dt;
    this.score += worldSpeed * dt * (this.boostTimer > 0 ? 2.4 : 1.1);

    // Check timed workout completion
    if (mode.durationSec > 0 && this.runElapsed >= mode.durationSec) {
      this._completeWorkout();
      return;
    }

    // Stamina & Sparkle Boost (fed by running in place / cadence + collectibles)
    if (this.boostTimer > 0) {
      this.boostTimer -= dt;
      this.stamina = Math.max(0, (this.boostTimer / 6.0) * 100);
    } else {
      if (this.externalCadence > 0.15) {
        this.stamina = Math.min(100, this.stamina + this.externalCadence * 24 * dt);
      } else {
        this.stamina = Math.max(0, this.stamina - 3.5 * dt);
      }
      if (this.stamina >= 100) {
        this.boostTimer = 6.0;
        this.callbacks.onSoundEvent?.('boost');
        this.callbacks.onCoachEvent?.('boost');
      }
    }

    // Spawner
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._spawnPattern();
      const progress = Math.min(1, this.runElapsed / 240);
      const baseInt = THREE.MathUtils.lerp(mode.spawnInterval, mode.minSpawnInterval, progress);
      this.spawnTimer = baseInt * (0.9 + Math.random() * 0.22);
    }

    // Update obstacles, check collisions, and compute nearest upcoming 2m cue
    let upcomingCue = null;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.z += worldSpeed * dt;
      obs.mesh.position.z = obs.z;

      // Early cue window: 1.5s to 0.2s ahead
      const timeToImpact = -obs.z / Math.max(worldSpeed, 1);
      if (!obs.hit && timeToImpact > 0.12 && timeToImpact < 1.55) {
        if (!upcomingCue || obs.z > upcomingCue.z) {
          upcomingCue = obs;
        }
      }

      // Collision window around player z = 0
      if (!obs.hit && obs.z > -0.82 && obs.z < 0.78) {
        const inLane = obs.lanes.includes(this.playerLane);
        if (inLane) {
          let safe = false;
          if (obs.type === 'jump' && this.playerY > 0.72) safe = true;
          if (obs.type === 'squat' && (this.isSquatting || this.squatBlend > 0.42)) safe = true;

          if (!safe && this.invincibleTimer <= 0) {
            obs.hit = true;
            this._handleObstacleHit();
          }
        }
      }

      // Successful clear bonus!
      if (!obs.cleared && !obs.hit && obs.z > 0.95) {
        obs.cleared = true;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 30 + Math.min(this.combo, 20) * 5;
        if (this.combo === 6 || this.combo === 12 || this.combo === 20) {
          this.callbacks.onCoachEvent?.('combo');
        }
      }

      // Clean up passed obstacles
      if (obs.z > 12) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Update big 2-meter action cue badge
    if (upcomingCue) {
      if (upcomingCue.type === 'jump') {
        this._setCue(
          this.lowImpact ? 'ANGKAT TANGAN! ✨' : 'LOMPAT! ✨',
          'jump'
        );
      } else if (upcomingCue.type === 'squat') {
        this._setCue('SQUAT! 🍓', 'squat');
      } else if (upcomingCue.type === 'dodge') {
        const safe = upcomingCue.safeLane;
        if (safe < this.playerLane) this._setCue('← GESER KIRI!', 'left');
        else if (safe > this.playerLane) this._setCue('GESER KANAN! →', 'right');
        else this._setCue('TAHAN JALUR! ♡', 'stay');
      }
    } else {
      this._setCue('', '');
    }

    // Update collectibles
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const col = this.collectibles[i];
      col.z += worldSpeed * dt;
      col.mesh.position.z = col.z;
      col.mesh.position.y = col.baseY + Math.sin(this.elapsed * 4 + col.phase) * 0.14;
      col.mesh.rotation.y += dt * 2.4;

      if (!col.collected && Math.abs(col.z) < 1.1) {
        const dx = Math.abs(this.playerX - LANE_X[col.lane]);
        const playerCenterY = this.playerY + (this.isSquatting ? 0.55 : 0.95);
        const dy = Math.abs(playerCenterY - col.mesh.position.y);
        if (dx < 1.08 && dy < 1.25) {
          col.collected = true;
          this._handleCollect(col);
        }
      }

      if (col.collected || col.z > 10) {
        this.scene.remove(col.mesh);
        this.collectibles.splice(i, 1);
      }
    }

    // Throttled HUD updates (~12 Hz)
    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.085;
      this._emitHud(false);
    }
  }

  _handleCollect(col) {
    const mult = this.boostTimer > 0 ? 2 : 1;
    if (col.type === 'strawberry') {
      this.strawberries += 1;
      this.score += 50 * mult;
      this.stamina = Math.min(100, this.stamina + 8);
      this.particles.emitCollectBurst(col.mesh.position, '#F25C7A');
      this.callbacks.onSoundEvent?.('strawberry');
    } else if (col.type === 'heart') {
      this.score += 90 * mult;
      this.stamina = Math.min(100, this.stamina + 16);
      this.particles.emitCollectBurst(col.mesh.position, '#FF7EA8');
      this.callbacks.onSoundEvent?.('sparkle');
    } else if (col.type === 'ribbon') {
      this.score += 80 * mult;
      this.stamina = Math.min(100, this.stamina + 12);
      this.particles.emitCollectBurst(col.mesh.position, '#F58BB2');
      this.callbacks.onSoundEvent?.('sparkle');
    } else {
      this.score += 120 * mult;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.stamina = Math.min(100, this.stamina + 14);
      this.particles.emitCollectBurst(col.mesh.position, '#FFE17D');
      this.callbacks.onSoundEvent?.('sparkle');
    }
  }

  _handleObstacleHit() {
    this.combo = 0;
    this.invincibleTimer = 1.35;
    this.hitShake = 1.0;
    this.squashY = 0.72;
    this.squashXZ = 1.28;
    this.callbacks.onSoundEvent?.('bonk');
    this.callbacks.onCoachEvent?.('hit');

    if (Number.isFinite(this.lives)) {
      this.lives = Math.max(0, this.lives - 1);
      this._emitHud(true);
      if (this.lives <= 0) {
        this._completeWorkout();
      }
    }
  }

  _setCue(text, type) {
    if (text !== this.activeCueText || type !== this.activeCueType) {
      this.activeCueText = text;
      this.activeCueType = type;
      this.callbacks.onCueChange?.(text, type);
    }
  }

  _emitHud(force = false) {
    const mode = WORKOUT_MODES[this.modeId];
    const remainingSec = mode.durationSec > 0 ? Math.max(0, mode.durationSec - this.runElapsed) : this.runElapsed;
    this.callbacks.onHudUpdate?.({
      score: Math.floor(this.score),
      strawberries: this.strawberries,
      combo: this.combo,
      stamina: Math.round(this.stamina),
      isBoosting: this.boostTimer > 0,
      lives: this.lives,
      remainingSec,
      isCountdownTimer: mode.durationSec > 0,
      hiitPhase: mode.hiit ? this.hiitPhase : null,
      force,
    });
  }

  _completeWorkout() {
    this.state = 'summary';
    this._setCue('', '');
    // Realistic cardio calorie estimate (duration + jumps + squats + movement)
    const durationMin = this.runElapsed / 60;
    const estCalories = Math.max(
      1,
      Math.round(durationMin * 6.2 + this.jumpsCount * 0.45 + this.squatsCount * 0.55 + this.dodgesCount * 0.12)
    );

    const summary = {
      modeLabel: WORKOUT_MODES[this.modeId].label,
      durationSec: Math.round(this.runElapsed),
      jumps: this.jumpsCount,
      squats: this.squatsCount,
      strawberries: this.strawberries,
      score: Math.floor(this.score),
      maxCombo: this.maxCombo,
      calories: estCalories,
    };

    this.callbacks.onSoundEvent?.('finish');
    this.callbacks.onCoachEvent?.('finish');
    this.callbacks.onWorkoutComplete?.(summary);
  }

  _handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this._isPortrait = h > w;
    this.camera.aspect = w / h;
    this.camera.fov = this._isPortrait ? 68 : 55;
    this.camera.position.z = this._isPortrait ? 9.6 : 8.2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
