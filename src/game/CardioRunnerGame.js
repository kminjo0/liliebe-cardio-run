import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DURATION_PRESETS,
  INTENSITY_PRESETS,
  LANE_X,
  SEGMENT_LENGTH,
  SKY_THEMES,
} from './themes.js';
import { DioramaAssets } from './DioramaAssets.js';
import { ParticleSystem } from './ParticleSystem.js';

// Exact Liliebe World (hangout.html) Sky Dome Shader
const SKY_VERT = `
  varying vec3 vP;
  void main() {
    vP = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = `
  uniform vec3 top;
  uniform vec3 mid;
  uniform vec3 bot;
  varying vec3 vP;
  void main() {
    float h = normalize(vP).y;
    vec3 c = mix(bot, mid, smoothstep(-0.45, 0.08, h));
    c = mix(c, top, smoothstep(0.05, 0.75, h));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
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
    this.state = 'menu';

    // Interactive orbit for Liliebe World 3D Floating Island intro
    this.introYaw = 0.28;
    this.introTargetYaw = 0.28;
    this.introPitch = 0.24;
    this.introTargetPitch = 0.24;
    this.isDraggingIsland = false;
    this.dragLastX = 0;
    this.dragLastY = 0;

    // Cinematic swoop state
    this.transitionProgress = 0;
    this.transitionDuration = 1.2;
    this.transitionStartPos = new THREE.Vector3();
    this.transitionStartLook = new THREE.Vector3();
    this.transitionOnDone = null;

    // Bunny ear spring physics + stumble wobble
    this.earVelL = 0;
    this.earVelR = 0;
    this.earAngleL = 0.14;
    this.earAngleR = 0.14;
    this.stumbleTimer = 0;
    this.niceJobTimer = 0;

    this._initRenderer();
    this._initScene();
    this._initWorld();
    this._initMoodLerp();
    this._initIntroOrbit();
    this._resetStats();

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.frameCount = 0;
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
    this.isCoarse = matchMedia('(pointer: coarse)').matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    // Crisp Retina iPad rendering capped at 2.0 + real soft shadows matching hangout.html
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this.isCoarse ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
  }

  _initScene() {
    this.scene = new THREE.Scene();

    // Liliebe World signature RoomEnvironment reflections for glossy chrome, pearls, icing & cherry accents!
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const theme = SKY_THEMES[this.themeId];
    this.scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 320);
    this.camera.position.set(4, 6.2, 16.5);
    this.camera.lookAt(0, 0.6, 0);

    // Exact Liliebe World Hemisphere + Shadow-Casting Sun Lighting
    this.hemiLight = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(theme.sunColor, theme.sunIntensity);
    this.sunLight.position.set(...theme.sunPosition);
    this.sunLight.castShadow = true;
    const mapSz = this.isCoarse ? 1024 : 2048;
    this.sunLight.shadow.mapSize.set(mapSz, mapSz);
    Object.assign(this.sunLight.shadow.camera, {
      left: -12,
      right: 12,
      top: 12,
      bottom: -12,
      near: 1,
      far: 55,
    });
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight, this.sunLight.target);

    // Exact Liliebe World Sky Dome
    this.skyUniforms = {
      top: { value: new THREE.Color(theme.topColor) },
      mid: { value: new THREE.Color(theme.midColor) },
      bot: { value: new THREE.Color(theme.bottomColor) },
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(220, 32, 16),
      new THREE.ShaderMaterial({
        uniforms: this.skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
      })
    );
    this.scene.add(skyDome);

    // Crisp pinpoint Starfield (from hangout.html)
    const starN = 900;
    const starPos = new Float32Array(starN * 3);
    const starCol = new Float32Array(starN * 3);
    const sCols = [new THREE.Color('#ffffff'), new THREE.Color('#ffd6ec'), new THREE.Color('#c9f5ff')];
    for (let i = 0; i < starN; i++) {
      const u = Math.random();
      const v = Math.random() * 0.9 + 0.1;
      const th = u * Math.PI * 2;
      const ph = Math.acos(v);
      starPos.set(
        [Math.sin(ph) * Math.cos(th) * 170, Math.cos(ph) * 170, Math.sin(ph) * Math.sin(th) * 170],
        i * 3
      );
      const sc = sCols[i % sCols.length];
      starCol.set([sc.r, sc.g, sc.b], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    this.stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 2.1,
        sizeAttenuation: false,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        fog: false,
        opacity: theme.stars,
      })
    );
    this.scene.add(this.stars);
  }

  _initWorld() {
    this.assets = new DioramaAssets();
    this.particles = new ParticleSystem(this.scene);

    // 1. Liliebe World Hangout-Style 3D Floating Island Intro
    this.introIsland = this.assets.createIntroFloatingIsland();
    this.introIsland.position.set(0, 0, 0);
    this.scene.add(this.introIsland);

    // Intro drifting puffy clouds orbiting gently in sky
    this.introSkyClouds = [];
    for (let i = 0; i < 6; i++) {
      const c = this.assets.createFluffyCloud(1.1 + (i % 3) * 0.35);
      const a = (i / 6) * Math.PI * 2 + 0.5;
      const r = 18 + (i % 3) * 5;
      const y = i % 2 === 0 ? 4.5 + (i % 3) * 1.8 : -5.5 - (i % 2) * 2.2;
      c.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      c.userData = { a, r, y, sp: 0.014 + (i % 3) * 0.005 };
      this.introIsland.add(c);
      this.introSkyClouds.push(c);
    }

    // 2. Endless Runner Track & Parallax Liliebe Archipelago (hidden during intro)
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
      const xOffset = side * (9.8 + (i % 3) * 3.4);
      const yOffset = -0.5 + Math.sin(i * 1.7) * 1.8;
      const zOffset = 6 - i * 11.5;
      island.position.set(xOffset, yOffset, zOffset);
      island.userData.baseY = yOffset;
      island.userData.bobPhase = i * 1.1;
      this.runnerWorldGroup.add(island);
      this.sideIslands.push(island);
    }

    this.skyClouds = [];
    for (let i = 0; i < 12; i++) {
      const c = this.assets.createFluffyCloud(1.25 + (i % 3) * 0.45);
      const side = i % 2 === 0 ? -1 : 1;
      c.position.set(side * (8 + ((i * 3.9) % 18)), 5.8 + (i % 4) * 2.4, -8 - i * 8.2);
      c.userData.baseY = c.position.y;
      c.userData.phase = i * 0.9;
      this.runnerWorldGroup.add(c);
      this.skyClouds.push(c);
    }

    // Horizon Y2K Chrome Orbital Rings + Rainbow (visible during running!)
    this.orbitalBackdrop = this.assets.createOrbitalBackdrop();
    this.orbitalBackdrop.position.set(0, 12.5, -78);
    this.runnerWorldGroup.add(this.orbitalBackdrop);

    // 3. Upgraded 3D Bunny-Hoodie Character
    this.player = this.assets.createPlayerCharacter();
    this.player.root.position.set(0, 0.35, 1.55);
    this.player.root.rotation.y = Math.PI;
    this.scene.add(this.player.root);

    this.obstacles = [];
    this.collectibles = [];
    this.walkEvents = [];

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
    this.handRaiseState = { left: false, right: false, both: false };
    this.manualHandTimer = { left: 0, right: 0, both: 0 };
  }

  _initMoodLerp() {
    const t = SKY_THEMES[this.themeId];
    this.curMood = {
      top: new THREE.Color(t.topColor),
      mid: new THREE.Color(t.midColor),
      bot: new THREE.Color(t.bottomColor),
      fog: new THREE.Color(t.fogColor),
      hemiS: new THREE.Color(t.hemiSky),
      hemiG: new THREE.Color(t.hemiGround),
      sun: new THREE.Color(t.sunColor),
      cloud: new THREE.Color(t.cloudColor),
      sunP: new THREE.Vector3(...t.sunPosition),
      hemi: t.hemiIntensity,
      sunI: t.sunIntensity,
      exp: t.exposure,
      stars: t.stars,
      ff: t.fireflies,
      crystal: t.crystalEmissive,
      fairy: t.fairyEmissive,
      neon: t.neonEmissive,
      glow: t.underGlow,
      sparkle: t.sparkleOpacity,
      wfGlow: t.wfGlow,
    };
    this._applyMoodState();
  }

  _stepMoodLerp(dt) {
    const T = SKY_THEMES[this.themeId];
    const f = 1 - Math.exp(-Math.min(dt, 0.1) * 3.2);
    const m = this.curMood;

    m.top.lerp(new THREE.Color(T.topColor), f);
    m.mid.lerp(new THREE.Color(T.midColor), f);
    m.bot.lerp(new THREE.Color(T.bottomColor), f);
    m.fog.lerp(new THREE.Color(T.fogColor), f);
    m.hemiS.lerp(new THREE.Color(T.hemiSky), f);
    m.hemiG.lerp(new THREE.Color(T.hemiGround), f);
    m.sun.lerp(new THREE.Color(T.sunColor), f);
    m.cloud.lerp(new THREE.Color(T.cloudColor), f);
    m.sunP.lerp(new THREE.Vector3(...T.sunPosition), f);

    m.hemi += (T.hemiIntensity - m.hemi) * f;
    m.sunI += (T.sunIntensity - m.sunI) * f;
    m.exp += (T.exposure - m.exp) * f;
    m.stars += (T.stars - m.stars) * f;
    m.ff += (T.fireflies - m.ff) * f;
    m.crystal += (T.crystalEmissive - m.crystal) * f;
    m.fairy += (T.fairyEmissive - m.fairy) * f;
    m.neon += (T.neonEmissive - m.neon) * f;
    m.glow += (T.underGlow - m.glow) * f;
    m.sparkle += (T.sparkleOpacity - m.sparkle) * f;
    m.wfGlow += (T.wfGlow - m.wfGlow) * f;

    this._applyMoodState();
  }

  _applyMoodState() {
    const m = this.curMood;
    this.skyUniforms.top.value.copy(m.top);
    this.skyUniforms.mid.value.copy(m.mid);
    this.skyUniforms.bot.value.copy(m.bot);
    this.scene.fog.color.copy(m.fog);
    this.hemiLight.color.copy(m.hemiS);
    this.hemiLight.groundColor.copy(m.hemiG);
    this.hemiLight.intensity = m.hemi;
    this.sunLight.color.copy(m.sun);
    this.sunLight.intensity = m.sunI;
    this.sunLight.position.copy(m.sunP);
    this.renderer.toneMappingExposure = m.exp;

    this.stars.material.opacity = m.stars;
    this.stars.visible = m.stars > 0.01;
    this.particles.setMoodOpacities(m.sparkle, m.ff);

    const pal = this.assets.pal;
    pal.crystal.emissiveIntensity = m.crystal;
    pal.crystal2.emissiveIntensity = m.crystal;
    pal.amethyst.emissiveIntensity = 0.22 + m.crystal * 0.14;
    pal.fairy.emissiveIntensity = m.fairy;
    pal.neonPink.emissiveIntensity = m.neon;
    pal.neonCyan.emissiveIntensity = m.neon;
    pal.cloud.color.copy(m.cloud);

    if (this.introIsland?.userData?.underGlow) {
      this.introIsland.userData.underGlow.intensity = m.glow;
    }
    this.assets.flowUniforms.uGlow.value = m.wfGlow;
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
      this.introTargetYaw = THREE.MathUtils.clamp(this.introTargetYaw - dx * 0.0065, -1.35, 1.35);
      this.introTargetPitch = THREE.MathUtils.clamp(this.introTargetPitch + dy * 0.004, 0.06, 0.56);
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
    const isWalk = Boolean(inten.isWalk);
    return {
      ...inten,
      isWalk,
      durationSec: dur.durationSec,
      durationLabel: dur.label,
      lives: isWalk ? Infinity : dur.lives,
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
    this.stepsCount = 0;
    this.stepAcc = 0;
    this.bubblesPopped = 0;
    this.stretchesCount = 0;
    this.jarProgress = 0;
    this.jarsFilled = 0;
    this.walkEventCount = 0;
    this.lastRainbowLane = 1;
    this.lastBubbleSide = 'right';
    this.lastCameraStepMs = 0;
    this.stretchGlowTimer = 0;
    this.walkCelebrateText = '';
    this.walkCelebrateTimer = 0;
    this.distance = 0;
    this.runElapsed = 0;
    this.lives = mode.lives;
    this.spawnTimer = mode.isWalk ? 1.4 : 1.1;
    this.patternIndex = 0;
    this.hiitPhase = 'work';
    this.activeCueText = '';
    this.activeCueType = '';
    this.niceJobTimer = 0;
    this.handRaiseState = { left: false, right: false, both: false };
    this.manualHandTimer = { left: 0, right: 0, both: 0 };
  }

  setTheme(themeId) {
    if (!SKY_THEMES[themeId]) return;
    this.themeId = themeId;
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

  isWalkMode() {
    return Boolean(INTENSITY_PRESETS[this.intensityId]?.isWalk);
  }

  setLowImpact(enabled) {
    this.lowImpact = Boolean(enabled);
  }

  beginIntroTransition(onDone) {
    if (this.state === 'transitioning') return;
    this.state = 'transitioning';
    this.transitionProgress = 0;
    this.transitionStartPos.copy(this.camera.position);
    this.transitionStartLook.set(0, 0.7, 0);
    this.transitionOnDone = onDone;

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
      this.player.root.position.set(0, 0.35, 1.55);
      this.player.root.rotation.y = Math.PI;
      this.introTargetYaw = 0.28;
      this.introTargetPitch = 0.24;
      this._handleResize();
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
      this._handleResize();
    }
  }

  startRun() {
    this._clearDynamicObjects();
    this._resetStats();
    const mode = this._getModeConfig();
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
    this.stamina = mode.isWalk ? 0 : 15;
    this.jarProgress = mode.isWalk ? 12 : 0;
    this.boostTimer = 0;
    this.invincibleTimer = 0;
    this.stumbleTimer = 0;
    this.state = 'playing';
    this._handleResize();

    if (mode.isWalk) {
      // Immediately seed a welcoming Rainbow Lane + floating Bubble so the stroll opens with sparkle!
      this._spawnWalkRainbowLane(1, -24);
      this._spawnWalkBubble('left', -42);
      this.spawnTimer = 2.6;
      this.callbacks.onCoachEvent?.('walk_start');
    } else {
      this.callbacks.onCoachEvent?.('start');
    }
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

  setTargetLane(laneIndex) {
    const clamped = Math.max(0, Math.min(2, laneIndex));
    if (clamped !== this.playerLane && this.state === 'playing') {
      this.playerLane = clamped;
      this.dodgesCount += 1;
      if (this.isWalkMode()) {
        this.stepsCount += 2;
        this._addJarProgress(1.4);
      }
      this.callbacks.onSoundEvent?.('lane');
    } else if (this.state !== 'playing') {
      this.playerLane = clamped;
    }
  }

  shiftLane(delta) {
    this.setTargetLane(this.playerLane + delta);
  }

  setHandRaiseState(state) {
    this.handRaiseState = {
      left: Boolean(state?.left),
      right: Boolean(state?.right),
      both: Boolean(state?.both),
    };
  }

  triggerManualHand(side = 'both') {
    if (this.state !== 'playing') return;
    if (side === 'left') {
      this.manualHandTimer.left = 0.62;
    } else if (side === 'right') {
      this.manualHandTimer.right = 0.62;
    } else {
      this.manualHandTimer.left = 0.68;
      this.manualHandTimer.right = 0.68;
      this.manualHandTimer.both = 0.68;
    }
  }

  feedStep() {
    if (this.state !== 'playing') return;
    this.lastCameraStepMs = performance.now();
    this.stepsCount += 1;
    if (this.isWalkMode()) {
      this._addJarProgress(1.2);
    }
  }

  triggerJump(source = 'jump') {
    if (this.state !== 'playing') return;
    // In Cozy Walk mode, Jump/Space/Swipe-Up gently raises both hands instead of jumping!
    if (this.isWalkMode()) {
      this.triggerManualHand('both');
      return;
    }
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
    if (this.state !== 'playing' || this.isWalkMode()) return;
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
    if (this.state !== 'playing' || this.isWalkMode()) return;
    if (held) this.triggerSquat(0.34);
  }

  feedCadence(intensity01) {
    this.externalCadence = intensity01;
  }

  triggerManualBoost() {
    if (this.state !== 'playing') return;
    if (this.isWalkMode()) {
      this.triggerManualHand('both');
      return;
    }
    this.stamina = Math.min(100, this.stamina + 25);
  }

  _addJarProgress(amount) {
    if (!this.isWalkMode()) return;
    this.jarProgress += amount;
    if (this.jarProgress >= 100) {
      this.jarProgress -= 100;
      this.jarsFilled += 1;
      this.score += 250;
      this.stretchGlowTimer = Math.max(this.stretchGlowTimer, 2.8);
      this.walkCelebrateText = `BERRY JAR #${this.jarsFilled} FULL! 🍓✨`;
      this.walkCelebrateTimer = 2.0;
      const pos = new THREE.Vector3(this.playerX, 1.4, -0.3);
      this.particles.emitCollectBurst(pos, '#E61C4D');
      this.particles.emitCollectBurst(pos.clone().add(new THREE.Vector3(0.5, 0.3, 0)), '#FFE17D');
      this.particles.emitCollectBurst(pos.clone().add(new THREE.Vector3(-0.5, 0.3, 0)), '#FF9CC2');
      this.callbacks.onSoundEvent?.('boost');
      this.callbacks.onCoachEvent?.('berry_jar_full');
    }
  }

  _clearDynamicObjects() {
    for (const obs of this.obstacles) this.scene.remove(obs.mesh);
    for (const col of this.collectibles) this.scene.remove(col.mesh);
    for (const ev of this.walkEvents) this.scene.remove(ev.mesh);
    this.obstacles = [];
    this.collectibles = [];
    this.walkEvents = [];
    this._setCue('', '');
  }

  _spawnWalkRainbowLane(lane, centerZ = -58) {
    const length = 15;
    const mesh = this.assets.createRainbowLaneStrip(length);
    mesh.position.set(LANE_X[lane], 0, centerZ);
    this.scene.add(mesh);
    this.walkEvents.push({
      type: 'rainbow',
      lane,
      mesh,
      z: centerZ,
      length,
      completed: false,
    });
    for (let i = -2; i <= 2; i++) {
      const colType = i === 0 ? 'heart' : i % 2 === 0 ? 'strawberry' : 'flower';
      this._spawnCollectible(lane, 0.92, centerZ + i * 2.5, colType);
    }
  }

  _spawnWalkBubble(side, spawnZ = -56) {
    const isLeft = side === 'left';
    const xPos = isLeft ? -2.2 : 2.2;
    const baseY = 2.15;
    const mesh = this.assets.createBubbleTarget(side);
    mesh.position.set(xPos, baseY, spawnZ);
    this.scene.add(mesh);
    this.walkEvents.push({
      type: 'bubble',
      side,
      x: xPos,
      baseY,
      mesh,
      z: spawnZ,
      phase: Math.random() * Math.PI * 2,
      completed: false,
    });
  }

  _spawnWalkStretchGate(spawnZ = -60) {
    const mesh = this.assets.createStretchGate();
    mesh.position.set(0, 0, spawnZ);
    this.scene.add(mesh);
    this.walkEvents.push({
      type: 'stretch',
      mesh,
      z: spawnZ,
      completed: false,
    });
    // Celebratory star & strawberry line leading through the Stretch Gate
    for (let i = -1; i <= 1; i++) {
      this._spawnCollectible(1, 0.95, spawnZ + i * 2.4, i === 0 ? 'star' : 'strawberry');
    }
  }

  _spawnWalkPattern() {
    const spawnZ = -58;
    this.walkEventCount += 1;

    if (this.walkEventCount % 4 === 0) {
      // Cozy Stretch Gate every 4th moment!
      this._spawnWalkStretchGate(spawnZ);
    } else if (this.walkEventCount % 2 === 1) {
      // Floating Bubble Pop (alternating Left & Right so both arms get a gentle reach!)
      const side = this.lastBubbleSide === 'left' ? 'right' : 'left';
      this.lastBubbleSide = side;
      this._spawnWalkBubble(side, spawnZ);
      this._spawnWalkBubble(side, spawnZ - 6.2);
      const lane = side === 'left' ? 0 : 2;
      for (let i = 0; i < 3; i++) {
        this._spawnCollectible(lane, 0.92, spawnZ - i * 3.0, i === 1 ? 'flower' : 'strawberry');
      }
    } else {
      // Glowing Rainbow Lane nudging a gentle side-step!
      const candidates = [0, 1, 2].filter((l) => l !== this.lastRainbowLane);
      const nextLane = candidates[Math.floor(Math.random() * candidates.length)];
      this.lastRainbowLane = nextLane;
      this._spawnWalkRainbowLane(nextLane, spawnZ);
    }
  }

  _spawnPattern() {
    const spawnZ = -68;
    const roll = Math.random();
    this.patternIndex += 1;

    if (roll < 0.34) {
      const variants = ['hurdle', 'pilates', 'cloud'];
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
      const variants = ['ribbonGate', 'rainbowGate', 'pearlRing'];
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
      const variants = ['smoothie', 'stopwatch', 'dumbbellTower'];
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
    this.frameCount += 1;

    this._stepMoodLerp(dt);
    this.assets.flowUniforms.uTime.value = this.elapsed;

    const paused = this.state === 'paused';
    const worldSpeed = paused ? 0 : this._getCurrentSpeed();

    if (this.state === 'menu') {
      this._updateIntroIsland(dt);
      this.particles.update(dt, this.elapsed, 1.4);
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
    const t = this.elapsed;
    const bob = Math.sin(t * 0.65) * 0.24;
    this.introIsland.position.y = bob;
    this.introIsland.rotation.z = Math.sin(t * 0.4) * 0.012;

    const d = this.introIsland.userData;
    // Bouncy Pilates ball squash-and-stretch on the yoga mat!
    if (d.pilatesBall) {
      const b = Math.abs(Math.sin(t * 2.8));
      d.pilatesBall.position.y = 0.56 + b * 0.22;
      d.pilatesBall.scale.set(1 + (1 - b) * 0.08, 0.94 + b * 0.1, 1 + (1 - b) * 0.08);
    }
    // Spinning golden Cardio Trophy on the winner podium!
    if (d.trophy) {
      d.trophy.rotation.y += dt * 1.1;
      d.trophy.position.y = 1.02 + Math.sin(t * 2.2) * 0.06;
    }
    // Gentle happy wiggle of the giant Strawberry Smoothie Cup on Juice Bar roof!
    if (d.smoothieCup) {
      d.smoothieCup.rotation.z = Math.sin(t * 1.8) * 0.05;
      d.smoothieCup.rotation.y = Math.sin(t * 0.8) * 0.2;
    }
    // Pulsing heart-rate monitor on treadmill
    if (d.heartScreen) {
      d.heartScreen.material.emissiveIntensity = 0.35 + Math.abs(Math.sin(t * 3.5)) * 0.45;
    }
    if (d.archBow) {
      d.archBow.rotation.z = Math.sin(t * 1.6) * 0.06;
    }
    if (d.chains) {
      d.chains.forEach((c) => {
        c.g.rotation.z = Math.sin(t * 0.9 + c.ph) * 0.08;
        c.g.rotation.x = Math.cos(t * 0.7 + c.ph) * 0.06;
      });
    }
    if (d.haloRings) {
      d.haloRings.forEach((r) => {
        r.spin.rotation.y += dt * 0.14 * r.dir;
        r.charms.forEach((c, k) => {
          c.rotation.y += dt * 1.2;
          c.position.y = 0.32 + Math.sin(t * 1.5 + k) * 0.12;
        });
      });
    }
    if (d.balloon) {
      d.balloon.position.y = 3.4 + Math.sin(t * 0.9) * 0.26;
      d.balloon.rotation.y = Math.sin(t * 0.45) * 0.35;
      d.balloon.rotation.z = Math.sin(t * 0.7) * 0.06;
    }

    for (const c of this.introSkyClouds) {
      const u = c.userData;
      u.a += dt * u.sp;
      c.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t * 0.35 + u.r) * 0.35, Math.sin(u.a) * u.r);
    }

    // Energetic Cardio Warm-Up Bounce & Cheerful Wave right under the "♡ CARDIO ♡" Start Archway!
    const bouncePhase = t * 5.6;
    const hop = Math.abs(Math.sin(bouncePhase)) * 0.15;
    this.player.root.position.set(0, bob + 0.33, 2.35);
    this.player.root.rotation.y = Math.PI + Math.sin(t * 0.9) * 0.14;
    this.player.rig.position.y = hop;
    const sqY = 1 + Math.sin(bouncePhase * 2) * 0.04;
    const sqXZ = 1 - Math.sin(bouncePhase * 2) * 0.025;
    this.player.rig.scale.set(sqXZ, sqY, sqXZ);
    this.player.rig.rotation.set(0, 0, Math.sin(t * 2.8) * 0.055);

    this.player.rightArm.rotation.z = -2.35 + Math.sin(t * 7.8) * 0.36;
    this.player.rightArm.rotation.x = -0.25;
    this.player.leftArm.rotation.z = 0.24 + Math.sin(t * 3.4) * 0.1;
    this.player.leftArm.rotation.x = 0.1;
    this.player.leftLeg.rotation.x = Math.sin(bouncePhase) * 0.16;
    this.player.rightLeg.rotation.x = -Math.sin(bouncePhase) * 0.16;
    this.player.leftKnee.rotation.x = Math.max(0, -Math.sin(bouncePhase)) * 0.25;
    this.player.rightKnee.rotation.x = Math.max(0, Math.sin(bouncePhase)) * 0.25;
    this.player.leftEar.rotation.x = 0.08 + Math.sin(bouncePhase - 0.5) * 0.16;
    this.player.rightEar.rotation.x = 0.08 + Math.sin(bouncePhase - 0.7) * 0.16;
    this.player.leftEar.rotation.z = 0.18;
    this.player.rightEar.rotation.z = -0.18;

    if (!this.isDraggingIsland) {
      const autoSway = Math.sin(t * 0.28) * 0.24;
      this.introYaw = THREE.MathUtils.lerp(this.introYaw, this.introTargetYaw + autoSway, dt * 3.2);
    } else {
      this.introYaw = THREE.MathUtils.lerp(this.introYaw, this.introTargetYaw, dt * 8);
    }
    this.introPitch = THREE.MathUtils.lerp(this.introPitch, this.introTargetPitch, dt * 6);

    const radius = this._isPortrait ? 23.0 : 18.8;
    const camX = Math.sin(this.introYaw) * Math.cos(this.introPitch) * radius;
    const camY = 1.6 + Math.sin(this.introPitch) * radius + bob * 0.25;
    const camZ = Math.cos(this.introYaw) * Math.cos(this.introPitch) * radius;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(0, 0.55 + bob * 0.25, 0.2);
  }

  _updateCinematicTransition(dt) {
    this.transitionProgress = Math.min(1, this.transitionProgress + dt / this.transitionDuration);
    const e = easeInOutCubic(this.transitionProgress);

    const endCamPos = new THREE.Vector3(0, 4.25, this._isPortrait ? 9.6 : 8.2);
    const endLookAt = new THREE.Vector3(0, 1.55, -10);

    this.camera.position.lerpVectors(this.transitionStartPos, endCamPos, e);
    const currentLook = new THREE.Vector3().lerpVectors(this.transitionStartLook, endLookAt, e);
    this.camera.lookAt(currentLook);

    const targetFov = this._isPortrait ? 66 : 54;
    this.camera.fov = THREE.MathUtils.lerp(this._isPortrait ? 50 : 42, targetFov, e);
    this.camera.updateProjectionMatrix();

    this.introIsland.position.y = THREE.MathUtils.lerp(0, -7.5, e);
    this.introIsland.position.z = THREE.MathUtils.lerp(0, 14, e);
    this.introIsland.scale.setScalar(THREE.MathUtils.lerp(1, 0.42, e));
    this.runnerWorldGroup.position.y = THREE.MathUtils.lerp(-4.5, 0, e);

    this.player.root.position.set(
      0,
      THREE.MathUtils.lerp(0.33, 0, e),
      THREE.MathUtils.lerp(2.35, 0, e)
    );
    this.player.root.rotation.y = THREE.MathUtils.lerp(Math.PI, 0, e);
    this.player.rightArm.rotation.z = THREE.MathUtils.lerp(-2.35, -0.18, e);
    this.player.leftArm.rotation.z = THREE.MathUtils.lerp(0.24, 0.18, e);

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
      if (isl.userData.spinner) isl.userData.spinner.rotation.y += dt * 1.1;
      if (isl.userData.bouncer) {
        const b = Math.abs(Math.sin(this.elapsed * 2.8 + isl.userData.bobPhase));
        isl.userData.bouncer.position.y = 0.56 + b * 0.22;
      }
      if (isl.position.z > 18) isl.position.z -= 115;
    }

    const cloudSpeed = worldSpeed * 0.25;
    for (const c of this.skyClouds) {
      c.position.z += cloudSpeed * dt;
      c.position.y = c.userData.baseY + Math.sin(this.elapsed * 0.6 + c.userData.phase) * 0.35;
      if (c.position.z > 16) c.position.z -= 104;
    }

    if (this.orbitalBackdrop) {
      this.orbitalBackdrop.userData.ring1.rotation.z += dt * 0.14;
      this.orbitalBackdrop.userData.ring2.rotation.z -= dt * 0.19;
    }
  }

  _getActiveHands(dt = 0) {
    if (dt > 0) {
      this.manualHandTimer.left = Math.max(0, this.manualHandTimer.left - dt);
      this.manualHandTimer.right = Math.max(0, this.manualHandTimer.right - dt);
      this.manualHandTimer.both = Math.max(0, this.manualHandTimer.both - dt);
    }
    const left = this.handRaiseState.left || this.manualHandTimer.left > 0;
    const right = this.handRaiseState.right || this.manualHandTimer.right > 0;
    const both = this.handRaiseState.both || this.manualHandTimer.both > 0 || (left && right);
    return { left, right, both };
  }

  _updatePlayer(dt, worldSpeed) {
    const isWalk = this.isWalkMode();
    const hands = this._getActiveHands(dt);
    const targetX = LANE_X[this.playerLane];
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.lerp(this.playerX, targetX, Math.min(1, dt * (isWalk ? 9.5 : 13)));
    const vx = (this.playerX - prevX) / Math.max(dt, 0.001);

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

    if (this.squatTimer > 0) {
      this.squatTimer -= dt;
      if (this.squatTimer <= 0) this.isSquatting = false;
    }
    this.squatBlend = THREE.MathUtils.lerp(this.squatBlend, this.isSquatting ? 1 : 0, Math.min(1, dt * 14));
    this.squashY = THREE.MathUtils.lerp(this.squashY, 1, Math.min(1, dt * 10));
    this.squashXZ = THREE.MathUtils.lerp(this.squashXZ, 1, Math.min(1, dt * 10));

    if (this.stumbleTimer > 0) this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
    const stumbleWobble = this.stumbleTimer > 0 ? Math.sin(this.elapsed * 32) * (this.stumbleTimer / 0.65) * 0.26 : 0;

    this.player.root.position.set(this.playerX, 0, 0);
    this.player.root.rotation.y = 0;

    const strideFreq = isWalk ? 5.8 + worldSpeed * 0.16 : 7.8 + worldSpeed * 0.34;
    const stride = this.elapsed * strideFreq;
    const bounceAmp = isWalk ? 0.1 : 0.18;
    const runBounce = this.isJumping ? 0 : Math.abs(Math.sin(stride)) * bounceAmp * (1 - this.squatBlend * 0.8);

    this.player.rig.position.y = this.playerY + runBounce - this.squatBlend * 0.42;
    const stretchLift = isWalk && hands.both ? 0.06 : 0;
    const finalScaleY = (this.squashY + stretchLift) * (1 - this.squatBlend * 0.24);
    const finalScaleXZ = (this.squashXZ - stretchLift * 0.5) * (1 + this.squatBlend * 0.15);
    this.player.rig.scale.set(finalScaleXZ, finalScaleY, finalScaleXZ);

    this.player.rig.rotation.z = THREE.MathUtils.clamp(-vx * 0.036, -0.3, 0.3) + stumbleWobble;
    this.player.rig.rotation.x = this.squatBlend * 0.38 + (this.isJumping ? -0.14 : isWalk ? 0.02 : 0.07);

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
      const swingAmp = isWalk ? 0.42 : 0.68;
      const swing = Math.sin(stride) * swingAmp;
      this.player.leftLeg.rotation.x = swing;
      this.player.rightLeg.rotation.x = -swing;
      this.player.leftKnee.rotation.x = Math.max(0, -swing) * (isWalk ? 0.46 : 0.72);
      this.player.rightKnee.rotation.x = Math.max(0, swing) * (isWalk ? 0.46 : 0.72);

      // In Cozy Walk mode, raising left/right/both hands animates the 3D bunny's arms joyfully!
      const raiseLeft = isWalk && (hands.left || hands.both);
      const raiseRight = isWalk && (hands.right || hands.both);

      const targetLeftZ = raiseLeft ? 2.48 + Math.sin(this.elapsed * 9) * 0.14 : 0.2;
      const targetRightZ = raiseRight ? -2.48 - Math.sin(this.elapsed * 9) * 0.14 : -0.2;
      const targetLeftX = raiseLeft ? -0.25 : -swing * 0.82;
      const targetRightX = raiseRight ? -0.25 : swing * 0.82;

      this.player.leftArm.rotation.z = THREE.MathUtils.lerp(this.player.leftArm.rotation.z, targetLeftZ, Math.min(1, dt * 16));
      this.player.rightArm.rotation.z = THREE.MathUtils.lerp(this.player.rightArm.rotation.z, targetRightZ, Math.min(1, dt * 16));
      this.player.leftArm.rotation.x = THREE.MathUtils.lerp(this.player.leftArm.rotation.x, targetLeftX, Math.min(1, dt * 16));
      this.player.rightArm.rotation.x = THREE.MathUtils.lerp(this.player.rightArm.rotation.x, targetRightX, Math.min(1, dt * 16));
    }

    const targetEarL = 0.22 + this.squatBlend * 0.58 + Math.sin(stride * 2) * (isWalk ? 0.09 : 0.14);
    const targetEarR = 0.22 + this.squatBlend * 0.58 + Math.cos(stride * 2) * (isWalk ? 0.09 : 0.14);
    this.earVelL += ((targetEarL - this.earAngleL) * 115 - this.earVelL * 12) * dt;
    this.earVelR += ((targetEarR - this.earAngleR) * 115 - this.earVelR * 12) * dt;
    this.earAngleL += this.earVelL * dt;
    this.earAngleR += this.earVelR * dt;

    this.player.leftEar.rotation.x = THREE.MathUtils.clamp(this.earAngleL, -0.35, 1.15);
    this.player.rightEar.rotation.x = THREE.MathUtils.clamp(this.earAngleR, -0.35, 1.15);
    const earSway = THREE.MathUtils.clamp(vx * 0.024, -0.22, 0.22);
    this.player.leftEar.rotation.z = 0.18 + earSway;
    this.player.rightEar.rotation.z = -0.18 + earSway;
    this.player.backBow.rotation.x = 0.12 + this.squatBlend * 0.32 + Math.sin(stride * 2) * 0.1;

    const shadowScale = Math.max(0.45, 1 - this.playerY * 0.16);
    this.player.shadow.scale.setScalar(shadowScale);
    this.player.shadow.material.opacity = 0.22 * shadowScale;

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
      this.player.rig.visible = Math.floor(this.invincibleTimer * 16) % 2 === 0;
    } else {
      this.player.rig.visible = true;
    }

    if (this.stretchGlowTimer > 0) {
      this.stretchGlowTimer = Math.max(0, this.stretchGlowTimer - dt);
    }

    if (this.state === 'playing' && (this.boostTimer > 0 || this.stretchGlowTimer > 0 || this.combo >= 8)) {
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = this.boostTimer > 0 || this.stretchGlowTimer > 0 ? 0.045 : 0.09;
        this.particles.emitSprintTrail(new THREE.Vector3(this.playerX, this.playerY + (isWalk ? 0.35 : 0), 0.25));
      }
    }

    if (this.hitShake > 0) this.hitShake = Math.max(0, this.hitShake - dt * 3.5);
    const shakeX = Math.sin(this.elapsed * 45) * this.hitShake * 0.16;
    const shakeY = Math.cos(this.elapsed * 38) * this.hitShake * 0.1;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, this.playerX * 0.36 + shakeX, Math.min(1, dt * 6));
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, 4.25 + this.playerY * 0.18 + shakeY, Math.min(1, dt * 6));
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, this._isPortrait ? 9.6 : 8.2, Math.min(1, dt * 6));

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
    if (this.walkCelebrateTimer > 0) this.walkCelebrateTimer -= dt;

    if (mode.durationSec > 0 && this.runElapsed >= mode.durationSec) {
      this._completeWorkout();
      return;
    }

    if (mode.isWalk) {
      this._updateWalkGameplay(dt, worldSpeed, mode);
    } else {
      this._updateCardioGameplay(dt, worldSpeed, mode);
    }

    // Collectibles shared across all modes (Strawberries, Flowers, Hearts, Hydration Bottles, Stars)
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const col = this.collectibles[i];
      col.z += worldSpeed * dt;
      col.mesh.position.z = col.z;
      col.mesh.position.y = col.baseY + Math.sin(this.elapsed * 4 + col.phase) * 0.14;
      col.mesh.rotation.y += dt * 2.4;

      if (!col.collected && Math.abs(col.z) < 1.15) {
        const dx = Math.abs(this.playerX - LANE_X[col.lane]);
        const playerCenterY = this.playerY + (this.isSquatting ? 0.55 : 0.95);
        const dy = Math.abs(playerCenterY - col.mesh.position.y);
        if (dx < 1.15 && dy < 1.3) {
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

  _updateWalkGameplay(dt, worldSpeed, mode) {
    const nowMs = performance.now();
    // Smooth walking step cadence when not receiving active camera steps (e.g. Touch/Keyboard or light stroll)
    if (nowMs - this.lastCameraStepMs > 1800) {
      this.stepAcc += dt * 1.72;
      while (this.stepAcc >= 1) {
        this.stepAcc -= 1;
        this.stepsCount += 1;
        this._addJarProgress(0.65);
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._spawnWalkPattern();
      const progress = Math.min(1, this.runElapsed / 300);
      const baseInt = THREE.MathUtils.lerp(mode.spawnInterval, mode.minSpawnInterval, progress);
      this.spawnTimer = baseInt * (0.94 + Math.random() * 0.14);
    }

    const hands = this._getActiveHands(0);
    let upcomingWalk = null;

    for (let i = this.walkEvents.length - 1; i >= 0; i--) {
      const ev = this.walkEvents[i];
      ev.z += worldSpeed * dt;
      ev.mesh.position.z = ev.z;

      if (ev.type === 'bubble') {
        const bobY = ev.baseY + Math.sin(this.elapsed * 3.1 + ev.phase) * 0.24;
        ev.mesh.position.y = bobY;
        const u = ev.mesh.userData;
        if (u?.innerCharm) u.innerCharm.rotation.y += dt * 2.2;
        if (u?.haloRing) u.haloRing.rotation.z += dt * 1.4;

        // Generous pop window as the bubble floats near the player!
        if (!ev.completed && ev.z > -4.6 && ev.z < 2.2) {
          const matchingHand = ev.side === 'left' ? hands.left || hands.both : hands.right || hands.both;
          if (matchingHand) {
            ev.completed = true;
            this.bubblesPopped += 1;
            this.combo += 1;
            this.maxCombo = Math.max(this.maxCombo, this.combo);
            this.score += 120;
            this.earVelL += 3.0;
            this.earVelR += 3.0;
            this.squashY = 1.12;
            this.squashXZ = 0.92;
            const popPos = ev.mesh.position.clone();
            this.particles.emitCollectBurst(popPos, ev.side === 'left' ? '#FF7FB6' : '#7ADFFF');
            this.particles.emitCollectBurst(popPos, '#FFE17D');
            this.callbacks.onSoundEvent?.('pop');
            if (this.bubblesPopped % 3 === 1) {
              this.callbacks.onCoachEvent?.('bubble_pop');
            }
            this.walkCelebrateText = 'POP! SPARKLY~ ✨';
            this.walkCelebrateTimer = 0.85;
            this._addJarProgress(16);
            this.scene.remove(ev.mesh);
            this.walkEvents.splice(i, 1);
            continue;
          }
        }

        const tti = -ev.z / Math.max(worldSpeed, 1);
        if (!ev.completed && tti > -0.15 && tti < 2.3) {
          if (!upcomingWalk || ev.z > upcomingWalk.z) upcomingWalk = ev;
        }
      } else if (ev.type === 'stretch') {
        const u = ev.mesh.userData;
        if (u?.hangingStars) {
          u.hangingStars.forEach((st, idx) => {
            st.rotation.y += dt * 2.0;
            st.position.y = 2.72 + Math.sin(this.elapsed * 3 + idx) * 0.1;
          });
        }
        if (u?.bow) {
          u.bow.rotation.z = Math.sin(this.elapsed * 2.4) * 0.08;
        }

        if (!ev.completed && ev.z > -4.8 && ev.z < 2.0 && hands.both) {
          ev.completed = true;
          this.stretchesCount += 1;
          this.combo += 2;
          this.maxCombo = Math.max(this.maxCombo, this.combo);
          this.score += 180;
          this.stretchGlowTimer = 3.2;
          this.squashY = 1.16;
          this.squashXZ = 0.9;
          for (const lx of LANE_X) {
            this.particles.emitCollectBurst(new THREE.Vector3(lx, 2.3, ev.z), '#FFE17D');
            this.particles.emitCollectBurst(new THREE.Vector3(lx, 1.8, ev.z), '#FF9CC2');
          }
          this.callbacks.onSoundEvent?.('stretch');
          this.callbacks.onCoachEvent?.('stretch_done');
          this.walkCelebrateText = 'LOVELY STRETCH! ✨';
          this.walkCelebrateTimer = 1.65;
          this._addJarProgress(24);
        }

        const tti = -ev.z / Math.max(worldSpeed, 1);
        if (!ev.completed && tti > -0.1 && tti < 2.9) {
          if (!upcomingWalk || ev.type === 'stretch') upcomingWalk = ev;
        }
      } else if (ev.type === 'rainbow') {
        const tti = -(ev.z - ev.length * 0.4) / Math.max(worldSpeed, 1);
        if (tti > 0.1 && tti < 2.2) {
          if (!upcomingWalk) upcomingWalk = ev;
        }
      }

      if (ev.z > 16) {
        this.scene.remove(ev.mesh);
        this.walkEvents.splice(i, 1);
      }
    }

    if (this.walkCelebrateTimer > 0 && this.walkCelebrateText) {
      this._setCue(this.walkCelebrateText, 'nice');
    } else if (upcomingWalk) {
      if (upcomingWalk.type === 'stretch') {
        this._setCue('STRETCH UP! ♡', 'stretch');
      } else if (upcomingWalk.type === 'bubble') {
        this._setCue(
          upcomingWalk.side === 'left' ? '← RAISE LEFT HAND! ✨' : 'RAISE RIGHT HAND! → ✨',
          upcomingWalk.side === 'left' ? 'left' : 'right'
        );
      } else if (upcomingWalk.type === 'rainbow') {
        if (upcomingWalk.lane < this.playerLane) this._setCue('← RAINBOW LANE! ♡', 'left');
        else if (upcomingWalk.lane > this.playerLane) this._setCue('RAINBOW LANE! → ♡', 'right');
        else this._setCue('RAINBOW LANE! ✨', 'stay');
      }
    } else {
      this._setCue('', '');
    }
  }

  _updateCardioGameplay(dt, worldSpeed, mode) {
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
        if (obs.lanes.includes(this.playerLane)) {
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
        if (this.combo % 4 === 0) this.niceJobTimer = 0.75;
        if (this.combo === 6 || this.combo === 12 || this.combo === 20) {
          this.callbacks.onCoachEvent?.('combo');
        }
      }

      if (obs.z > 12) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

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
  }

  _handleCollect(col) {
    const mult = this.boostTimer > 0 ? 2 : 1;
    const isWalk = this.isWalkMode();
    if (col.type === 'strawberry') {
      this.strawberries += 1;
      this.score += 50 * mult;
      if (isWalk) this._addJarProgress(10);
      else this.stamina = Math.min(100, this.stamina + 8);
      this.particles.emitCollectBurst(col.mesh.position, '#E61C4D');
      this.callbacks.onSoundEvent?.('strawberry');
    } else if (col.type === 'flower') {
      this.score += 65 * mult;
      if (isWalk) this._addJarProgress(8);
      this.particles.emitCollectBurst(col.mesh.position, '#FFAED6');
      this.callbacks.onSoundEvent?.('sparkle');
    } else if (col.type === 'heart') {
      this.score += 90 * mult;
      if (isWalk) this._addJarProgress(12);
      else this.stamina = Math.min(100, this.stamina + 16);
      this.particles.emitCollectBurst(col.mesh.position, '#FF6F9F');
      this.callbacks.onSoundEvent?.('sparkle');
    } else if (col.type === 'ribbon') {
      this.score += 80 * mult;
      if (isWalk) this._addJarProgress(11);
      else this.stamina = Math.min(100, this.stamina + 12);
      this.particles.emitCollectBurst(col.mesh.position, '#FF9CC2');
      this.callbacks.onSoundEvent?.('sparkle');
    } else {
      this.score += 120 * mult;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (isWalk) this._addJarProgress(14);
      else this.stamina = Math.min(100, this.stamina + 14);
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
      isWalk: mode.isWalk,
      score: Math.floor(this.score),
      strawberries: this.strawberries,
      steps: this.stepsCount,
      jarProgress: Math.round(this.jarProgress),
      jarsFilled: this.jarsFilled,
      bubblesPopped: this.bubblesPopped,
      stretches: this.stretchesCount,
      combo: this.combo,
      stamina: Math.round(this.stamina),
      isBoosting: this.boostTimer > 0 || this.stretchGlowTimer > 0,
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
    const estCalories = mode.isWalk
      ? Math.max(
          1,
          Math.round(durationMin * 3.8 + this.stepsCount * 0.04 + this.bubblesPopped * 0.25 + this.stretchesCount * 0.4)
        )
      : Math.max(
          1,
          Math.round(durationMin * 6.2 + this.jumpsCount * 0.45 + this.squatsCount * 0.55 + this.dodgesCount * 0.12)
        );

    const summary = {
      isWalk: mode.isWalk,
      modeLabel: mode.modeSummaryLabel,
      durationSec: Math.round(this.runElapsed),
      jumps: this.jumpsCount,
      squats: this.squatsCount,
      steps: this.stepsCount,
      bubblesPopped: this.bubblesPopped,
      stretches: this.stretchesCount,
      jarsFilled: this.jarsFilled,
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
      this.camera.fov = this._isPortrait ? 50 : 42;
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
