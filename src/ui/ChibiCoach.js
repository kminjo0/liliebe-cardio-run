/**
 * Liliebe Chibi Cardio Coach (bottom-right mascot + reactive speech bubble).
 *
 * Easy Sprite Swap:
 * To replace the built-in Liliebe SVG mascot with your own custom PNG/sprite,
 * set `window.LILIEBE_CHIBI_SRC = './assets/chibi-coach.png'` (or pass `customImageSrc`).
 */

const COACH_LINES = {
  welcome: [
    'Mind the clouds~ Klik Enter Cardio buat mulai! ♡',
  ],
  calibrate: [
    'Mind the clouds~ Angkat tangan buat mulai! ♡',
    'Angkat kedua tangan 1,5 detik ya~ ✨',
  ],
  countdown: [
    'Siap-siap ya~ Tarik napas manis! ✨',
  ],
  start: [
    'Lari santai dulu~ Semangat terus ♡',
    'Ayo kumpulin stroberi sebanyaknya! 🍓',
  ],
  jump: [
    'Lompat yang manis~ ✨',
    'Hop! Ringan banget kayak awan~ ☁️♡',
    'Tinggi banget! Keren~ ✨',
  ],
  lowimpact_jump: [
    'Angkat tangan tinggi~ ramah lutut ✨',
    'Cantik! Low-impact tetep glowing ♡',
  ],
  squat: [
    'Squat! Semangat terus ♡',
    'Rendah & mulus~ 🍓',
    'Keren! Paha makin kuat~ ✨',
  ],
  combo: [
    'On fire! 🍓✨',
    'Kombo manis! Lanjut terus ya~ ♡',
  ],
  boost: [
    'Sparkle Boost aktif! Ayo ngebut~ ✨🍓',
    'On fire! Kilau pastel penuh~ 💖',
  ],
  hiit_work: [
    'HIIT Glow! Saatnya semangat penuh ✨',
  ],
  hiit_rest: [
    'Recovery dulu~ napas pelan ya ☁️♡',
  ],
  hit: [
    'Ups! Gak papa, lanjut lagi ya ♡',
    'Awan empuk cuma nyapa~ ayo terus! ✨',
  ],
  finish: [
    'Yeay selesai! Kamu hebat banget ♡🍓',
  ],
};

function buildChibiSvg(mood = 'idle') {
  const isFire = mood === 'fire' || mood === 'boost';
  const isHappy = mood === 'cheer' || mood === 'jump' || mood === 'finish';
  const isOops = mood === 'oops';

  const eyeMarkup = isHappy || isFire
    ? `
      <path d="M52 72 Q58 64 64 72" fill="none" stroke="#522330" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M86 72 Q92 64 98 72" fill="none" stroke="#522330" stroke-width="3.6" stroke-linecap="round"/>
    `
    : isOops
      ? `
        <path d="M53 68 L62 74 M62 68 L53 74" stroke="#522330" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M88 68 L97 74 M97 68 L88 74" stroke="#522330" stroke-width="3.2" stroke-linecap="round"/>
      `
      : `
        <circle cx="58" cy="71" r="5" fill="#522330"/>
        <circle cx="92" cy="71" r="5" fill="#522330"/>
        <circle cx="56.5" cy="69" r="1.8" fill="#FFFDFB"/>
        <circle cx="90.5" cy="69" r="1.8" fill="#FFFDFB"/>
      `;

  const mouthMarkup = isOops
    ? `<circle cx="75" cy="83" r="3.6" fill="#F25C7A" stroke="#522330" stroke-width="2"/>`
    : `<path d="M69 80 Q75 87 81 80" fill="none" stroke="#522330" stroke-width="3" stroke-linecap="round"/>`;

  const sparkles = isFire
    ? `
      <path d="M18 32 L22 40 L30 44 L22 48 L18 56 L14 48 L6 44 L14 40 Z" fill="#FFE17D" stroke="#522330" stroke-width="2"/>
      <path d="M132 24 L135 30 L141 33 L135 36 L132 42 L129 36 L123 33 L129 30 Z" fill="#FF8AB4" stroke="#522330" stroke-width="2"/>
    `
    : `
      <path d="M128 28 L131 35 L138 38 L131 41 L128 48 L125 41 L118 38 L125 35 Z" fill="#FFFDFB" stroke="#522330" stroke-width="1.8"/>
    `;

  return `
  <svg viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Liliebe Chibi Coach">
    ${sparkles}
    <!-- Bunny Ears -->
    <g stroke="#522330" stroke-width="3.4" stroke-linejoin="round">
      <ellipse cx="54" cy="28" rx="11" ry="23" transform="rotate(-14 54 28)" fill="#FFFDFB"/>
      <ellipse cx="54" cy="30" rx="5.5" ry="14" transform="rotate(-14 54 30)" fill="#F9A8C6" stroke="none"/>
      <ellipse cx="96" cy="28" rx="11" ry="23" transform="rotate(14 96 28)" fill="#FFFDFB"/>
      <ellipse cx="96" cy="30" rx="5.5" ry="14" transform="rotate(14 96 30)" fill="#F9A8C6" stroke="none"/>
    </g>

    <!-- Chibi Body / Pastel Dress -->
    <path d="M51 98 Q75 92 99 98 L108 134 Q75 144 42 134 Z" fill="#FFD3E4" stroke="#522330" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- Cream Collar & Coquette Bow -->
    <path d="M58 98 Q75 110 92 98" fill="#FFFDFB" stroke="#522330" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="75" cy="107" r="4.8" fill="#F25C7A" stroke="#522330" stroke-width="2.2"/>
    <ellipse cx="67" cy="107" rx="6" ry="4" fill="#F58BB2" stroke="#522330" stroke-width="2"/>
    <ellipse cx="83" cy="107" rx="6" ry="4" fill="#F58BB2" stroke="#522330" stroke-width="2"/>

    <!-- Cheer Arms -->
    <path d="${isHappy || isFire ? 'M47 104 Q32 88 38 78' : 'M49 104 Q38 114 44 122'}" fill="none" stroke="#522330" stroke-width="9" stroke-linecap="round"/>
    <path d="${isHappy || isFire ? 'M47 104 Q32 88 38 78' : 'M49 104 Q38 114 44 122'}" fill="none" stroke="#FFF0E6" stroke-width="4.5" stroke-linecap="round"/>
    <path d="${isHappy || isFire ? 'M103 104 Q118 88 112 78' : 'M101 104 Q112 114 106 122'}" fill="none" stroke="#522330" stroke-width="9" stroke-linecap="round"/>
    <path d="${isHappy || isFire ? 'M103 104 Q118 88 112 78' : 'M101 104 Q112 114 106 122'}" fill="none" stroke="#FFF0E6" stroke-width="4.5" stroke-linecap="round"/>

    <!-- Strawberry Pastel Hair Back -->
    <circle cx="75" cy="68" r="37" fill="#F69BB9" stroke="#522330" stroke-width="3.6"/>
    <!-- Face -->
    <ellipse cx="75" cy="73" rx="31" ry="27" fill="#FFF0E6" stroke="#522330" stroke-width="3.2"/>
    <!-- Soft Bangs -->
    <path d="M44 62 Q58 46 75 53 Q92 46 106 62 Q94 56 84 62 Q75 54 66 62 Q56 56 44 62 Z" fill="#F69BB9" stroke="#522330" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- Liliebe Cream Beret -->
    <ellipse cx="76" cy="43" rx="30" ry="12" transform="rotate(-6 76 43)" fill="#FFFDFB" stroke="#522330" stroke-width="3.4"/>
    <!-- Tiny Strawberry Pin on Beret -->
    <circle cx="95" cy="40" r="6" fill="#F25C7A" stroke="#522330" stroke-width="2.2"/>
    <path d="M92 34 Q95 31 98 34" fill="none" stroke="#A7D78C" stroke-width="2.8" stroke-linecap="round"/>

    <!-- Rosy Cheeks -->
    <ellipse cx="50" cy="79" rx="6.5" ry="3.8" fill="#FF9EBC" opacity="0.85"/>
    <ellipse cx="100" cy="79" rx="6.5" ry="3.8" fill="#FF9EBC" opacity="0.85"/>

    ${eyeMarkup}
    ${mouthMarkup}
  </svg>
  `;
}

export class ChibiCoach {
  constructor(bubbleTextEl, avatarSlotEl, soundEngine = null, customImageSrc = null) {
    this.bubbleTextEl = bubbleTextEl;
    this.avatarSlotEl = avatarSlotEl;
    this.sound = soundEngine;
    this.customImageSrc = customImageSrc || window.LILIEBE_CHIBI_SRC || null;
    this.mood = 'idle';
    this.lastEventMs = 0;

    this._renderAvatar('idle');
  }

  _renderAvatar(mood) {
    this.mood = mood;
    if (this.customImageSrc) {
      if (!this.avatarSlotEl.querySelector('img')) {
        const img = document.createElement('img');
        img.src = this.customImageSrc;
        img.alt = 'Liliebe Chibi Coach';
        this.avatarSlotEl.innerHTML = '';
        this.avatarSlotEl.appendChild(img);
      }
      return;
    }
    this.avatarSlotEl.innerHTML = buildChibiSvg(mood);
  }

  react(eventKey, customText = null) {
    const now = performance.now();
    const isPriority = ['welcome', 'calibrate', 'countdown', 'start', 'boost', 'finish'].includes(eventKey);
    if (!isPriority && now - this.lastEventMs < 1500) return;
    this.lastEventMs = now;

    const pool = COACH_LINES[eventKey] || COACH_LINES.start;
    const text = customText || pool[Math.floor(Math.random() * pool.length)];

    if (this.bubbleTextEl) {
      this.bubbleTextEl.textContent = text;
    }

    const moodMap = {
      welcome: 'idle',
      calibrate: 'idle',
      countdown: 'cheer',
      start: 'cheer',
      jump: 'jump',
      lowimpact_jump: 'cheer',
      squat: 'cheer',
      combo: 'fire',
      boost: 'fire',
      hiit_work: 'fire',
      hiit_rest: 'idle',
      hit: 'oops',
      finish: 'finish',
    };
    this._renderAvatar(moodMap[eventKey] || 'idle');

    // Trigger cheerful bounce
    if (['jump', 'squat', 'combo', 'boost', 'start', 'finish'].includes(eventKey)) {
      this.avatarSlotEl.classList.remove('cheer');
      void this.avatarSlotEl.offsetWidth;
      this.avatarSlotEl.classList.add('cheer');
    }

    // Optional Indonesian voice encouragement on milestone events
    if (this.sound && ['start', 'boost', 'combo', 'hiit_work', 'hiit_rest', 'finish'].includes(eventKey)) {
      const cleanSpeech = text.replace(/[♡✨🍓☁️💖~]/g, '').trim();
      this.sound.speak(cleanSpeech, eventKey === 'finish' || eventKey === 'start');
    }
  }
}
