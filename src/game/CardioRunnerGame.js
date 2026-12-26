import * as THREE from 'three';
import {
  DURATION_PRESETS,
  INTENSITY_PRESETS,
  LANE_X,
  SEGMENT_LENGTH,
  SKY_THEMES,
} from './themes.js';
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

    float wave = sin(dir.x * 5.0 + uTime * 0.35) * 0.06;
    float band = smoothstep(0.18, 0.34, dir.y + wave) * (1.0 - smoothstep(0.34, 0.56, dir.y + wave));
    vec3 auraCol = mix(vec3(1.0, 0.72, 0.88), vec3(0.76, 0.92, 1.0), dir.x * 0.5 + 0.5);
    col += auraCol * band * uAuroraOpacity * 0.45;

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

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class CardioRunnerGame {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.durationId = '5m';
    this.intensityId = 'chill';
    this.themeId = 'sunset';
    this.lowImpact = false;
    this.state = 'menu'; // 'menu' | 'transitioning' | 'calibrating' | 'countdown' | 'playing' | 'paused' | 'summary'

    // Interactive orbit for 3D Floating Island intro
    this.introYaw = 0;
    this.introTargetYaw = 0;
    this.introPitch = 0.16;
    this.introTargetPitch = 0.16;
    this.isDraggingIsland = false;
    this.dragLastX = 0;
    this.dragLastY = 0;

    // Cinematic camera swoop state
    this.transitionProgress = 0;
    this.transitionDuration = 1.15;
    this.transitionStartPos = new THREE.Vector3();
    this.transitionStartLook = new THREE.Vector3();
    this.transitionOnDone = null;

    // Spring physics for bunny ears & stumble wobble
    this.earVelL = 0;
    this.earVelR = 0;
    this.earAngleL = 0.14;
    this.earAngleR = 0.14;
    this.stumbleTimer = 0;
    this.niceJobTimer = 0;

    this._initRenderer();
    this._initScene();
    this._initWorld();
    this._initIntroOrbit();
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
    // Crisp Retina iPad rendering capped at 2.0 to prevent overheating
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    const theme = SKY_THEMES[this.themeId];
    this.scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);

    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 240);
    this.camera.position.set(0, 4.4, 13.5);
    this.camera.lookAt(0, 0.7, 0);

    // Warm soft clay lighting + dreamy back-rim light
    this.ambientLight = new THREE.AmbientLight(theme.ambientColor, theme.ambientIntensity);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(theme.sunColor, theme.sunIntensity);
    this.sunLight.position.set(...theme.sunPosition);
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(theme.rimColor, 0.56);
    this.rimLight.position.set(-10, 11, -12);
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
      new THREE.SphereGeometry(150, 24, 18),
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

    // --- A. 3D Floating Island Intro Group ---
    this.introIsland = this.assets.createIntroFloatingIsland();
    this.introIsland.position.set(0, 0, 0);
    this.scene.add(this.introIsland);

    // --- B. Endless Runner Track & Parallax Group (hidden during intro, revealed on transition) ---
    this.runnerWorldGroup = new THREE.Group();
    this.runnerWorldGroup.visible = false;
    this.scene.add(this.runnerWorldGroup);

    this.segments = [];
    this.segmentCount = 7;
    for (let i = 0; i < this.segmentCount; i++) {
      const seg = this.assets.createTrackSegment(i);
      seg.position.z = SEGMENT_LENGTH - i * SEGMENT_LENGTH;
      this.runnerWorldGroup.add(seg);
      this.segments.push(seg);
    }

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
      this.runnerWorldGroup.add(island);
      this.sideIslands.push(island);
    }

    this.skyClouds = [];
    for (let i = 0; i < 14; i++) {
      const c = this.assets.createFluffyCloud(1.3 + (i % 3) * 0.55);
      const side = i % 2 === 0 ? -1 : 1;
      c.position.set(
        side * (7 + ((i * 3.7) % 18)),
        5.5 + (i % 4) * 2.4,
        -8 - i * 7.5
      );
      c.userData.baseY = c.position.y;
      c.userData.phase = i * 0.9;
      this.runnerWorldGroup.add(c);
      this.skyClouds.push(c);
    }

    this.balloons = [];
    for (let i = 0; i < 3; i++) {
      const b = this.assets.createHeartBalloon(0.9 + i * 0.18);
      b.position.set(i === 1 ? 15 : -14 - i * 2, 7.5 + i * 2.2, -32 - i * 22);
      b.userData.baseY = b.position.y;
      b.userData.phase = i * 2.1;
      this.runnerWorldGroup.add(b);
      this.balloons.push(b);
    }

    // Shared Orbital Backdrop (gorgeous in both intro & run!)
    this.orbitalBackdrop = this.assets.createOrbitalBackdrop();
    this.orbitalBackdrop.position.set(0, 12.5, -78);
    this.scene.add(this.orbitalBackdrop);

    // --- C. Upgraded 3D Bunny-Hoodie Character ---
    this.player = this.assets.createPlayerCharacter();
    this.player.root.position.set(0, 0, 0.15);
    this.player.root.rotation.y = Math.PI; // Facing camera on Floating Island intro!
    this.scene.add(this.player.root);

    this.obstacles = [];
    this.collectibles = [];

    this.playerLane = 1;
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
    this.stamina = 0;
    this.boostTimer = 0;
    this.externalCadence = 0;
  }

  _initIntroOrbit() {
    const startDrag = (clientX, clientY) => {
      if (this.state !== 'menu') return;
      this.isDraggingIsland = true;
      this.dragLastX = clientX;
      this.dragLastY = clientY;
    };
    const moveDrag = (clientX, clientY) => {
      if (!this.isDraggingIsland || this.state !== 'menu') return;
      const dx = clientX - this.dragLastX;
      const dy = clientY - this.dragLastY;
      this.dragLastX = clientX;
      this.dragLastY = clientY;
      this.introTargetYaw = THREE.MathUtils.clamp(this.introTargetYaw - dx * 0.0065, -0.95, 0.95);
      this.introTargetPitch = THREE.MathUtils.clamp(this.introTargetPitch + dy * 0.004, 0.04, 0.42);
    };
    const endDrag = () => {
      this.isDraggingIsland = false;
    };

    this.canvas.addEventListener('pointerdown', (e) => startDrag(e.clientX, e.clientY));
    window.addEventListener('pointermove', (e) => moveDrag(e.clientX, e.clientY));
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  _getModeConfig() {
    const dur = DURATION_PRESETS[this.durationId] || DURATION_PRESETS['5m'];
    const inten = INTENSITY_PRESETS[this.intensityId] || INTENSITY_PRESETS.chill;
    return {
      ...inten,
      durationSec: dur.durationSec,
      durationLabel: dur.label,
      lives: dur.lives,
      modeSummaryLabel: `${dur.label} • ${inten.label}`,
    };
  }

  _resetStats() {
    const mode = this._getModeConfig();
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
    this.niceJobTimer = 0;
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
    this.rimLight.color.set(theme.rimColor);

    this.assets.pal.cream.color.set(theme.cloudTint);
    this.particles.setSkySparkleColor(theme.sparkleColor);
  }

  setDuration(durationId) {
    if (!DURATION_PRESETS[durationId]) return;
    this.durationId = durationId;
    if (this.state !== 'playing') this._resetStats();
  }

  setIntensity(intensityId) {
    if (!INTENSITY_PRESETS[intensityId]) return;
    this.intensityId = intensityId;
    if (this.state !== 'playing') this._resetStats();
  }

  setLowImpact(enabled) {
    this.lowImpact = Boolean(enabled);
  }

  /**
   * Seamless cinematic swoop from the 3D Floating Island intro into the rear running camera!
   */
  beginIntroTransition(onDone) {
    if (this.state === 'transitioning') return;
    this.state = 'transitioning';
    this.transitionProgress = 0;
    this.transitionStartPos.copy(this.camera.position);
    this.transitionStartLook.set(0, 0.75, 0);
    this.transitionOnDone = onDone;

    // Reveal the 3-lane track smoothly tucked below & rise into position
    this.runnerWorldGroup.visible = true;
    this.runnerWorldGroup.position.y = -4.5;
    this.introIsland.visible = true;
    this.playerLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.playerVelY = 0;
  }

  setState(nextState) {
    this.state = nextState;
    if (nextState === 'menu') {
      this._clearDynamicObjects();
      this._resetStats();
      this.introIsland.visible = true;
      this.introIsland.position.set(0, 0, 0);
      this.introIsland.scale.setScalar(1);
      this.runnerWorldGroup.visible = false;
      this.runnerWorldGroup.position.y = 0;
      this.playerLane = 1;
      this.playerX = 0;
      this.playerY = 0;
      this.playerVelY = 0;
      this.isJumping = false;
      this.isSquatting = false;
      this.stamina = 0;
      this.boostTimer = 0;
      this.player.root.position.set(0, 0, 0.15);
      this.player.root.rotation.y = Math.PI;
      this.introTargetYaw = 0;
      this.introTargetPitch = 0.16;
    } else if (nextState === 'calibrating' || nextState === 'countdown') {
      this._clearDynamicObjects();
      this._resetStats();
      this.introIsland.visible = false;
      this.runnerWorldGroup.visible = true;
      this.runnerWorldGroup.position.y = 0;
      this.playerLane = 1;
      this.playerX = 0;
      this.playerY = 0;
      this.playerVelY = 0;
      this.isJumping = false;
      this.isSquatting = false;
      this.player.root.rotation.y = 0;
    }
  }

  startRun() {
    this._clearDynamicObjects();
    this._resetStats();
    this.introIsland.visible = false;
    this.runnerWorldGroup.visible = true;
    this.runnerWorldGroup.position.y = 0;
    this.player.root.rotation.y = 0;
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
    this.stumbleTimer = 0;
    this.state = 'playing';
    this.callbacks.onCoachEvent?.('start');
    this._emitHud(true);
  }

  pauseRun() {
    if (this.state === 'playing') this.state = 'paused';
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

  // --- Player Controls ---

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
      this.playerVelY = 12.8;
      this.squashY = 1.26;
      this.squashXZ = 0.84;
      this.earVelL += 4.2;
      this.earVelR += 4.2;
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

    if (this.isJumping && this.playerY > 0.1) {
      this.playerVelY = Math.min(this.playerVelY, -18);
    }

    if (!wasSquatting) {
      this.squatsCount += 1;
      this.squashY = 0.72;
      this.squashXZ = 1.2;
      this.earVelL -= 3.8;
      this.earVelR -= 3.8;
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
    if (held) this.triggerSquat(0.34);
  }

  feedCadence(intensity01) {
    this.externalCadence = intensity01;
  }

  triggerManualBoost() {
    if (this.state !== 'playing') return;
    this.stamina = Math.min(100, this.stamina + 25);
  }

  // --- Spawning ---

  _clearDynamicObjects() {
    for (const obs of this.obstacles) this.scene.remove(obs.mesh);
    for (const col of this.collectibles) this.scene.remove(col.mesh);
    this.obstacles = [];
    this.collectibles = [];
    this._setCue('', '');
  }

  _spawnPattern() {
    const spawnZ = -68;
    const roll = Math.random();
    this.patternIndex += 1;

    if (roll < 0.34) {
      const variants = ['cloud', 'cakeFence', 'flowerMound'];
      const variant = variants[this.patternIndex % variants.length];
      const fullWidth = Math.random() < 0.72;

      if (fullWidth) {
        const mesh = this.assets.createJumpObstacle(variant, 3);
        mesh.position.set(0, 0, spawnZ);
        this.scene.add(mesh);
        this.obstacles.push({ type: 'jump', lanes: [0, 1, 2], mesh, z: spawnZ, hit: false, cleared: false });
        this._spawnCollectibleArc(Math.floor(Math.random() * 3), spawnZ, 'strawberry');
      } else {
        const openLane = Math.floor(Math.random() * 3);
        for (let l = 0; l < 3; l++) {
          if (l === openLane) continue;
          const mesh = this.assets.createJumpObstacle(variant, 1);
          mesh.position.set(LANE_X[l], 0, spawnZ);
          this.scene.add(mesh);
          this.obstacles.push({ type: 'jump', lanes: [l], mesh, z: spawnZ, hit: false, cleared: false });
        }
        this._spawnCollectibleArc(openLane, spawnZ, 'heart');
      }
    } else if (roll < 0.66) {
      const variants = ['rainbowGate', 'ribbonGate', 'pearlRing'];
      const variant = variants[this.patternIndex % variants.length];
      const mesh = this.assets.createSquatObstacle(variant, 3);
      mesh.position.set(0, 0, spawnZ);
      this.scene.add(mesh);
      this.obstacles.push({ type: 'squat', lanes: [0, 1, 2], mesh, z: spawnZ, hit: false, cleared: false });
      const lane = Math.floor(Math.random() * 3);
      for (let i = -1; i <= 1; i++) {
        this._spawnCollectible(lane, 0.52, spawnZ + i * 2.2, i === 0 ? 'ribbon' : 'strawberry');
      }
    } else {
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
        this.obstacles.push({ type: 'dodge', lanes: [l], safeLane, mesh, z: spawnZ, hit: false, cleared: false });
      }
      for (let i = -2; i <= 2; i++) {
        this._spawnCollectible(safeLane, 0.95, spawnZ + i * 2.1, i === 0 ? 'star' : 'strawberry');
      }
    }
  }

  _spawnCollectibleArc(lane, centerZ, type) {
    const heights = [0.95, 1.85, 2.35, 1.85, 0.95];
    for (let i = 0; i < heights.length; i++) {
      this._spawnCollectible(lane, heights[i], centerZ + (i - 2) * 1.9, i === 2 ? 'heart' : type);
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
    if (this.state !== 'playing') return 6.2;
    const mode = this._getModeConfig();
    const progress =
      mode.durationSec > 0
        ? Math.min(1, this.runElapsed / mode.durationSec)
        : Math.min(1, this.runElapsed / 300);

    let speed = mode.baseSpeed + (mode.maxSpeed - mode.baseSpeed) * progress;

    if (mode.hiit) {
      const cycle = mode.hiitWorkSec + mode.hiitRestSec;
      const inCycle = this.runElapsed % cycle;
      const nextPhase = inCycle < mode.hiitWorkSec ? 'work' : 'rest';
      if (nextPhase !== this.hiitPhase) {
        this.hiitPhase = nextPhase;
        this.callbacks.onCoachEvent?.(nextPhase === 'work' ? 'hiit_work' : 'hiit_rest');
      }
      speed *= nextPhase === 'work' ? 1.12 : 0.84;
    }

    if (this.boostTimer > 0) speed *= 1.24;
    return speed;
  }

  _tick() {
    this._rafId = requestAnimationFrame(this._loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    this.skyUniforms.uTime.value = this.elapsed;

    const paused = this.state === 'paused';
    const worldSpeed = paused ? 0 : this._getCurrentSpeed();

    // Slowly rotate sky orbital rings in every state
    if (this.orbitalBackdrop && !paused) {
      this.orbitalBackdrop.userData.ring1.rotation.z += dt * 0.14;
      this.orbitalBackdrop.userData.ring2.rotation.z -= dt * 0.19;
    }

    if (this.state === 'menu') {
      this._updateIntroIsland(dt);
      this.particles.update(dt, this.elapsed, 2.2);
    } else if (this.state === 'transitioning') {
      this._updateCinematicTransition(dt);
      this.particles.update(dt, this.elapsed, 8.0);
    } else if (!paused) {
      this._updateScenery(dt, worldSpeed);
      this._updatePlayer(dt, worldSpeed);
      if (this.state === 'playing') {
        this._updateGameplay(dt, worldSpeed);
      }
      this.particles.update(dt, this.elapsed, worldSpeed);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _updateIntroIsland(dt) {
    // Gentle floating bob of the entire Liliebe World island
    const bob = Math.sin(this.elapsed * 1.15) * 0.24;
    this.introIsland.position.y = bob;

    const data = this.introIsland.userData;
    if (data.carouselSpinner) data.carouselSpinner.rotation.y += dt * 0.85;
    for (const r of data.floatingRocks) {
      r.position.y = r.userData.baseY + Math.sin(this.elapsed * 1.6 + r.userData.phase) * 0.26;
      r.rotation.y += dt * 0.25;
    }
    for (const c of data.introClouds) {
      c.position.y = c.userData.baseY + Math.sin(this.elapsed * 0.9 + c.userData.phase) * 0.2;
    }
    for (const b of data.balloons) {
      b.position.y = b.userData.baseY + Math.sin(this.elapsed * 1.05 + b.userData.phase) * 0.45;
      b.rotation.y = Math.sin(this.elapsed * 0.55 + b.userData.phase) * 0.25;
    }

    // Idle warm-up bounce & cheerful wave for our 3D bunny character on the island!
    const bouncePhase = this.elapsed * 5.2;
    const hop = Math.abs(Math.sin(bouncePhase)) * 0.14;
    this.player.root.position.set(0, bob + 0.06, 0.25);
    this.player.root.rotation.y = Math.PI + Math.sin(this.elapsed * 0.9) * 0.14;
    this.player.rig.position.y = hop;
    const sqY = 1 + Math.sin(bouncePhase * 2) * 0.04;
    const sqXZ = 1 - Math.sin(bouncePhase * 2) * 0.025;
    this.player.rig.scale.set(sqXZ, sqY, sqXZ);
    this.player.rig.rotation.set(0, 0, Math.sin(this.elapsed * 2.6) * 0.05);

    // Cheerful right-arm wave!
    this.player.rightArm.rotation.z = -2.35 + Math.sin(this.elapsed * 7.5) * 0.35;
    this.player.rightArm.rotation.x = -0.25;
    this.player.leftArm.rotation.z = 0.22 + Math.sin(this.elapsed * 3.2) * 0.08;
    this.player.leftArm.rotation.x = 0.1;

    // Gentle knee bounce
    this.player.leftLeg.rotation.x = Math.sin(bouncePhase) * 0.12;
    this.player.rightLeg.rotation.x = -Math.sin(bouncePhase) * 0.12;
    this.player.leftKnee.rotation.x = 0;
    this.player.rightKnee.rotation.x = 0;

    // Cute springy ear wiggle
    this.player.leftEar.rotation.x = 0.08 + Math.sin(bouncePhase - 0.5) * 0.16;
    this.player.rightEar.rotation.x = 0.08 + Math.sin(bouncePhase - 0.7) * 0.16;
    this.player.leftEar.rotation.z = 0.18 + Math.sin(this.elapsed * 2.4) * 0.06;
    this.player.rightEar.rotation.z = -0.18 - Math.sin(this.elapsed * 2.4) * 0.06;

    // Smooth interactive orbit camera around the floating island
    if (!this.isDraggingIsland) {
      const autoSway = Math.sin(this.elapsed * 0.32) * 0.22;
      this.introYaw = THREE.MathUtils.lerp(this.introYaw, this.introTargetYaw + autoSway, dt * 3.5);
    } else {
      this.introYaw = THREE.MathUtils.lerp(this.introYaw, this.introTargetYaw, dt * 8);
    }
    this.introPitch = THREE.MathUtils.lerp(this.introPitch, this.introTargetPitch, dt * 6);

    const radius = this._isPortrait ? 16.4 : 13.0;
    const camX = Math.sin(this.introYaw) * Math.cos(this.introPitch) * radius;
    const camY = 1.6 + Math.sin(this.introPitch) * radius + bob * 0.3;
    const camZ = Math.cos(this.introYaw) * Math.cos(this.introPitch) * radius;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(0, 0.75 + bob * 0.3, -0.3);
  }

  _updateCinematicTransition(dt) {
    this.transitionProgress = Math.min(1, this.transitionProgress + dt / this.transitionDuration);
    const e = easeInOutCubic(this.transitionProgress);

    // Swoop camera seamlessly into rear running camera
    const endCamPos = new THREE.Vector3(0, 4.25, this._isPortrait ? 9.6 : 8.2);
    const endLookAt = new THREE.Vector3(0, 1.55, -10);

    this.camera.position.lerpVectors(this.transitionStartPos, endCamPos, e);
    const currentLook = new THREE.Vector3().lerpVectors(this.transitionStartLook, endLookAt, e);
    this.camera.lookAt(currentLook);

    // Glide the floating island gently forward/down & rise the 3-lane track into place
    this.introIsland.position.y = THREE.MathUtils.lerp(0, -6.5, e);
    this.introIsland.position.z = THREE.MathUtils.lerp(0, 12, e);
    this.introIsland.scale.setScalar(THREE.MathUtils.lerp(1, 0.45, e));
    this.runnerWorldGroup.position.y = THREE.MathUtils.lerp(-4.5, 0, e);

    // Character turns playfully from facing player (PI) to facing forward along track (0)
    this.player.root.position.set(0, 0, THREE.MathUtils.lerp(0.25, 0, e));
    this.player.root.rotation.y = THREE.MathUtils.lerp(Math.PI, 0, e);
    this.player.rightArm.rotation.z = THREE.MathUtils.lerp(-2.35, -0.18, e);
    this.player.leftArm.rotation.z = THREE.MathUtils.lerp(0.22, 0.18, e);

    this._updateScenery(dt, 4.5 * e);

    if (this.transitionProgress >= 1) {
      this.introIsland.visible = false;
      this.runnerWorldGroup.position.y = 0;
      this.player.root.rotation.y = 0;
      const done = this.transitionOnDone;
      this.transitionOnDone = null;
      done?.();
    }
  }

  _updateScenery(dt, worldSpeed) {
    for (const seg of this.segments) {
      seg.position.z += worldSpeed * dt;
      if (seg.position.z > SEGMENT_LENGTH * 1.5) {
        seg.position.z -= this.segmentCount * SEGMENT_LENGTH;
      }
    }

    const islandSpeed = worldSpeed * 0.56;
    for (const isl of this.sideIslands) {
      isl.position.z += islandSpeed * dt;
      isl.position.y = isl.userData.baseY + Math.sin(this.elapsed * 0.9 + isl.userData.bobPhase) * 0.45;
      if (isl.userData.spinner) isl.userData.spinner.rotation.y += dt * 0.9;
      if (isl.position.z > 18) isl.position.z -= 115;
    }

    const cloudSpeed = worldSpeed * 0.25;
    for (const c of this.skyClouds) {
      c.position.z += cloudSpeed * dt;
      c.position.y = c.userData.baseY + Math.sin(this.elapsed * 0.6 + c.userData.phase) * 0.35;
      if (c.position.z > 16) c.position.z -= 108;
    }

    for (const b of this.balloons) {
      b.position.y = b.userData.baseY + Math.sin(this.elapsed * 0.75 + b.userData.phase) * 0.9;
      b.rotation.y = Math.sin(this.elapsed * 0.4 + b.userData.phase) * 0.25;
    }
  }

  _updatePlayer(dt, worldSpeed) {
    const targetX = LANE_X[this.playerLane];
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.lerp(this.playerX, targetX, Math.min(1, dt * 13));
    const vx = (this.playerX - prevX) / Math.max(dt, 0.001);

    // Jump arc
    if (this.isJumping || this.playerY > 0) {
      this.playerVelY -= 31.5 * dt;
      this.playerY += this.playerVelY * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.playerVelY = 0;
        this.isJumping = false;
        this.squashY = 0.78;
        this.squashXZ = 1.18;
        this.earVelL -= 3.2;
        this.earVelR -= 3.2;
        this.particles.emitDustPuff(new THREE.Vector3(this.playerX, 0.08, 0.15));
      }
    }

    // Squat hold & smooth blend
    if (this.squatTimer > 0) {
      this.squatTimer -= dt;
      if (this.squatTimer <= 0) this.isSquatting = false;
    }
    this.squatBlend = THREE.MathUtils.lerp(this.squatBlend, this.isSquatting ? 1 : 0, Math.min(1, dt * 14));

    // Recover squash & stretch
    this.squashY = THREE.MathUtils.lerp(this.squashY, 1, Math.min(1, dt * 10));
    this.squashXZ = THREE.MathUtils.lerp(this.squashXZ, 1, Math.min(1, dt * 10));

    // Gentle stumble wobble decay
    if (this.stumbleTimer > 0) {
      this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
    }
    const stumbleWobble = this.stumbleTimer > 0 ? Math.sin(this.elapsed * 32) * (this.stumbleTimer / 0.65) * 0.26 : 0;

    this.player.root.position.set(this.playerX, 0, 0);
    this.player.root.rotation.y = 0;

    const strideFreq = 7.8 + worldSpeed * 0.34;
    const stride = this.elapsed * strideFreq;
    const runBounce = this.isJumping ? 0 : Math.abs(Math.sin(stride)) * 0.18 * (1 - this.squatBlend * 0.8);

    // Clear exaggerated Squat drop (hips lower smoothly, knees bend!)
    this.player.rig.position.y = this.playerY + runBounce - this.squatBlend * 0.42;

    const finalScaleY = this.squashY * (1 - this.squatBlend * 0.24);
    const finalScaleXZ = this.squashXZ * (1 + this.squatBlend * 0.15);
    this.player.rig.scale.set(finalScaleXZ, finalScaleY, finalScaleXZ);

    // Crisp lane switch tilt + stumble wobble + squat forward lean
    this.player.rig.rotation.z = THREE.MathUtils.clamp(-vx * 0.036, -0.3, 0.3) + stumbleWobble;
    this.player.rig.rotation.x = this.squatBlend * 0.38 + (this.isJumping ? -0.14 : 0.07);

    // Articulated knees & legs (exaggerated bent-knee squat vs bouncy stride)
    if (this.squatBlend > 0.08) {
      const sq = this.squatBlend;
      const swing = Math.sin(stride) * 0.55 * (1 - sq);
      this.player.leftLeg.rotation.x = swing - sq * 1.05;
      this.player.rightLeg.rotation.x = -swing - sq * 1.05;
      this.player.leftKnee.rotation.x = sq * 1.45;
      this.player.rightKnee.rotation.x = sq * 1.45;
      this.player.leftArm.rotation.x = -sq * 0.95;
      this.player.rightArm.rotation.x = -sq * 0.95;
      this.player.leftArm.rotation.z = 0.25 + sq * 0.22;
      this.player.rightArm.rotation.z = -0.25 - sq * 0.22;
    } else if (this.isJumping) {
      this.player.leftLeg.rotation.x = -0.45;
      this.player.rightLeg.rotation.x = 0.35;
      this.player.leftKnee.rotation.x = 0.55;
      this.player.rightKnee.rotation.x = 0.45;
      this.player.leftArm.rotation.x = -0.85;
      this.player.rightArm.rotation.x = -0.85;
      this.player.leftArm.rotation.z = 0.48;
      this.player.rightArm.rotation.z = -0.48;
    } else {
      const swing = Math.sin(stride) * 0.68;
      this.player.leftLeg.rotation.x = swing;
      this.player.rightLeg.rotation.x = -swing;
      this.player.leftKnee.rotation.x = Math.max(0, -swing) * 0.72;
      this.player.rightKnee.rotation.x = Math.max(0, swing) * 0.72;
      this.player.leftArm.rotation.x = -swing * 0.82;
      this.player.rightArm.rotation.x = swing * 0.82;
      this.player.leftArm.rotation.z = 0.2;
      this.player.rightArm.rotation.z = -0.2;
    }

    // Springy Bunny Ear Physics (trails smoothly with stride, jumps, squats & lane switches!)
    const targetEarL = 0.22 + this.squatBlend * 0.58 + Math.sin(stride * 2) * 0.14;
    const targetEarR = 0.22 + this.squatBlend * 0.58 + Math.cos(stride * 2) * 0.14;
    const k = 115;
    const damp = 12;
    this.earVelL += ((targetEarL - this.earAngleL) * k - this.earVelL * damp) * dt;
    this.earVelR += ((targetEarR - this.earAngleR) * k - this.earVelR * damp) * dt;
    this.earAngleL += this.earVelL * dt;
    this.earAngleR += this.earVelR * dt;

    this.player.leftEar.rotation.x = THREE.MathUtils.clamp(this.earAngleL, -0.35, 1.15);
    this.player.rightEar.rotation.x = THREE.MathUtils.clamp(this.earAngleR, -0.35, 1.15);
    const earSway = THREE.MathUtils.clamp(vx * 0.024, -0.22, 0.22);
    this.player.leftEar.rotation.z = 0.18 + earSway;
    this.player.rightEar.rotation.z = -0.18 + earSway;

    // Back ribbon subtle trail flutter
    this.player.backBow.rotation.x = 0.12 + this.squatBlend * 0.32 + Math.sin(stride * 2) * 0.1;

    // Contact shadow scale
    const shadowScale = Math.max(0.45, 1 - this.playerY * 0.16);
    this.player.shadow.scale.setScalar(shadowScale);
    this.player.shadow.material.opacity = 0.24 * shadowScale;

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
      this.player.rig.visible = Math.floor(this.invincibleTimer * 16) % 2 === 0;
    } else {
      this.player.rig.visible = true;
    }

    if (this.state === 'playing' && (this.boostTimer > 0 || this.combo >= 8)) {
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = this.boostTimer > 0 ? 0.04 : 0.09;
        this.particles.emitSprintTrail(new THREE.Vector3(this.playerX, this.playerY, 0.25));
      }
    }

    // Smooth camera follow + boost zoom + soft stumble shake
    if (this.hitShake > 0) this.hitShake = Math.max(0, this.hitShake - dt * 3.5);
    const shakeX = Math.sin(this.elapsed * 45) * this.hitShake * 0.16;
    const shakeY = Math.cos(this.elapsed * 38) * this.hitShake * 0.1;
    const camTargetX = this.playerX * 0.36 + shakeX;
    const camTargetY = 4.25 + this.playerY * 0.18 + shakeY;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camTargetX, Math.min(1, dt * 6));
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, camTargetY, Math.min(1, dt * 6));
    this.camera.position.z = THREE.MathUtils.lerp(
      this.camera.position.z,
      this._isPortrait ? 9.6 : 8.2,
      Math.min(1, dt * 6)
    );

    const baseFov = this._isPortrait ? 66 : 54;
    const targetFov = baseFov + (this.boostTimer > 0 ? 6 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 5));
      this.camera.updateProjectionMatrix();
    }
    this.camera.lookAt(this.playerX * 0.22, 1.55, -10);
  }

  _updateGameplay(dt, worldSpeed) {
    const mode = this._getModeConfig();
    this.runElapsed += dt;
    this.distance += worldSpeed * dt;
    this.score += worldSpeed * dt * (this.boostTimer > 0 ? 2.4 : 1.1);

    if (this.niceJobTimer > 0) this.niceJobTimer -= dt;

    if (mode.durationSec > 0 && this.runElapsed >= mode.durationSec) {
      this._completeWorkout();
      return;
    }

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

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._spawnPattern();
      const progress = Math.min(1, this.runElapsed / 240);
      const baseInt = THREE.MathUtils.lerp(mode.spawnInterval, mode.minSpawnInterval, progress);
      this.spawnTimer = baseInt * (0.9 + Math.random() * 0.22);
    }

    let upcomingCue = null;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.z += worldSpeed * dt;
      obs.mesh.position.z = obs.z;

      const timeToImpact = -obs.z / Math.max(worldSpeed, 1);
      if (!obs.hit && timeToImpact > 0.12 && timeToImpact < 1.55) {
        if (!upcomingCue || obs.z > upcomingCue.z) upcomingCue = obs;
      }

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

      if (!obs.cleared && !obs.hit && obs.z > 0.95) {
        obs.cleared = true;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 30 + Math.min(this.combo, 20) * 5;
        if (this.combo % 4 === 0) {
          this.niceJobTimer = 0.75;
        }
        if (this.combo === 6 || this.combo === 12 || this.combo === 20) {
          this.callbacks.onCoachEvent?.('combo');
        }
      }

      if (obs.z > 12) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // 100% English 2-meter action cue banner
    if (upcomingCue) {
      if (upcomingCue.type === 'jump') {
        this._setCue(this.lowImpact ? 'HANDS UP! ✨' : 'JUMP! ✨', 'jump');
      } else if (upcomingCue.type === 'squat') {
        this._setCue('SQUAT!', 'squat');
      } else if (upcomingCue.type === 'dodge') {
        const safe = upcomingCue.safeLane;
        if (safe < this.playerLane) this._setCue('← SIDE STEP!', 'left');
        else if (safe > this.playerLane) this._setCue('SIDE STEP! →', 'right');
        else this._setCue('HOLD LANE! ♡', 'stay');
      }
    } else if (this.niceJobTimer > 0) {
      this._setCue('NICE JOB! ✨', 'nice');
    } else {
      this._setCue('', '');
    }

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
      this.particles.emitCollectBurst(col.mesh.position, '#F25E7C');
      this.callbacks.onSoundEvent?.('strawberry');
    } else if (col.type === 'heart') {
      this.score += 90 * mult;
      this.stamina = Math.min(100, this.stamina + 16);
      this.particles.emitCollectBurst(col.mesh.position, '#FF82AC');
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
    this.stumbleTimer = 0.65;
    this.squashY = 0.74;
    this.squashXZ = 1.24;
    this.earVelL -= 5;
    this.earVelR += 5;
    this.callbacks.onSoundEvent?.('bonk');
    this.callbacks.onCoachEvent?.('hit');

    if (Number.isFinite(this.lives)) {
      this.lives = Math.max(0, this.lives - 1);
      this._emitHud(true);
      if (this.lives <= 0) this._completeWorkout();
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
    const mode = this._getModeConfig();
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
    const mode = this._getModeConfig();
    const durationMin = this.runElapsed / 60;
    const estCalories = Math.max(
      1,
      Math.round(durationMin * 6.2 + this.jumpsCount * 0.45 + this.squatsCount * 0.55 + this.dodgesCount * 0.12)
    );

    const summary = {
      modeLabel: mode.modeSummaryLabel,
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
    if (this.state === 'menu') {
      this.camera.fov = this._isPortrait ? 56 : 48;
    } else {
      this.camera.fov = this._isPortrait ? 66 : 54;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
