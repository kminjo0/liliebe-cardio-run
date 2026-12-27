/**
 * Upper-body / half-body friendly motion interpreter for iPad tabletop stand.
 * Uses shoulders, nose, and wrists normalized by shoulder width so distance varies gracefully.
 */
export class MotionInterpreter {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;

    this.lowImpact = false;
    this.settings = {
      jumpSensitivity: 1.0,  // 0.6 (less sensitive) .. 1.5 (more sensitive)
      squatSensitivity: 1.0, // 0.6 .. 1.5
      laneSensitivity: 1.0,  // 0.6 .. 1.5
    };

    this.calibrated = false;
    this.baseX = 0.5;       // Mirrored horizontal center (0 = left, 1 = right)
    this.baseY = 0.5;       // Vertical shoulder midpoint (0 = top, 1 = bottom)
    this.baseWidth = 0.24;  // Normalized shoulder width

    // Smoothed pose signals
    this.smoothX = 0.5;
    this.smoothY = 0.5;
    this.smoothWidth = 0.24;
    this.prevSmoothY = 0.5;
    this.hasSample = false;

    // Lane state with hysteresis deadzone
    this.currentLane = 1;

    // Action states & cooldowns
    this.isSquatting = false;
    this.lastJumpMs = 0;
    this.jumpReady = true;
    this.handsUpHoldMs = 0;
    this.handsUpTriggered = false;
    this.lastTimestampMs = 0;

    // Cadence (run-in-place / rhythmic bounce) & walking step detector
    this.yHistory = [];
    this.cadence = 0;
    this.walkMode = false;
    this.lastStepMs = 0;
    this.stepDir = 0;
    this.stepPeakY = 0.5;
  }

  setWalkMode(enabled) {
    this.walkMode = Boolean(enabled);
  }

  setLowImpact(enabled) {
    this.lowImpact = Boolean(enabled);
  }

  updateSettings(partial) {
    Object.assign(this.settings, partial);
  }

  resetCalibration() {
    this.calibrated = false;
    this.handsUpHoldMs = 0;
    this.handsUpTriggered = false;
    this.currentLane = 1;
    this.isSquatting = false;
  }

  resetHandsUpHold() {
    this.handsUpHoldMs = 0;
    this.handsUpTriggered = false;
  }

  /**
   * Process one pose frame.
   * @param {Array|null} landmarks 33 MediaPipe pose landmarks
   * @param {number} nowMs timestamp in ms
   * @param {string} appState 'menu' | 'calibrating' | 'countdown' | 'playing' | 'paused' | 'summary'
   */
  process(landmarks, nowMs, appState) {
    const dtMs = this.lastTimestampMs > 0 ? Math.min(120, Math.max(16, nowMs - this.lastTimestampMs)) : 45;
    this.lastTimestampMs = nowMs;

    if (!landmarks || landmarks.length < 17) {
      this.handsUpHoldMs = Math.max(0, this.handsUpHoldMs - dtMs * 1.5);
      this.callbacks.onHandsUpProgress?.(this.handsUpHoldMs / 1500, false);
      this.callbacks.onHandRaiseState?.({ left: false, right: false, both: false });
      return;
    }

    const ls = landmarks[11];
    const rs = landmarks[12];
    const lw = landmarks[15];
    const rw = landmarks[16];
    const nose = landmarks[0];

    if (!ls || !rs || (ls.visibility ?? 1) < 0.35 || (rs.visibility ?? 1) < 0.35) {
      this.handsUpHoldMs = Math.max(0, this.handsUpHoldMs - dtMs * 1.5);
      this.callbacks.onHandsUpProgress?.(this.handsUpHoldMs / 1500, false);
      this.callbacks.onHandRaiseState?.({ left: false, right: false, both: false });
      return;
    }

    // Mirror X so moving physically right maps to larger X (right lane on mirrored iPad screen)
    const rawMidX = (ls.x + rs.x) * 0.5;
    const mirroredX = 1 - rawMidX;
    const rawMidY = (ls.y + rs.y) * 0.5;
    const rawWidth = Math.max(0.11, Math.hypot(ls.x - rs.x, ls.y - rs.y));

    if (!this.hasSample) {
      this.smoothX = mirroredX;
      this.smoothY = rawMidY;
      this.prevSmoothY = rawMidY;
      this.smoothWidth = rawWidth;
      this.stepPeakY = rawMidY;
      this.hasSample = true;
    } else {
      this.prevSmoothY = this.smoothY;
      this.smoothX += (mirroredX - this.smoothX) * 0.36;
      this.smoothY += (rawMidY - this.smoothY) * 0.42;
      this.smoothWidth += (rawWidth - this.smoothWidth) * 0.12;
    }

    // Detect "Hands Up" & individual mirrored left/right hand raises:
    // On mirrored front camera, user's anatomical left wrist (lw, #15) appears on screen-LEFT,
    // and anatomical right wrist (rw, #16) appears on screen-RIGHT.
    const leftWristVis = lw && (lw.visibility ?? 1) > 0.32;
    const rightWristVis = rw && (rw.visibility ?? 1) > 0.32;
    const shoulderRefY = rawMidY - 0.025;
    const gentleHandRefY = rawMidY + 0.01;
    const leftHandUp = Boolean(leftWristVis && lw.y < gentleHandRefY);
    const rightHandUp = Boolean(rightWristVis && rw.y < gentleHandRefY);
    const handsUp =
      leftWristVis &&
      rightWristVis &&
      lw.y < shoulderRefY &&
      rw.y < shoulderRefY;

    // 1. Calibration or Hands-Free Restart hold (1.5 seconds)
    if (appState === 'calibrating' || appState === 'summary') {
      if (handsUp) {
        this.handsUpHoldMs = Math.min(1500, this.handsUpHoldMs + dtMs);
        const progress = this.handsUpHoldMs / 1500;
        this.callbacks.onHandsUpProgress?.(progress, true);

        if (this.handsUpHoldMs >= 1500 && !this.handsUpTriggered) {
          this.handsUpTriggered = true;
          this.baseX = this.smoothX;
          this.baseY = this.smoothY;
          this.baseWidth = Math.max(0.14, this.smoothWidth);
          this.calibrated = true;
          this.currentLane = 1;
          if (appState === 'calibrating') {
            this.callbacks.onCalibrated?.({
              baseX: this.baseX,
              baseY: this.baseY,
              baseWidth: this.baseWidth,
            });
          } else {
            this.callbacks.onHandsUpRestart?.();
          }
        }
      } else {
        this.handsUpHoldMs = Math.max(0, this.handsUpHoldMs - dtMs * 1.4);
        if (this.handsUpHoldMs < 200) {
          this.handsUpTriggered = false;
        }
        this.callbacks.onHandsUpProgress?.(this.handsUpHoldMs / 1500, false);
      }
      return;
    }

    // 2. Active Gameplay Tracking
    if (appState !== 'playing') {
      this.callbacks.onHandsUpProgress?.(0, handsUp);
      this.callbacks.onHandRaiseState?.({ left: false, right: false, both: false });
      return;
    }

    // Auto-seed baseline if player jumped into game without calibration
    if (!this.calibrated) {
      this.baseX = this.smoothX;
      this.baseY = this.smoothY;
      this.baseWidth = Math.max(0.14, this.smoothWidth);
      this.calibrated = true;
    }

    this.callbacks.onHandsUpProgress?.(0, handsUp);
    this.callbacks.onHandRaiseState?.({
      left: leftHandUp,
      right: rightHandUp,
      both: leftHandUp && rightHandUp,
    });

    // --- A. Horizontal Lane Shifting (Deadzone + Hysteresis) ---
    const normDx = (this.smoothX - this.baseX) / Math.max(0.18, this.baseWidth);
    const enterThresh = 0.44 / this.settings.laneSensitivity;
    const exitThresh = enterThresh * 0.58;

    let nextLane = this.currentLane;
    if (this.currentLane === 1) {
      if (normDx < -enterThresh) nextLane = 0;
      else if (normDx > enterThresh) nextLane = 2;
    } else if (this.currentLane === 0) {
      if (normDx > enterThresh) nextLane = 2;
      else if (normDx > -exitThresh) nextLane = 1;
    } else if (this.currentLane === 2) {
      if (normDx < -enterThresh) nextLane = 0;
      else if (normDx < exitThresh) nextLane = 1;
    }

    if (nextLane !== this.currentLane) {
      this.currentLane = nextLane;
      this.callbacks.onLaneChange?.(nextLane);
    }

    // --- B. Vertical Displacement (Jump & Squat — skipped in Cozy Walk mode) ---
    if (!this.walkMode) {
      const lift = (this.baseY - this.smoothY) / this.baseWidth;
      const drop = -lift;
      const verticalVel = (this.prevSmoothY - this.smoothY) / Math.max(0.016, dtMs / 1000);

      // Squat detection with hysteresis
      const squatEnter = 0.42 / this.settings.squatSensitivity;
      const squatExit = squatEnter * 0.62;
      if (!this.isSquatting && drop > squatEnter) {
        this.isSquatting = true;
      } else if (this.isSquatting && drop < squatExit) {
        this.isSquatting = false;
      }
      this.callbacks.onSquatState?.(this.isSquatting);

      // Jump detection (or Low-Impact hands-up / gentle lift!)
      if (this.lowImpact) {
        const gentleLiftThresh = 0.16 / this.settings.jumpSensitivity;
        const headRefY = nose ? nose.y : rawMidY - 0.08;
        const highHands = leftWristVis && rightWristVis && lw.y < headRefY + 0.04 && rw.y < headRefY + 0.04;
        const wantsJump = highHands || (!this.isSquatting && lift > gentleLiftThresh);
        if (wantsJump && this.jumpReady && nowMs - this.lastJumpMs > 620) {
          this.lastJumpMs = nowMs;
          this.jumpReady = false;
          this.callbacks.onJump?.(highHands ? 'hands' : 'jump');
        } else if (!wantsJump) {
          this.jumpReady = true;
        }
      } else {
        const jumpThresh = 0.24 / this.settings.jumpSensitivity;
        if (!this.isSquatting && lift > jumpThresh && verticalVel > 0.12 && this.jumpReady && nowMs - this.lastJumpMs > 520) {
          this.lastJumpMs = nowMs;
          this.jumpReady = false;
          this.callbacks.onJump?.('jump');
        } else if (lift < jumpThresh * 0.48) {
          this.jumpReady = true;
        }
      }
    } else if (this.isSquatting) {
      this.isSquatting = false;
      this.callbacks.onSquatState?.(false);
    }

    // --- C. Running / Walking-in-Place Cadence & Individual Step Counter ---
    const stepDy = this.smoothY - this.prevSmoothY;
    const stepMinAmp = 0.022 * this.baseWidth;
    if (Math.abs(stepDy) > 0.002) {
      const dir = stepDy > 0 ? 1 : -1;
      if (this.stepDir !== 0 && dir !== this.stepDir) {
        const swing = Math.abs(this.smoothY - this.stepPeakY);
        if (swing >= stepMinAmp && nowMs - this.lastStepMs > 320) {
          this.lastStepMs = nowMs;
          this.callbacks.onStep?.();
        }
        this.stepPeakY = this.smoothY;
      } else if (
        (dir === 1 && this.smoothY > this.stepPeakY) ||
        (dir === -1 && this.smoothY < this.stepPeakY)
      ) {
        this.stepPeakY = this.smoothY;
      }
      this.stepDir = dir;
    }

    this.yHistory.push({ t: nowMs, y: this.smoothY });
    while (this.yHistory.length > 0 && nowMs - this.yHistory[0].t > 1250) {
      this.yHistory.shift();
    }

    if (this.yHistory.length >= 8) {
      let minY = 1;
      let maxY = 0;
      let reversals = 0;
      let lastDir = 0;
      for (let i = 1; i < this.yHistory.length; i++) {
        const y = this.yHistory[i].y;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        const dy = y - this.yHistory[i - 1].y;
        if (Math.abs(dy) > 0.0035) {
          const dir = dy > 0 ? 1 : -1;
          if (lastDir !== 0 && dir !== lastDir) reversals += 1;
          lastDir = dir;
        }
      }
      const amp = (maxY - minY) / this.baseWidth;
      const minAmp = this.walkMode ? 0.026 : 0.045;
      const rhythmic = amp > minAmp && amp < 0.55 && reversals >= 3;
      const targetCadence = rhythmic ? Math.min(1, (reversals - 2) / 5) : 0;
      this.cadence += (targetCadence - this.cadence) * 0.18;
      this.callbacks.onCadence?.(this.cadence);
    }
  }
}
