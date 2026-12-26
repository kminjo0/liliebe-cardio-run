import './styles/liliebe.css';
import { CardioRunnerGame } from './game/CardioRunnerGame.js';
import { PoseTracker } from './pose/PoseTracker.js';
import { MotionInterpreter } from './pose/MotionInterpreter.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { ChibiCoach } from './ui/ChibiCoach.js';
import { UIManager } from './ui/UIManager.js';

class LiliebeCardioApp {
  constructor() {
    this.appState = 'menu'; // 'menu' | 'calibrating' | 'countdown' | 'playing' | 'paused' | 'summary'
    this.cameraReady = false;
    this.cameraInitialized = false;
    this.wakeLock = null;
    this.countdownTimer = null;
    this.wasPlayingBeforeSettings = false;

    this.sound = new SoundEngine();

    this.coach = new ChibiCoach(
      document.getElementById('coach-bubble-text'),
      document.getElementById('chibi-avatar-slot'),
      this.sound
    );

    this.game = new CardioRunnerGame(document.getElementById('game-canvas'), {
      onHudUpdate: (data) => this.ui.updateHud(data),
      onCueChange: (text, type) => this.ui.setActionCue(text, type),
      onCoachEvent: (evt) => this.coach.react(evt),
      onSoundEvent: (sfx) => this.sound.play(sfx),
      onWorkoutComplete: (summary) => this._handleWorkoutComplete(summary),
    });

    this.motion = new MotionInterpreter({
      onHandsUpProgress: (progress, handsUp) => {
        this.pose?.setHandsUpVisual(handsUp);
        if (this.appState === 'calibrating') {
          this.ui.setHandsUpProgress(progress, false);
        } else if (this.appState === 'summary') {
          this.ui.setHandsUpProgress(progress, true);
        }
      },
      onCalibrated: () => {
        this.sound.play('go');
        this._beginCountdown();
      },
      onHandsUpRestart: () => {
        this.sound.play('go');
        this._beginCountdown();
      },
      onLaneChange: (lane) => {
        this.game.setTargetLane(lane);
        this.ui.setActiveLaneDot(lane);
      },
      onJump: (source) => {
        this.game.triggerJump(source);
      },
      onSquatState: (squatting) => {
        this.game.setSquatHeld(squatting);
      },
      onCadence: (intensity) => {
        this.game.feedCadence(intensity);
      },
    });

    this.pose = new PoseTracker(
      document.getElementById('camera-video'),
      document.getElementById('skeleton-canvas'),
      {
        onStatus: (msg) => this.ui.setCameraStatus(msg),
        onPose: (landmarks, nowMs) => {
          this.motion.process(landmarks, nowMs, this.appState);
        },
      }
    );

    this.ui = new UIManager({
      onThemeChange: (themeId) => {
        this.sound.play('click');
        this.game.setTheme(themeId);
      },
      onModeChange: (modeId) => {
        this.sound.play('click');
        this.game.setMode(modeId);
      },
      onLowImpactChange: (enabled) => {
        this.game.setLowImpact(enabled);
        this.motion.setLowImpact(enabled);
      },
      onEnterCardio: () => this._enterCardioWithCamera(),
      onStartTouchOnly: () => this._enterTouchOnly(),
      onSkipCalibration: () => this._beginCountdown(),
      onBackToMenu: () => this._goToMenu(),
      onPause: () => this._pauseGame(),
      onResume: () => this._resumeGame(),
      onRecalibrate: () => this._enterCalibration(),
      onFinishNow: () => this.game.finishRunEarly(),
      onPlayAgain: () => this._beginCountdown(),
      onMuteChange: (muted) => this.sound.setMuted(muted),
      onBgmChange: (enabled) => this.sound.setBgmEnabled(enabled),
      onVoiceChange: (enabled) => this.sound.setVoiceEnabled(enabled),
      onSensitivityChange: (sens) => this.motion.updateSettings(sens),
      onSettingsOpen: () => {
        this.wasPlayingBeforeSettings = this.appState === 'playing';
        if (this.wasPlayingBeforeSettings) {
          this.game.pauseRun();
        }
      },
      onSettingsClose: () => {
        if (this.wasPlayingBeforeSettings && this.appState === 'playing') {
          this.game.resumeRun();
        }
        this.wasPlayingBeforeSettings = false;
      },
      onManualInput: (action) => this._handleManualInput(action),
    });

    // Re-acquire Screen Wake Lock when returning to Safari tab on iPad
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && ['calibrating', 'countdown', 'playing'].includes(this.appState)) {
        this._requestWakeLock();
      }
    });

    this.ui.showScreen('menu', false);
    this.coach.react('welcome');
  }

  // --- Screen Wake Lock (prevents iPad screen dimming/sleeping during workout) ---

  async _requestWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      if (this.wakeLock && !this.wakeLock.released) return;
      this.wakeLock = await navigator.wakeLock.request('screen');
    } catch (_) {
      // Gracefully ignore if browser restricts wakeLock
    }
  }

  async _releaseWakeLock() {
    if (this.wakeLock) {
      try {
        await this.wakeLock.release();
      } catch (_) {}
      this.wakeLock = null;
    }
  }

  // --- Flow Transitions ---

  async _enterCardioWithCamera() {
    // 1. Synchronously unlock AudioContext & SpeechSynthesis inside iPad tap handler
    this.sound.unlock();
    this.sound.play('click');
    this.sound.startBgm();

    // 2. Request Screen Wake Lock
    this._requestWakeLock();

    // 3. Move to calibration screen while initializing camera + MediaPipe Lite
    this._enterCalibration();

    if (!this.cameraInitialized) {
      this.cameraInitialized = true;
      try {
        await this.pose.init();
        this.cameraReady = true;
        this.ui.showScreen(this.appState, true);
      } catch (err) {
        console.warn('Camera / PoseTracker fallback:', err);
        this.cameraReady = false;
        this.cameraInitialized = false;
        this.ui.setCameraStatus(
          'Kamera tidak aktif — bisa klik "Mulai Langsung ♡" pakai Sentuh/Keyboard!'
        );
        this.coach.react(
          'calibrate',
          'Kamera belum aktif~ Bisa langsung main pakai sentuh atau keyboard ya ♡'
        );
      }
    }
  }

  _enterTouchOnly() {
    this.sound.unlock();
    this.sound.play('click');
    this.sound.startBgm();
    this._requestWakeLock();
    this._beginCountdown();
  }

  _enterCalibration() {
    this._clearCountdown();
    this.appState = 'calibrating';
    this.game.setState('calibrating');
    this.motion.resetCalibration();
    this.ui.setHandsUpProgress(0, false);
    this.ui.showScreen('calibrating', this.cameraReady);
    this.coach.react('calibrate');
    this._requestWakeLock();
  }

  _beginCountdown() {
    this._clearCountdown();
    this.appState = 'countdown';
    this.game.setState('countdown');
    this.motion.resetHandsUpHold();
    this.ui.showScreen('countdown', this.cameraReady);
    this.coach.react('countdown');
    this._requestWakeLock();

    const steps = ['3', '2', '1', 'LARI! ♡'];
    let idx = 0;

    const runStep = () => {
      if (this.appState !== 'countdown') return;
      const label = steps[idx];
      this.ui.setCountdown(label);

      if (idx < 3) {
        this.sound.play('countdown');
        this.sound.speak(label, true);
        idx += 1;
        this.countdownTimer = setTimeout(runStep, 820);
      } else {
        this.sound.play('go');
        this.sound.speak('Lari! Semangat!', true);
        this.countdownTimer = setTimeout(() => {
          if (this.appState !== 'countdown') return;
          this.appState = 'playing';
          this.ui.showScreen('playing', this.cameraReady);
          this.ui.setActiveLaneDot(1);
          this.game.startRun();
        }, 620);
      }
    };

    runStep();
  }

  _clearCountdown() {
    if (this.countdownTimer) {
      clearTimeout(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  _pauseGame() {
    if (this.appState !== 'playing') return;
    this.sound.play('click');
    this.appState = 'paused';
    this.game.pauseRun();
    this.ui.showScreen('paused', this.cameraReady);
  }

  _resumeGame() {
    if (this.appState !== 'paused') return;
    this.sound.play('click');
    this.appState = 'playing';
    this.game.resumeRun();
    this.ui.showScreen('playing', this.cameraReady);
  }

  _handleWorkoutComplete(summary) {
    this.appState = 'summary';
    this.motion.resetHandsUpHold();
    this.ui.showSummary(summary, this.cameraReady);
    this._releaseWakeLock();
  }

  _goToMenu() {
    this._clearCountdown();
    this.sound.play('click');
    this.appState = 'menu';
    this.game.setState('menu');
    this.ui.showScreen('menu', false);
    this.coach.react('welcome');
    this._releaseWakeLock();
  }

  _handleManualInput(action) {
    if (action === 'pause') {
      if (this.appState === 'playing') this._pauseGame();
      else if (this.appState === 'paused') this._resumeGame();
      return;
    }

    if (this.appState !== 'playing') return;
    if (action === 'left') {
      this.game.shiftLane(-1);
      this.ui.setActiveLaneDot(this.game.playerLane);
    } else if (action === 'right') {
      this.game.shiftLane(1);
      this.ui.setActiveLaneDot(this.game.playerLane);
    } else if (action === 'jump') {
      this.game.triggerJump('jump');
    } else if (action === 'squat') {
      this.game.triggerSquat(0.75);
    } else if (action === 'boost') {
      this.game.triggerManualBoost();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__liliebeApp = new LiliebeCardioApp();
});
