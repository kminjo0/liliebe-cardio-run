import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

// Upper-body + torso skeleton connections for half-body iPad framing
const UPPER_CONNECTIONS = [
  [11, 12], // shoulders
  [11, 13], [13, 15], // left arm
  [12, 14], [14, 16], // right arm
  [11, 23], [12, 24], [23, 24], // torso
];

const KEY_JOINTS = [0, 11, 12, 13, 14, 15, 16, 23, 24];

export class PoseTracker {
  constructor(videoEl, overlayCanvasEl, callbacks = {}) {
    this.video = videoEl;
    this.overlay = overlayCanvasEl;
    this.ctx = overlayCanvasEl ? overlayCanvasEl.getContext('2d') : null;
    this.callbacks = callbacks;

    this.landmarker = null;
    this.stream = null;
    this.running = false;
    this.ready = false;
    this.delegate = 'GPU';
    this.lastInferenceMs = 0;
    this.lastVideoTime = -1;
    this.inferenceIntervalMs = 44; // ~22-23 FPS to keep iPad cool while 3D runs 60 FPS
    this._rafId = null;
    this.handsUpActive = false;
  }

  /**
   * Initialize iPadOS Safari front camera + MediaPipe PoseLandmarker Lite (GPU -> CPU fallback)
   */
  async init() {
    this.callbacks.onStatus?.('Meminta izin kamera depan...');

    // Enforce Safari inline autoplay attributes via JS as well as HTML
    this.video.playsInline = true;
    this.video.muted = true;
    this.video.autoplay = true;
    this.video.setAttribute('playsinline', '');
    this.video.setAttribute('webkit-playsinline', '');
    this.video.setAttribute('muted', '');
    this.video.setAttribute('autoplay', '');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Kamera tidak tersedia di browser ini (pastikan membuka via HTTPS).');
    }

    // Light 640x480 @ 30fps keeps iPad cool during long cardio sessions
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'user' },
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 30, max: 30 },
      },
      audio: false,
    });

    this.video.srcObject = this.stream;
    await new Promise((resolve, reject) => {
      const onLoaded = () => {
        this.video.removeEventListener('loadedmetadata', onLoaded);
        resolve();
      };
      this.video.addEventListener('loadedmetadata', onLoaded);
      setTimeout(() => resolve(), 2500);
    });

    await this.video.play();

    // Sync PiP overlay canvas resolution
    if (this.overlay) {
      this.overlay.width = this.video.videoWidth || 320;
      this.overlay.height = this.video.videoHeight || 240;
    }

    this.callbacks.onStatus?.('Memuat AI Body Tracking (Lite)...');

    const vision = await FilesetResolver.forVisionTasks(WASM_URL);

    try {
      this.landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.45,
        minPosePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });
      this.delegate = 'GPU';
    } catch (gpuErr) {
      console.warn('GPU delegate unavailable, falling back to CPU:', gpuErr);
      this.landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.45,
        minPosePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });
      this.delegate = 'CPU';
    }

    this.ready = true;
    this.callbacks.onStatus?.(`Body tracking siap (${this.delegate}) ♡`);
    this.start();
  }

  start() {
    if (this.running || !this.ready) return;
    this.running = true;
    const loop = (now) => {
      if (!this.running) return;
      this._rafId = requestAnimationFrame(loop);

      if (now - this.lastInferenceMs < this.inferenceIntervalMs) return;
      if (this.video.readyState < 2) return;
      if (this.video.currentTime === this.lastVideoTime) return;

      this.lastInferenceMs = now;
      this.lastVideoTime = this.video.currentTime;

      try {
        const result = this.landmarker.detectForVideo(this.video, now);
        const landmarks = result?.landmarks?.[0] || null;
        this._drawSkeleton(landmarks);
        this.callbacks.onPose?.(landmarks, now);
      } catch (err) {
        // Keep loop resilient across transient frame hiccups
      }
    };
    this._rafId = requestAnimationFrame(loop);
  }

  setHandsUpVisual(active) {
    this.handsUpActive = active;
  }

  _drawSkeleton(landmarks) {
    if (!this.ctx || !this.overlay) return;
    const w = this.overlay.width;
    const h = this.overlay.height;
    this.ctx.clearRect(0, 0, w, h);

    if (!landmarks) return;

    // Soft pastel skeleton lines (canvas shares scaleX(-1) mirror with video)
    this.ctx.lineCap = 'round';
    this.ctx.lineWidth = 3.5;
    this.ctx.strokeStyle = this.handsUpActive ? '#A7D78C' : 'rgba(255, 253, 251, 0.9)';

    for (const [a, b] of UPPER_CONNECTIONS) {
      const lmA = landmarks[a];
      const lmB = landmarks[b];
      if (!lmA || !lmB) continue;
      if ((lmA.visibility ?? 1) < 0.35 || (lmB.visibility ?? 1) < 0.35) continue;
      this.ctx.beginPath();
      this.ctx.moveTo(lmA.x * w, lmA.y * h);
      this.ctx.lineTo(lmB.x * w, lmB.y * h);
      this.ctx.stroke();
    }

    // Glowing pastel dots on key upper-body joints
    for (const idx of KEY_JOINTS) {
      const lm = landmarks[idx];
      if (!lm || (lm.visibility ?? 1) < 0.35) continue;
      const isWrist = idx === 15 || idx === 16;
      const isShoulder = idx === 11 || idx === 12;
      this.ctx.beginPath();
      this.ctx.arc(lm.x * w, lm.y * h, isWrist ? 5.5 : isShoulder ? 5 : 3.8, 0, Math.PI * 2);
      this.ctx.fillStyle = this.handsUpActive && isWrist
        ? '#A7D78C'
        : isWrist
          ? '#FFE17D'
          : '#FF8AB4';
      this.ctx.fill();
      this.ctx.lineWidth = 1.8;
      this.ctx.strokeStyle = '#522330';
      this.ctx.stroke();
    }
  }

  stop() {
    this.running = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  dispose() {
    this.stop();
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.landmarker) {
      this.landmarker.close();
      this.landmarker = null;
    }
  }
}
