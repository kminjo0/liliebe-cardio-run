/**
 * Liliebe Bunny-Hoodie Companion Mascot (bottom-right) + 100% English reactive speech bubble.
 * Matches the 3D pastel pink bunny-ear hoodie figurine with cream inner ears & ribbon bow.
 *
 * Easy Sprite Swap:
 * Set `window.LILIEBE_CHIBI_SRC = './assets/chibi-coach.png'` to use a custom PNG sprite.
 */

const COACH_LINES = {
  welcome: [
    "Welcome to Liliebe World~ Tap START RUN when you're ready! ♡",
  ],
  calibrate: [
    'Raise both hands for 1.5s to start hands-free! ♡',
    'Step back a little so I can see your shoulders~ ✨',
  ],
  countdown: [
    'Get ready~ Deep breath and smile! ✨',
  ],
  start: [
    "Easy pace first~ You've got this! ♡",
    'Keep that rhythm going~ ✨',
  ],
  jump: [
    'Sweet hop~ Light as a cloud! ✨',
    'Nice jump! Keep shining~ ♡',
    'So bouncy! Berry cute~ ✨',
  ],
  lowimpact_jump: [
    'Hands up high~ Knee-friendly glow! ✨',
    'Lovely reach! Smooth and steady ♡',
  ],
  squat: [
    "Low and smooth~ You've got this! ♡",
    'Awesome squat! Keep that rhythm~ ✨',
    'So smooth! Berry nice! ♡',
  ],
  combo: [
    'So smooth! Berry nice! ♡',
    'Sparkle streak! Keep going~ ✨',
  ],
  boost: [
    "Sparkle Boost active! Let's glide~ ✨",
    'You are glowing! Berry unstoppable! ♡',
  ],
  hiit_work: [
    'Sweat interval! Give it a cute push~ ✨',
  ],
  hiit_rest: [
    'Chill recovery~ Catch your breath ♡',
  ],
  hit: [
    'Oops! No worries, keep going! ♡',
    'Just a fluffy cloud bump~ Keep smiling! ✨',
  ],
  walk_start: [
    'Cozy walk time! Enjoy the pastel breeze~ ♡',
  ],
  bubble_pop: [
    'Pop! Sparkly bubble burst~ ✨',
    'Lovely reach! Pop pop~ ♡',
  ],
  stretch_done: [
    'Ooh, lovely shoulder stretch! Feel that glow~ ✨',
    'So refreshing! Keep strolling~ ♡',
  ],
  berry_jar_full: [
    'Berry jar full! You are glowing on your stroll~ 🍓✨',
  ],
  finish: [
    'Workout complete! You were amazing! ♡',
  ],
};

function buildBunnyHoodieSvg(mood = 'idle') {
  const isFire = mood === 'fire' || mood === 'boost';
  const isHappy = mood === 'cheer' || mood === 'jump' || mood === 'finish';
  const isOops = mood === 'oops';

  const eyeMarkup =
    isHappy || isFire
      ? `
      <path d="M52 75 Q58 67 64 75" fill="none" stroke="#643747" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M86 75 Q92 67 98 75" fill="none" stroke="#643747" stroke-width="3.4" stroke-linecap="round"/>
    `
      : isOops
        ? `
        <path d="M53 71 L62 77 M62 71 L53 77" stroke="#643747" stroke-width="3" stroke-linecap="round"/>
        <path d="M88 71 L97 77 M97 71 L88 77" stroke="#643747" stroke-width="3" stroke-linecap="round"/>
      `
        : `
        <circle cx="58" cy="74" r="4.8" fill="#643747"/>
        <circle cx="92" cy="74" r="4.8" fill="#643747"/>
        <circle cx="56.5" cy="72" r="1.7" fill="#FFFDFB"/>
        <circle cx="90.5" cy="72" r="1.7" fill="#FFFDFB"/>
      `;

  const mouthMarkup = isOops
    ? `<circle cx="75" cy="86" r="3.4" fill="#F46A8B" stroke="#643747" stroke-width="1.8"/>`
    : `<path d="M69 83 Q75 89 81 83" fill="none" stroke="#643747" stroke-width="2.8" stroke-linecap="round"/>`;

  const sparkles = isFire
    ? `
      <path d="M18 32 L21.5 39 L29 42.5 L21.5 46 L18 53 L14.5 46 L7 42.5 L14.5 39 Z" fill="#FFE07A" stroke="#8C4E65" stroke-width="1.6"/>
      <path d="M132 24 L135 30 L141 33 L135 36 L132 42 L129 36 L123 33 L129 30 Z" fill="#FF8AB4" stroke="#8C4E65" stroke-width="1.6"/>
    `
    : `
      <path d="M128 28 L131 34.5 L137.5 37.5 L131 40.5 L128 47 L125 40.5 L118.5 37.5 L125 34.5 Z" fill="#FFFDFB" stroke="#8C4E65" stroke-width="1.6"/>
    `;

  return `
  <svg viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Liliebe Bunny Companion">
    ${sparkles}
    <!-- Tall Soft Pastel Pink Bunny-Hoodie Ears with Cream Inner Ears -->
    <g stroke="#7A4558" stroke-width="3" stroke-linejoin="round">
      <ellipse cx="53" cy="27" rx="11.5" ry="24" transform="rotate(-13 53 27)" fill="#F7A4C4"/>
      <ellipse cx="53" cy="29" rx="5.8" ry="15" transform="rotate(-13 53 29)" fill="#FFF6F2" stroke="none"/>
      <ellipse cx="97" cy="27" rx="11.5" ry="24" transform="rotate(13 97 27)" fill="#F7A4C4"/>
      <ellipse cx="97" cy="29" rx="5.8" ry="15" transform="rotate(13 97 29)" fill="#FFF6F2" stroke="none"/>
    </g>

    <!-- Layered Pink-and-Cream Dress & Hoodie Body -->
    <path d="M49 101 Q75 95 101 101 L110 135 Q75 144 40 135 Z" fill="#FFCFE2" stroke="#7A4558" stroke-width="3" stroke-linejoin="round"/>
    <!-- Scalloped Cream Ruffle Hem -->
    <path d="M44 134 Q52 140 60 135 Q68 141 75 135 Q82 141 90 135 Q98 140 106 134" fill="none" stroke="#FFFDFB" stroke-width="5.5" stroke-linecap="round"/>

    <!-- Cream Hoodie Collar & Coquette Ribbon Bow -->
    <path d="M56 101 Q75 113 94 101" fill="#FFFDFB" stroke="#7A4558" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="67" cy="110" rx="6" ry="3.8" fill="#F58BB2" stroke="#7A4558" stroke-width="1.8"/>
    <ellipse cx="83" cy="110" rx="6" ry="3.8" fill="#F58BB2" stroke="#7A4558" stroke-width="1.8"/>
    <circle cx="75" cy="110" r="4.2" fill="#F25E7C" stroke="#7A4558" stroke-width="1.8"/>

    <!-- Puffy Hoodie Sleeves / Cheer Arms -->
    <path d="${isHappy || isFire ? 'M47 107 Q33 91 39 81' : 'M49 107 Q38 117 44 125'}" fill="none" stroke="#7A4558" stroke-width="9" stroke-linecap="round"/>
    <path d="${isHappy || isFire ? 'M47 107 Q33 91 39 81' : 'M49 107 Q38 117 44 125'}" fill="none" stroke="#F7A4C4" stroke-width="5" stroke-linecap="round"/>
    <path d="${isHappy || isFire ? 'M103 107 Q117 91 111 81' : 'M101 107 Q112 117 106 125'}" fill="none" stroke="#7A4558" stroke-width="9" stroke-linecap="round"/>
    <path d="${isHappy || isFire ? 'M103 107 Q117 91 111 81' : 'M101 107 Q112 117 106 125'}" fill="none" stroke="#F7A4C4" stroke-width="5" stroke-linecap="round"/>

    <!-- Pastel Pink Bunny Hoodie Shell Around Head -->
    <circle cx="75" cy="70" r="39" fill="#F7A4C4" stroke="#7A4558" stroke-width="3"/>
    <!-- Cream Plush Hood Rim -->
    <ellipse cx="75" cy="74" rx="33" ry="29.5" fill="#FFFDFB" stroke="#7A4558" stroke-width="2.4"/>
    <!-- Soft Chibi Face -->
    <ellipse cx="75" cy="76" rx="28.5" ry="25" fill="#FFF0E6"/>
    <!-- Pastel Strawberry Bangs -->
    <path d="M47 68 Q60 51 75 58 Q90 51 103 68 Q92 61 83 66 Q75 59 67 66 Q58 61 47 68 Z" fill="#F295B5" stroke="#7A4558" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- Cute Miniature Ribbon on Right Ear -->
    <circle cx="101" cy="43" r="4.8" fill="#F25E7C" stroke="#7A4558" stroke-width="1.8"/>

    <!-- Rosy Cheeks -->
    <ellipse cx="52" cy="82" rx="6.2" ry="3.6" fill="#FF9EBC" opacity="0.82"/>
    <ellipse cx="98" cy="82" rx="6.2" ry="3.6" fill="#FF9EBC" opacity="0.82"/>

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
    if (!this.avatarSlotEl) return;
    if (this.customImageSrc) {
      if (!this.avatarSlotEl.querySelector('img')) {
        const img = document.createElement('img');
        img.src = this.customImageSrc;
        img.alt = 'Liliebe Bunny Companion';
        this.avatarSlotEl.innerHTML = '';
        this.avatarSlotEl.appendChild(img);
      }
      return;
    }
    this.avatarSlotEl.innerHTML = buildBunnyHoodieSvg(mood);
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

    if (this.avatarSlotEl) {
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

      if (['jump', 'squat', 'combo', 'boost', 'start', 'finish'].includes(eventKey)) {
        this.avatarSlotEl.classList.remove('cheer');
        void this.avatarSlotEl.offsetWidth;
        this.avatarSlotEl.classList.add('cheer');
      }
    }

    if (this.sound && ['start', 'boost', 'combo', 'hiit_work', 'hiit_rest', 'finish'].includes(eventKey)) {
      const cleanSpeech = text.replace(/[♡✨🍓☁️💖~]/g, '').trim();
      this.sound.speak(cleanSpeech, eventKey === 'finish' || eventKey === 'start');
    }
  }
}
