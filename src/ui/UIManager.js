function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function renderHeartLivesSvg(lives) {
  let html = '<span class="hud-lives-hearts">';
  for (let i = 0; i < 3; i++) {
    const filled = i < lives;
    html += `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20.5s-7-4.5-8.8-8.6C1.8 8.7 4 5.5 7.4 5.5c2 0 3.5 1.1 4.6 2.6 1.1-1.5 2.6-2.6 4.6-2.6 3.4 0 5.6 3.2 4.2 6.4-1.8 4.1-8.8 8.6-8.8 8.6Z"
        fill="${filled ? '#F25E7C' : 'rgba(242, 94, 124, 0.16)'}"
        stroke="#8C4E65" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`;
  }
  html += '</span>';
  return html;
}

export class UIManager {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this._bindElements();
    this._bindEvents();
    this._bindTouchAndKeyboard();
  }

  _bindElements() {
    this.el = {
      hudLeft: document.getElementById('hud-left'),
      hudTimer: document.getElementById('hud-timer'),
      hudStepsChip: document.getElementById('hud-steps-chip'),
      hudSteps: document.getElementById('hud-steps'),
      hudBerries: document.getElementById('hud-berries'),
      hudScore: document.getElementById('hud-score'),
      hudComboChip: document.getElementById('hud-combo-chip'),
      hudCombo: document.getElementById('hud-combo'),
      hudLivesChip: document.getElementById('hud-lives-chip'),
      hudLives: document.getElementById('hud-lives'),
      hudHiitChip: document.getElementById('hud-hiit-chip'),
      hudHiit: document.getElementById('hud-hiit'),

      staminaLabel: document.getElementById('stamina-label'),
      staminaFill: document.getElementById('stamina-fill'),
      jarSvgIcon: document.getElementById('jar-svg-icon'),
      jarCountBadge: document.getElementById('jar-count-badge'),

      actionCue: document.getElementById('action-cue'),
      actionCueText: document.getElementById('action-cue-text'),

      countdownOverlay: document.getElementById('countdown-overlay'),
      countdownBadge: document.getElementById('countdown-badge'),

      startOverlay: document.getElementById('start-overlay'),
      lowImpactChipStart: document.getElementById('low-impact-chip-start'),
      toggleLowStart: document.getElementById('toggle-low-impact-start'),
      btnEnterCardio: document.getElementById('btn-enter-cardio'),
      btnTouchOnly: document.getElementById('btn-touch-only'),

      calibrationOverlay: document.getElementById('calibration-overlay'),
      cameraStatusPill: document.getElementById('camera-status-pill'),
      calibProgressFill: document.getElementById('calib-progress-fill'),
      calibProgressLabel: document.getElementById('calib-progress-label'),
      btnSkipCalib: document.getElementById('btn-skip-calib'),
      btnBackMenu: document.getElementById('btn-back-menu'),

      pauseOverlay: document.getElementById('pause-overlay'),
      btnPause: document.getElementById('btn-pause'),
      btnResume: document.getElementById('btn-resume'),
      btnRecalibPause: document.getElementById('btn-recalibrate-pause'),
      btnFinishNow: document.getElementById('btn-finish-now'),

      summaryOverlay: document.getElementById('summary-overlay'),
      summaryModeSub: document.getElementById('summary-mode-sub'),
      sumDuration: document.getElementById('sum-duration'),
      sumCalories: document.getElementById('sum-calories'),
      sumStat3Label: document.getElementById('sum-stat3-label'),
      sumStat4Label: document.getElementById('sum-stat4-label'),
      sumJumps: document.getElementById('sum-jumps'),
      sumSquats: document.getElementById('sum-squats'),
      sumBerries: document.getElementById('sum-berries'),
      sumScore: document.getElementById('sum-score'),
      summaryHandsUpHint: document.getElementById('summary-handsup-hint'),
      summaryHandsUpFill: document.getElementById('summary-handsup-fill'),
      btnPlayAgain: document.getElementById('btn-play-again'),
      btnSummarySettings: document.getElementById('btn-summary-settings'),
      btnSummaryMenu: document.getElementById('btn-summary-menu'),

      settingsOverlay: document.getElementById('settings-overlay'),
      btnSettings: document.getElementById('btn-settings'),
      btnCloseSettings: document.getElementById('btn-close-settings'),
      btnSaveSettings: document.getElementById('btn-save-settings'),
      btnRecalibSettings: document.getElementById('btn-recalibrate-settings'),
      sliderJump: document.getElementById('slider-jump'),
      sliderSquat: document.getElementById('slider-squat'),
      sliderLane: document.getElementById('slider-lane'),
      valJump: document.getElementById('val-jump'),
      valSquat: document.getElementById('val-squat'),
      valLane: document.getElementById('val-lane'),
      toggleLowSettings: document.getElementById('toggle-low-impact-settings'),
      toggleBgm: document.getElementById('toggle-bgm'),
      toggleVoice: document.getElementById('toggle-voice'),

      btnMute: document.getElementById('btn-mute'),
      iconSoundOn: document.getElementById('icon-sound-on'),
      iconSoundOff: document.getElementById('icon-sound-off'),

      skyMoodToggle: document.querySelector('.sky-mood-toggle'),
      themeBtns: Array.from(document.querySelectorAll('[data-theme-btn]')),
      durationBtns: Array.from(document.querySelectorAll('[data-duration]')),
      intensityBtns: Array.from(document.querySelectorAll('[data-intensity]')),

      pipCameraBox: document.getElementById('pip-camera-box'),
      laneDots: Array.from(document.querySelectorAll('.lane-dot')),
    };
  }

  _bindEvents() {
    // Sliding Sky Mood Toggle (Day / Sunset / Night)
    this.el.themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const themeId = btn.dataset.themeBtn;
        const idx = btn.dataset.idx || '1';
        this.el.themeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        if (this.el.skyMoodToggle) {
          this.el.skyMoodToggle.dataset.activeIndex = idx;
        }
        document.body.dataset.theme = themeId;
        this.handlers.onThemeChange?.(themeId);
      });
    });

    // Duration selector pills (5 MIN, 10 MIN, 15 MIN, ENDLESS)
    this.el.durationBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const durId = btn.dataset.duration;
        this.el.durationBtns.forEach((b) => b.classList.toggle('active', b === btn));
        this.handlers.onDurationChange?.(durId);
      });
    });

    // Intensity selector pills (Walk / Chill / Sweat)
    this.el.intensityBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const intenId = btn.dataset.intensity;
        this.el.intensityBtns.forEach((b) => b.classList.toggle('active', b === btn));
        const isWalk = intenId === 'walk';
        document.body.dataset.walkMode = isWalk ? 'true' : 'false';
        if (this.el.lowImpactChipStart) {
          this.el.lowImpactChipStart.classList.toggle('hidden', isWalk);
        }
        this.el.btnEnterCardio.textContent = isWalk ? 'START WALK ♡' : 'START RUN ♡';
        this.handlers.onIntensityChange?.(intenId);
      });
    });

    // Sync Low-Impact toggles
    const syncLowImpact = (checked) => {
      this.el.toggleLowStart.checked = checked;
      this.el.toggleLowSettings.checked = checked;
      this.handlers.onLowImpactChange?.(checked);
    };
    this.el.toggleLowStart.addEventListener('change', (e) => syncLowImpact(e.target.checked));
    this.el.toggleLowSettings.addEventListener('change', (e) => syncLowImpact(e.target.checked));

    // Primary CTA ("START RUN ♡" / "START WALK ♡") & Touch/Keyboard Mode
    this.el.btnEnterCardio.addEventListener('click', () => this.handlers.onEnterCardio?.());
    this.el.btnTouchOnly.addEventListener('click', () => this.handlers.onStartTouchOnly?.());

    // Calibration actions
    this.el.btnSkipCalib.addEventListener('click', () => this.handlers.onSkipCalibration?.());
    this.el.btnBackMenu.addEventListener('click', () => this.handlers.onBackToMenu?.());

    // Pause / Resume
    this.el.btnPause.addEventListener('click', () => this.handlers.onPause?.());
    this.el.btnResume.addEventListener('click', () => this.handlers.onResume?.());
    this.el.btnRecalibPause.addEventListener('click', () => this.handlers.onRecalibrate?.());
    this.el.btnFinishNow.addEventListener('click', () => this.handlers.onFinishNow?.());

    // Summary actions
    this.el.btnPlayAgain.addEventListener('click', () => this.handlers.onPlayAgain?.());
    this.el.btnSummarySettings.addEventListener('click', () => this.openSettings());
    this.el.btnSummaryMenu.addEventListener('click', () => this.handlers.onBackToMenu?.());

    // Sound mute toggle with crisp inline SVGs
    this.muted = false;
    this.el.btnMute.addEventListener('click', () => {
      this.muted = !this.muted;
      this.el.iconSoundOn.classList.toggle('hidden', this.muted);
      this.el.iconSoundOff.classList.toggle('hidden', !this.muted);
      this.handlers.onMuteChange?.(this.muted);
    });

    // Settings modal
    this.el.btnSettings.addEventListener('click', () => this.openSettings());
    this.el.btnCloseSettings.addEventListener('click', () => this.closeSettings());
    this.el.btnSaveSettings.addEventListener('click', () => this.closeSettings());
    this.el.btnRecalibSettings.addEventListener('click', () => {
      this.closeSettings();
      this.handlers.onRecalibrate?.();
    });

    const emitSensitivity = () => {
      const jump = parseFloat(this.el.sliderJump.value);
      const squat = parseFloat(this.el.sliderSquat.value);
      const lane = parseFloat(this.el.sliderLane.value);
      this.el.valJump.textContent = `${jump.toFixed(1)}x`;
      this.el.valSquat.textContent = `${squat.toFixed(1)}x`;
      this.el.valLane.textContent = `${lane.toFixed(1)}x`;
      this.handlers.onSensitivityChange?.({
        jumpSensitivity: jump,
        squatSensitivity: squat,
        laneSensitivity: lane,
      });
    };
    this.el.sliderJump.addEventListener('input', emitSensitivity);
    this.el.sliderSquat.addEventListener('input', emitSensitivity);
    this.el.sliderLane.addEventListener('input', emitSensitivity);

    this.el.toggleBgm.addEventListener('change', (e) => this.handlers.onBgmChange?.(e.target.checked));
    this.el.toggleVoice.addEventListener('change', (e) => this.handlers.onVoiceChange?.(e.target.checked));
  }

  _bindTouchAndKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          e.preventDefault();
          this.handlers.onManualInput?.('left');
          break;
        case 'ArrowRight':
        case 'KeyD':
          e.preventDefault();
          this.handlers.onManualInput?.('right');
          break;
        case 'KeyQ':
          e.preventDefault();
          this.handlers.onManualInput?.('handLeft');
          break;
        case 'KeyE':
          e.preventDefault();
          this.handlers.onManualInput?.('handRight');
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          e.preventDefault();
          this.handlers.onManualInput?.('jump');
          break;
        case 'ArrowDown':
        case 'KeyS':
          e.preventDefault();
          this.handlers.onManualInput?.('squat');
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.handlers.onManualInput?.('boost');
          break;
        case 'Escape':
        case 'KeyP':
          this.handlers.onManualInput?.('pause');
          break;
        default:
          break;
      }
    });

    const canvas = document.getElementById('game-canvas');
    let startX = 0;
    let startY = 0;
    let tracking = false;

    canvas.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );

    canvas.addEventListener(
      'touchend',
      (e) => {
        if (!tracking || e.changedTouches.length === 0) return;
        tracking = false;
        const endX = e.changedTouches[0].clientX;
        const dx = endX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        const dist = Math.hypot(dx, dy);
        if (dist < 28) {
          // Gentle tap on left/right side pops bubbles in Cozy Walk mode!
          this.handlers.onManualInput?.(endX < window.innerWidth * 0.5 ? 'handLeft' : 'handRight');
          return;
        }

        if (Math.abs(dx) > Math.abs(dy)) {
          this.handlers.onManualInput?.(dx > 0 ? 'right' : 'left');
        } else {
          this.handlers.onManualInput?.(dy < 0 ? 'jump' : 'squat');
        }
      },
      { passive: true }
    );
  }

  fadeOutIntro() {
    this.el.startOverlay.classList.add('fading-out');
  }

  showScreen(state, hasCamera = false) {
    document.body.dataset.screen = state;
    if (state === 'menu') {
      this.el.startOverlay.classList.remove('fading-out');
    }

    this.el.startOverlay.classList.toggle('hidden', state !== 'menu');
    this.el.calibrationOverlay.classList.toggle('hidden', state !== 'calibrating');
    this.el.countdownOverlay.classList.toggle('hidden', state !== 'countdown');
    this.el.pauseOverlay.classList.toggle('hidden', state !== 'paused');
    this.el.summaryOverlay.classList.toggle('hidden', state !== 'summary');

    const inRun = state === 'playing' || state === 'paused';
    this.el.hudLeft.classList.toggle('hidden', !inRun);
    this.el.btnPause.classList.toggle('hidden', state !== 'playing');

    this.el.pipCameraBox.classList.toggle('hidden', !hasCamera || state === 'menu' || state === 'transitioning');
    this.el.summaryHandsUpHint.classList.toggle('hidden', !hasCamera || state !== 'summary');

    if (state !== 'playing') {
      this.setActionCue('', '');
    }
  }

  openSettings() {
    this.el.settingsOverlay.classList.remove('hidden');
    this.handlers.onSettingsOpen?.();
  }

  closeSettings() {
    this.el.settingsOverlay.classList.add('hidden');
    this.handlers.onSettingsClose?.();
  }

  setCameraStatus(msg) {
    this.el.cameraStatusPill.textContent = msg;
  }

  setHandsUpProgress(progress01, isSummary = false) {
    const pct = Math.round(Math.max(0, Math.min(1, progress01)) * 100);
    if (isSummary) {
      this.el.summaryHandsUpFill.style.width = `${pct}%`;
    } else {
      this.el.calibProgressFill.style.width = `${pct}%`;
      this.el.calibProgressLabel.textContent =
        pct > 0 ? `Hold both hands up... ${pct}% ✨` : 'Raise both hands to start ♡';
    }
  }

  setCountdown(text) {
    this.el.countdownBadge.textContent = text;
    this.el.countdownBadge.style.animation = 'none';
    void this.el.countdownBadge.offsetWidth;
    this.el.countdownBadge.style.animation = '';
  }

  setActiveLaneDot(laneIdx) {
    this.el.laneDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === laneIdx);
    });
  }

  setActionCue(text, type) {
    if (!text) {
      this.el.actionCue.classList.add('hidden');
      return;
    }
    this.el.actionCueText.textContent = text;
    this.el.actionCue.dataset.type = type || '';
    this.el.actionCue.classList.remove('hidden');
  }

  updateHud(data) {
    const isWalk = Boolean(data.isWalk);
    this.el.hudTimer.textContent = formatTime(data.remainingSec);
    this.el.hudBerries.textContent = String(data.strawberries);
    this.el.hudScore.textContent = String(data.score);

    // Cozy Walk Step Counter Pill
    this.el.hudStepsChip.classList.toggle('hidden', !isWalk);
    if (isWalk) {
      this.el.hudSteps.textContent = String(data.steps || 0);
    }

    if (data.combo >= 2) {
      this.el.hudCombo.textContent = `x${data.combo} ✨`;
      this.el.hudComboChip.classList.remove('hidden');
    } else {
      this.el.hudComboChip.classList.add('hidden');
    }

    if (Number.isFinite(data.lives)) {
      this.el.hudLives.innerHTML = renderHeartLivesSvg(data.lives);
      this.el.hudLivesChip.classList.remove('hidden');
    } else {
      this.el.hudLivesChip.classList.add('hidden');
    }

    if (data.hiitPhase) {
      this.el.hudHiit.textContent = data.hiitPhase === 'work' ? 'SWEAT! ✨' : 'CHILL ♡';
      this.el.hudHiitChip.classList.remove('hidden');
    } else {
      this.el.hudHiitChip.classList.add('hidden');
    }

    // Sparkle Bar (Cardio) vs Berry Jar Progress Bar (Cozy Walk)
    if (isWalk) {
      this.el.staminaLabel.textContent = 'BERRY JAR';
      this.el.jarSvgIcon.classList.remove('hidden');
      this.el.staminaFill.style.width = `${Math.max(5, data.jarProgress || 0)}%`;
      this.el.staminaFill.classList.add('berry-jar-fill');
      this.el.staminaFill.classList.toggle('boosting', data.isBoosting);
      if ((data.jarsFilled || 0) > 0) {
        this.el.jarCountBadge.textContent = `×${data.jarsFilled}`;
        this.el.jarCountBadge.classList.remove('hidden');
      } else {
        this.el.jarCountBadge.classList.add('hidden');
      }
    } else {
      this.el.staminaLabel.textContent = 'SPARKLE';
      this.el.jarSvgIcon.classList.add('hidden');
      this.el.jarCountBadge.classList.add('hidden');
      this.el.staminaFill.style.width = `${Math.max(4, data.stamina)}%`;
      this.el.staminaFill.classList.remove('berry-jar-fill');
      this.el.staminaFill.classList.toggle('boosting', data.isBoosting);
    }
  }

  showSummary(summary, hasCamera) {
    if (summary.isWalk) {
      const jarsText = summary.jarsFilled > 0 ? `${summary.jarsFilled} Berry Jars 🍓` : 'Cozy Stroll ✨';
      this.el.summaryModeSub.textContent = `${summary.modeLabel} • ${jarsText}`;
      this.el.sumStat3Label.textContent = 'Steps';
      this.el.sumStat4Label.textContent = 'Pops & Stretches';
      this.el.sumJumps.textContent = String(summary.steps || 0);
      this.el.sumSquats.textContent = String((summary.bubblesPopped || 0) + (summary.stretches || 0));
    } else {
      this.el.summaryModeSub.textContent = `${summary.modeLabel} • Best Streak x${summary.maxCombo}`;
      this.el.sumStat3Label.textContent = 'Jumps';
      this.el.sumStat4Label.textContent = 'Squats';
      this.el.sumJumps.textContent = String(summary.jumps);
      this.el.sumSquats.textContent = String(summary.squats);
    }
    this.el.sumDuration.textContent = formatTime(summary.durationSec);
    this.el.sumCalories.textContent = `${summary.calories} kcal`;
    this.el.sumBerries.textContent = String(summary.strawberries);
    this.el.sumScore.textContent = String(summary.score);
    this.setHandsUpProgress(0, true);
    this.showScreen('summary', hasCamera);
  }
}
