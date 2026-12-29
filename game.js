// Eco Defender - 2D Arcade Defense Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const scoreVal = document.getElementById('scoreVal');
const highScoreVal = document.getElementById('highScoreVal');
const waveVal = document.getElementById('waveVal');
const timerVal = document.getElementById('timerVal');
const waveProgressBar = document.getElementById('waveProgressBar');
const waveProgressText = document.getElementById('waveProgressText');
const healthBar = document.getElementById('healthBar');
const healthText = document.getElementById('healthText');
const energyBar = document.getElementById('energyBar');
const energyText = document.getElementById('energyText');
const powerupBanner = document.getElementById('powerupBanner');
const powerupText = document.getElementById('powerupText');

const startScreen = document.getElementById('startScreen');
const pauseScreen = document.getElementById('pauseScreen');
const level1CompleteScreen = document.getElementById('level1CompleteScreen');
const lvl1Score = document.getElementById('lvl1Score');
const lvl1Time = document.getElementById('lvl1Time');
const lvl1Health = document.getElementById('lvl1Health');
const continueLvl2Btn = document.getElementById('continueLvl2Btn');
const actionCardScreen = document.getElementById('actionCardScreen');
const actionCardsGrid = document.getElementById('actionCardsGrid');
const cardCountdown = document.getElementById('cardCountdown');
const winScreen = document.getElementById('winScreen');
const winScore = document.getElementById('winScore');
const winTime = document.getElementById('winTime');
const winCorrect = document.getElementById('winCorrect');
const playAgainWinBtn = document.getElementById('playAgainWinBtn');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScore = document.getElementById('finalScore');
const finalWave = document.getElementById('finalWave');
const finalPurified = document.getElementById('finalPurified');
const finalCorrect = document.getElementById('finalCorrect');
const finalIncorrect = document.getElementById('finalIncorrect');

const startBtn = document.getElementById('startBtn');
const resumeBtn = document.getElementById('resumeBtn');
const restartFromPauseBtn = document.getElementById('restartFromPauseBtn');
const restartBtn = document.getElementById('restartBtn');
const soundBtn = document.getElementById('soundBtn');
const pauseBtn = document.getElementById('pauseBtn');

// Audio Context (Procedural Web Audio API)
let audioCtx = null;
let soundEnabled = true;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSound(type) {
  if (!soundEnabled || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

  if (type === 'shoot') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.09);
  } else if (type === 'hit') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.07);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.08);
  } else if (type === 'purify') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (type === 'powerup') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.07);
    osc.frequency.setValueAtTime(783.99, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.28);
  } else if (type === 'wave') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.45);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } else if (type === 'damage') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.22);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now);
    osc.stop(now + 0.24);
  } else if (type === 'win') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.1);
    osc.frequency.setValueAtTime(783.99, now + 0.2);
    osc.frequency.setValueAtTime(1046.5, now + 0.3);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.start(now);
    osc.stop(now + 0.55);
  } else if (type === 'gameover') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.setValueAtTime(220, now + 0.15);
    osc.frequency.setValueAtTime(140, now + 0.3);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  }
  } catch (_) {}
}

// Game State
let width = 0;
let height = 0;
let gameState = 'start'; // 'start', 'playing', 'paused', 'gameover'
let lastTime = 0;

let score = 0;
let highScore = Number(localStorage.getItem('ecoDefenderHighScore')) || 0;
let wave = 1;
let purifiedCount = 0;
let correctAnswers = 0;
let incorrectAnswers = 0;
let forestHealth = 100;
let purifyEnergy = 0; // 0 to 100
let shieldTimer = 0;
let rapidFireTimer = 0;
let screenShake = 0;
let scrollOffset = 0;
let elapsedTime = 0;

// Wave Management
let totalWaveEnemies = 0;
let enemiesToSpawn = 0;
let spawnTimer = 0;
let waveBannerTimer = 0;

// Input State
const keys = {};
const mouse = { x: 0, y: 0, down: false };

// Entities
let player;
let bullets = [];
let enemies = [];
let particles = [];
let powerups = [];
let sortItems = [];
let draggedItem = null;
let floatingTexts = [];
let stars = [];
let clouds = [];
let fireflies = [];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  if (player) {
    player.x = Math.max(player.radius, Math.min(width - player.radius, player.x));
    player.y = Math.max(80, Math.min(height - 55, player.y));
  }
  initNatureBackdrop();
}

function initNatureBackdrop() {
  stars = [];
  for (let i = 0; i < 65; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * (height * 0.6),
      r: Math.random() * 1.8 + 0.5,
      alpha: Math.random() * 0.6 + 0.2,
      twinkle: Math.random() * 2 + 1
    });
  }

  clouds = [];
  for (let i = 0; i < 5; i++) {
    clouds.push({
      x: Math.random() * width,
      y: 60 + Math.random() * (height * 0.28),
      scale: 0.7 + Math.random() * 0.7,
      speed: 8 + Math.random() * 12,
      alpha: 0.06 + Math.random() * 0.06
    });
  }

  fireflies = [];
  for (let i = 0; i < 24; i++) {
    fireflies.push({
      x: Math.random() * width,
      y: height * 0.45 + Math.random() * (height * 0.48),
      r: 1.5 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      speedX: (Math.random() - 0.5) * 18,
      speedY: (Math.random() - 0.5) * 12
    });
  }
}

class Player {
  constructor() {
    this.x = width / 2;
    this.y = height - 90;
    this.radius = 20;
    this.speed = 360;
    this.shootCooldown = 0;
    this.angle = -Math.PI / 2;
    this.animTime = 0;
    this.recoil = 0;
  }

  update(dt) {
    let dx = 0;
    let dy = 0;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;
    this.animTime += dt;
    if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - dt * 18);

    // Keep within playable bounds above the forest floor
    this.x = Math.max(this.radius + 10, Math.min(width - this.radius - 10, this.x));
    this.y = Math.max(90, Math.min(height - 60, this.y));

    // Aim toward mouse
    this.angle = Math.atan2(mouse.y - this.y, mouse.x - this.x);

    // Shooting
    if (this.shootCooldown > 0) {
      this.shootCooldown -= dt;
    }
    if ((mouse.down || keys['Space']) && this.shootCooldown <= 0) {
      this.shoot();
    }
  }

  shoot() {
    const fireRate = rapidFireTimer > 0 ? 0.09 : 0.18;
    this.shootCooldown = fireRate;
    const speed = 680;
    const vx = Math.cos(this.angle) * speed;
    const vy = Math.sin(this.angle) * speed;

    bullets.push({
      x: this.x + Math.cos(this.angle) * 24,
      y: this.y + Math.sin(this.angle) * 24,
      vx,
      vy,
      radius: rapidFireTimer > 0 ? 6 : 5,
      damage: rapidFireTimer > 0 ? 2 : 1,
      color: rapidFireTimer > 0 ? '#fde047' : '#34d399'
    });

    this.recoil = 5;
    playSound('shoot');
  }

  draw() {
    const bob = Math.sin(this.animTime * 5) * 3;
    const wingFlap = Math.sin(this.animTime * 14) * 0.28;
    const glowColor = rapidFireTimer > 0 ? '#fde047' : '#34d399';

    ctx.save();
    ctx.translate(this.x, this.y + bob);

    // Hovering Eco-Aura under feet
    ctx.fillStyle = rapidFireTimer > 0 ? 'rgba(250, 204, 21, 0.28)' : 'rgba(52, 211, 153, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 14 + Math.sin(this.animTime * 8) * 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated Leaf Wings
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 12, 2);
      ctx.rotate(side * (0.4 + wingFlap));
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.ellipse(side * 8, 0, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Guardian Body / Leaf Cloak
    ctx.shadowBlur = 14;
    ctx.shadowColor = glowColor;
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(14, 15);
    ctx.quadraticCurveTo(0, 19, -14, 15);
    ctx.closePath();
    ctx.fill();

    // Head & Solar Visor
    ctx.fillStyle = '#ecfdf5';
    ctx.beginPath();
    ctx.arc(0, -10, 11, 0, Math.PI * 2);
    ctx.fill();

    // Leaf Sprout on Helmet
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.ellipse(3, -23, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Visor
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.roundRect(-7, -13, 14, 6, 3);
    ctx.fill();

    // Aimed Solar Blaster with Recoil
    ctx.save();
    ctx.rotate(this.angle);
    ctx.translate(-this.recoil, 0);
    ctx.fillStyle = '#a7f3d0';
    ctx.beginPath();
    ctx.roundRect(6, -3.5, 18, 7, 3);
    ctx.fill();
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(23, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}

function spawnEnemy() {
  const roll = Math.random();
  let type = 'smog';
  if (wave >= 2 && roll > 0.5) type = 'plastic';
  if (wave >= 2 && roll > 0.82) type = 'toxic';

  const margin = 40;
  const x = margin + Math.random() * (width - margin * 2);
  const speedScale = wave === 1 ? 0.72 : wave === 2 ? 1.2 : 1 + (wave - 1) * 0.12;

  if (type === 'smog') {
    const smogHp = wave === 1 ? 1 : 2 + Math.floor(wave / 3);
    enemies.push({
      type,
      x,
      y: -30,
      radius: 22,
      hp: smogHp,
      maxHp: smogHp,
      speed: (65 + Math.random() * 25) * speedScale,
      damage: wave === 1 ? 6 : 10,
      score: 15,
      wobble: Math.random() * Math.PI * 2,
      color: '#94a3b8'
    });
  } else if (type === 'plastic') {
    enemies.push({
      type,
      x,
      y: -25,
      radius: 16,
      hp: 1 + Math.floor(wave / 4),
      maxHp: 1 + Math.floor(wave / 4),
      speed: (115 + Math.random() * 35) * speedScale,
      damage: 8,
      score: 20,
      wobble: Math.random() * Math.PI * 2,
      color: '#f472b6'
    });
  } else {
    enemies.push({
      type,
      x,
      y: -35,
      radius: 28,
      hp: 5 + Math.floor(wave / 2),
      maxHp: 5 + Math.floor(wave / 2),
      speed: (45 + Math.random() * 15) * speedScale,
      damage: 18,
      score: 35,
      wobble: 0,
      color: '#a3e635'
    });
  }
}

const ECO_ACTIONS = [
  {
    icon: '🌱',
    title: 'Plant Native Trees',
    desc: 'Reforesting absorbs CO₂ and restores local wildlife habitats.',
    reward: '+25% Forest Health',
    apply: () => {
      forestHealth = Math.min(100, forestHealth + 25);
    }
  },
  {
    icon: '☀️',
    title: 'Switch to Solar',
    desc: 'Clean renewable energy cuts fossil fuel emissions.',
    reward: '8s Solar Boost',
    apply: () => {
      rapidFireTimer = Math.max(rapidFireTimer, 8);
    }
  },
  {
    icon: '💧',
    title: 'Save Water',
    desc: 'Shorter showers and rainwater harvesting protect freshwater.',
    reward: '+50% Purify Energy',
    apply: () => {
      purifyEnergy = Math.min(100, purifyEnergy + 50);
    }
  },
  {
    icon: '♻️',
    title: 'Zero-Waste Sorting',
    desc: 'Recycling and composting keep plastics out of oceans.',
    reward: '10s Forest Shield',
    apply: () => {
      shieldTimer = Math.max(shieldTimer, 10);
    }
  },
  {
    icon: '🚲',
    title: 'Bike or Walk',
    desc: 'Active commuting reduces urban smog and traffic.',
    reward: '+15% Guardian Speed',
    apply: () => {
      if (player) player.speed = Math.min(520, player.speed + 45);
    }
  }
];

const HARMFUL_ACTIONS = [
  {
    icon: '🏭',
    title: 'Burn Fossil Fuels',
    desc: 'Increases greenhouse gases and thickens smog clouds.',
    reward: '⚠️ -15% Forest Health',
    harmful: true,
    apply: () => {
      forestHealth = Math.max(5, forestHealth - 15);
    }
  },
  {
    icon: '🪵',
    title: 'Clear-Cut Forest',
    desc: 'Destroys tree cover and weakens the ecosystem.',
    reward: '⚠️ -25% Purify Energy',
    harmful: true,
    apply: () => {
      purifyEnergy = Math.max(0, purifyEnergy - 25);
    }
  },
  {
    icon: '🛍️',
    title: 'Single-Use Plastics',
    desc: 'Plastic waste piles up and slows down your guardian.',
    reward: '⚠️ -10% Guardian Speed',
    harmful: true,
    apply: () => {
      if (player) player.speed = Math.max(220, player.speed - 35);
    }
  }
];

function showLevel1Complete() {
  gameState = 'level1complete';
  playSound('powerup');
  if (lvl1Score) lvl1Score.textContent = score;
  if (lvl1Time && timerVal) lvl1Time.textContent = timerVal.textContent;
  if (lvl1Health) lvl1Health.textContent = `${Math.round(forestHealth)}%`;
  level1CompleteScreen.classList.remove('hidden');
}

let cardTimerInterval = null;

function showActionCards() {
  gameState = 'choosing';
  actionCardsGrid.innerHTML = '';
  if (cardTimerInterval) clearInterval(cardTimerInterval);

  let timeLeft = 10;
  if (cardCountdown) cardCountdown.textContent = `⏳ ${timeLeft}s remaining`;

  cardTimerInterval = setInterval(() => {
    timeLeft--;
    if (cardCountdown) cardCountdown.textContent = `⏳ ${timeLeft}s remaining`;
    if (timeLeft <= 0) {
      clearInterval(cardTimerInterval);
      cardTimerInterval = null;
      forestHealth = Math.max(5, forestHealth - 10);
      incorrectAnswers++;
      playSound('damage');
      actionCardScreen.classList.add('hidden');
      gameState = 'playing';
      lastTime = performance.now();
      startWave(wave + 1);
      addFloatingText(width / 2, height * 0.45, 'TIME UP! -10% HEALTH', '#f87171');
      updateHUD();
    }
  }, 1000);

  const ecoPick = [...ECO_ACTIONS].sort(() => Math.random() - 0.5).slice(0, 2);
  const harmfulPick = HARMFUL_ACTIONS[Math.floor(Math.random() * HARMFUL_ACTIONS.length)];
  const cards = [...ecoPick, harmfulPick].sort(() => Math.random() - 0.5);

  for (const action of cards) {
    const card = document.createElement('button');
    card.className = action.harmful ? 'action-card harmful' : 'action-card';
    card.innerHTML = `
      <div class="card-icon">${action.icon}</div>
      <div class="card-title">${action.title}</div>
      <div class="card-desc">${action.desc}</div>
      <div class="card-reward ${action.harmful ? 'harmful' : ''}">${action.reward}</div>
    `;
    card.addEventListener('click', () => {
      if (cardTimerInterval) {
        clearInterval(cardTimerInterval);
        cardTimerInterval = null;
      }
      action.apply();
      if (action.harmful) {
        incorrectAnswers++;
      } else {
        correctAnswers++;
      }
      playSound(action.harmful ? 'damage' : 'powerup');
      actionCardScreen.classList.add('hidden');
      gameState = 'playing';
      lastTime = performance.now();
      startWave(wave + 1);
      updateHUD();
    });
    actionCardsGrid.appendChild(card);
  }

  actionCardScreen.classList.remove('hidden');
}

function startWave(w) {
  wave = w;
  totalWaveEnemies = w === 1 ? 6 : w === 2 ? 15 : 7 + w * 3;
  enemiesToSpawn = totalWaveEnemies;
  spawnTimer = w === 1 ? 1.0 : 0.6;
  waveBannerTimer = 2.2;
  waveVal.textContent = wave;
  playSound('wave');
}

function createParticles(x, y, color, count = 12) {
  if (particles.length > 200) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 160;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: Math.random() * 3.5 + 1.5,
      color,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8
    });
  }
}

function addFloatingText(x, y, text, color = '#fff') {
  floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 0.9
  });
}

function triggerPurifyWave() {
  if (purifyEnergy < 100 || gameState !== 'playing') return;
  purifyEnergy = 0;
  screenShake = 0.35;
  playSound('wave');

  // Visual shockwave particle burst
  createParticles(player.x, player.y, '#38bdf8', 40);

  // Damage/purify all enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.hp -= 5;
    createParticles(e.x, e.y, '#38bdf8', 10);
    if (e.hp <= 0) {
      score += e.score;
      purifiedCount++;
      addFloatingText(e.x, e.y, `+${e.score}`, '#38bdf8');
      enemies.splice(i, 1);
    }
  }

  // Heal forest slightly
  forestHealth = Math.min(100, forestHealth + 12);
  addFloatingText(player.x, player.y - 30, 'PURIFY WAVE! +12% HEALTH', '#38bdf8');
  updateHUD();
}

function maybeDropSortItem(x, y) {
  if (Math.random() > 0.22) return;
  const isSustainable = Math.random() < 0.5;
  const sustainableIcons = ['♻️', '🍃', '🔋'];
  const harmfulIcons = ['☣️', '🛢️', '🧪'];
  sortItems.push({
    x,
    y,
    vx: 0,
    vy: 65,
    radius: 16,
    category: isSustainable ? 'sustainable' : 'harmful',
    icon: isSustainable
      ? sustainableIcons[Math.floor(Math.random() * sustainableIcons.length)]
      : harmfulIcons[Math.floor(Math.random() * harmfulIcons.length)]
  });
}

function maybeDropPowerup(x, y) {
  if (Math.random() > 0.18) return;
  const types = ['solar', 'water', 'shield'];
  const type = types[Math.floor(Math.random() * types.length)];
  powerups.push({
    x,
    y,
    type,
    radius: 14,
    vy: 85
  });
}

function updateHUD() {
  scoreVal.textContent = score;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('ecoDefenderHighScore', highScore);
  }
  highScoreVal.textContent = highScore;

  const hpPct = Math.max(0, Math.round(forestHealth));
  healthBar.style.width = `${hpPct}%`;
  healthText.textContent = `${hpPct}%`;
  if (hpPct > 55) {
    healthBar.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
  } else if (hpPct > 25) {
    healthBar.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
  } else {
    healthBar.style.background = 'linear-gradient(90deg, #ef4444, #f87171)';
  }

  const enPct = Math.min(100, Math.round(purifyEnergy));
  energyBar.style.width = `${enPct}%`;
  energyText.textContent = enPct >= 100 ? 'READY!' : `${enPct}%`;

  const mins = String(Math.floor(elapsedTime / 60)).padStart(2, '0');
  const secs = String(Math.floor(elapsedTime % 60)).padStart(2, '0');
  if (timerVal) timerVal.textContent = `${mins}:${secs}`;

  if (totalWaveEnemies > 0) {
    const remaining = enemiesToSpawn + enemies.length;
    const cleared = Math.max(0, totalWaveEnemies - remaining);
    const wavePct = Math.min(100, Math.round((cleared / totalWaveEnemies) * 100));
    if (waveProgressBar) waveProgressBar.style.width = `${wavePct}%`;
    if (waveProgressText) waveProgressText.textContent = `${wavePct}%`;
  }

  if (rapidFireTimer > 0) {
    powerupBanner.classList.remove('hidden');
    powerupText.textContent = `☀️ SOLAR BOOST (${Math.ceil(rapidFireTimer)}s)`;
  } else if (shieldTimer > 0) {
    powerupBanner.classList.remove('hidden');
    powerupText.textContent = `🛡️ FOREST SHIELD (${Math.ceil(shieldTimer)}s)`;
  } else {
    powerupBanner.classList.add('hidden');
  }
}

function resetGame() {
  if (cardTimerInterval) {
    clearInterval(cardTimerInterval);
    cardTimerInterval = null;
  }
  score = 0;
  purifiedCount = 0;
  correctAnswers = 0;
  incorrectAnswers = 0;
  forestHealth = 100;
  purifyEnergy = 0;
  shieldTimer = 0;
  rapidFireTimer = 0;
  screenShake = 0;
  elapsedTime = 0;
  bullets = [];
  enemies = [];
  particles = [];
  powerups = [];
  sortItems = [];
  draggedItem = null;
  floatingTexts = [];
  player = new Player();
  startWave(1);
  updateHUD();
}

function startGame() {
  initAudio();
  resetGame();
  gameState = 'playing';
  startScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  if (level1CompleteScreen) level1CompleteScreen.classList.add('hidden');
  if (actionCardScreen) actionCardScreen.classList.add('hidden');
  if (winScreen) winScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
}

function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    pauseScreen.classList.remove('hidden');
  } else if (gameState === 'paused') {
    gameState = 'playing';
    pauseScreen.classList.add('hidden');
    lastTime = performance.now();
  }
}

function winGame() {
  gameState = 'win';
  playSound('win');
  if (winScore) winScore.textContent = score;
  if (winTime && timerVal) winTime.textContent = timerVal.textContent;
  if (winCorrect) winCorrect.textContent = correctAnswers;
  if (winScreen) winScreen.classList.remove('hidden');
}

function endGame() {
  gameState = 'gameover';
  playSound('gameover');
  finalScore.textContent = score;
  finalWave.textContent = wave;
  finalPurified.textContent = purifiedCount;
  if (finalCorrect) finalCorrect.textContent = correctAnswers;
  if (finalIncorrect) finalIncorrect.textContent = incorrectAnswers;
  gameOverScreen.classList.remove('hidden');
}

function update(dt) {
  if (gameState !== 'playing') return;

  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);
  elapsedTime += dt;
  scrollOffset += 28 * dt;
  if (rapidFireTimer > 0) rapidFireTimer = Math.max(0, rapidFireTimer - dt);
  if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - dt);
  if (waveBannerTimer > 0) waveBannerTimer = Math.max(0, waveBannerTimer - dt);

  player.update(dt);

  // Spawning
  if (enemiesToSpawn > 0) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnEnemy();
      enemiesToSpawn = Math.max(0, enemiesToSpawn - 1);
      spawnTimer = wave === 1 ? 1.65 : wave === 2 ? 0.95 : Math.max(0.35, 1.15 - wave * 0.06);
    }
  } else if (enemies.length === 0) {
    if (wave >= 5) {
      winGame();
    } else if (wave === 1) {
      showLevel1Complete();
    } else {
      showActionCards();
    }
  }

  // Sort Items
  for (const item of sortItems) {
    const isDragged = item === draggedItem;
    ctx.save();
    ctx.translate(item.x, item.y);
    if (isDragged) {
      ctx.scale(1.22, 1.22);
      ctx.shadowBlur = 16;
      ctx.shadowColor = '#fff';
    }
    ctx.fillStyle = item.category === 'sustainable' ? 'rgba(16, 185, 129, 0.85)' : 'rgba(239, 68, 68, 0.85)';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.icon, 0, 1);
    ctx.restore();
  }

  // Bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < -20 || b.x > width + 20 || b.y < -20 || b.y > height + 20) {
      bullets.splice(i, 1);
    }
  }

  // Enemies
  const forestFloorY = height - 42;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (!e || Number.isNaN(e.x) || Number.isNaN(e.y) || e.y > height + 100) {
      enemies.splice(i, 1);
      continue;
    }
    e.y += e.speed * dt;
    if (e.type === 'plastic') {
      e.wobble += dt * 4;
      e.x += Math.sin(e.wobble) * 110 * dt;
      e.x = Math.max(e.radius, Math.min(width - e.radius, e.x));
    } else if (e.type === 'smog') {
      e.wobble += dt * 2;
      e.x += Math.sin(e.wobble) * 35 * dt;
    }

    // Bullet collisions
    let destroyed = false;
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b = bullets[j];
      const dist = Math.hypot(e.x - b.x, e.y - b.y);
      if (dist < e.radius + b.radius) {
        e.hp -= b.damage;
        bullets.splice(j, 1);
        createParticles(b.x, b.y, b.color, 5);

        if (e.hp <= 0) {
          score += e.score;
          purifiedCount++;
          purifyEnergy = Math.min(100, purifyEnergy + 10);
          createParticles(e.x, e.y, '#34d399', 16);
          addFloatingText(e.x, e.y, `+${e.score}`, '#6ee7b7');
          maybeDropPowerup(e.x, e.y);
          maybeDropSortItem(e.x, e.y);
          playSound('purify');
          enemies.splice(i, 1);
          destroyed = true;
          break;
        } else {
          playSound('hit');
        }
      }
    }
    if (destroyed) continue;

    // Reached Forest Floor
    if (e.y + e.radius >= forestFloorY) {
      if (shieldTimer <= 0) {
        forestHealth -= e.damage;
        screenShake = 0.22;
        playSound('damage');
        addFloatingText(e.x, forestFloorY - 15, `-${e.damage}%`, '#f87171');
      } else {
        addFloatingText(e.x, forestFloorY - 15, 'BLOCKED!', '#38bdf8');
      }
      createParticles(e.x, forestFloorY, '#f87171', 12);
      enemies.splice(i, 1);

      if (forestHealth <= 0) {
        forestHealth = 0;
        updateHUD();
        endGame();
        return;
      }
    }
  }

  // Powerups
  for (let i = powerups.length - 1; i >= 0; i--) {
    const p = powerups[i];
    p.y += p.vy * dt;
    const dist = Math.hypot(p.x - player.x, p.y - player.y);
    if (dist < p.radius + player.radius + 6) {
      playSound('powerup');
      if (p.type === 'solar') {
        rapidFireTimer = 7;
        addFloatingText(p.x, p.y, 'SOLAR BOOST!', '#fde047');
      } else if (p.type === 'water') {
        forestHealth = Math.min(100, forestHealth + 20);
        addFloatingText(p.x, p.y, '+20% HEALTH', '#34d399');
      } else if (p.type === 'shield') {
        shieldTimer = 8;
        addFloatingText(p.x, p.y, 'FOREST SHIELD!', '#38bdf8');
      }
      powerups.splice(i, 1);
      continue;
    }
    if (p.y > height + 20) {
      powerups.splice(i, 1);
    }
  }

  // Sort Items (nudge with player OR drag-and-drop into Sustainable [left] or Harmful [right] zone)
  const zoneWidth = Math.min(210, width * 0.26);
  for (let i = sortItems.length - 1; i >= 0; i--) {
    const item = sortItems[i];
    if (item === draggedItem) {
      item.x = Math.max(item.radius, Math.min(width - item.radius, mouse.x));
      item.y = Math.max(item.radius, Math.min(forestFloorY - 4, mouse.y));
      continue;
    }

    item.x += item.vx * dt;
    item.y += item.vy * dt;
    item.vx *= 0.94;
    item.x = Math.max(item.radius, Math.min(width - item.radius, item.x));

    // Player nudges item toward left/right zone
    const dist = Math.hypot(item.x - player.x, item.y - player.y);
    if (dist < item.radius + player.radius + 8) {
      const pushDir = item.x >= player.x ? 1 : -1;
      item.vx = pushDir * 240;
      item.y -= 10 * dt;
    }

    if (item.y + item.radius >= forestFloorY) {
      const inLeftZone = item.x <= zoneWidth;
      const inRightZone = item.x >= width - zoneWidth;

      if (inLeftZone || inRightZone) {
        const correct =
          (inLeftZone && item.category === 'sustainable') ||
          (inRightZone && item.category === 'harmful');

        if (correct) {
          correctAnswers++;
          score += 40;
          purifyEnergy = Math.min(100, purifyEnergy + 15);
          forestHealth = Math.min(100, forestHealth + 5);
          playSound('powerup');
          addFloatingText(item.x, forestFloorY - 20, 'SORTED! +40', '#34d399');
        } else {
          incorrectAnswers++;
          forestHealth = Math.max(0, forestHealth - 8);
          screenShake = 0.15;
          playSound('damage');
          addFloatingText(item.x, forestFloorY - 20, 'WRONG ZONE! -8%', '#f87171');
        }
      }
      sortItems.splice(i, 1);
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    if (pt.life <= 0) particles.splice(i, 1);
  }

  // Floating texts
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y -= 35 * dt;
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  updateHUD();
}

function drawBackground() {
  const time = performance.now() * 0.001;
  const healthRatio = forestHealth / 100;

  // Sky gradient shifts subtly with forest health
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (healthRatio > 0.4) {
    grad.addColorStop(0, '#041410');
    grad.addColorStop(0.45, '#0b2b22');
    grad.addColorStop(0.8, '#134432');
    grad.addColorStop(1, '#18533b');
  } else {
    grad.addColorStop(0, '#1a1210');
    grad.addColorStop(0.5, '#2b1e18');
    grad.addColorStop(1, '#33241c');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft glowing moon/sun orb
  const orbX = width * 0.82;
  const orbY = height * 0.2;
  const orbGlow = ctx.createRadialGradient(orbX, orbY, 10, orbX, orbY, 120);
  orbGlow.addColorStop(0, 'rgba(209, 250, 229, 0.35)');
  orbGlow.addColorStop(0.4, 'rgba(52, 211, 153, 0.1)');
  orbGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = orbGlow;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(236, 253, 245, 0.85)';
  ctx.beginPath();
  ctx.arc(orbX, orbY, 26, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars
  for (const s of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * s.twinkle + s.x);
    ctx.fillStyle = `rgba(236, 253, 245, ${s.alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drifting misty clouds
  for (const c of clouds) {
    c.x += c.speed * 0.016;
    if (c.x - 120 > width) c.x = -120;
    ctx.fillStyle = `rgba(167, 243, 208, ${c.alpha})`;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 34 * c.scale, 0, Math.PI * 2);
    ctx.arc(c.x + 28 * c.scale, c.y - 8 * c.scale, 28 * c.scale, 0, Math.PI * 2);
    ctx.arc(c.x + 56 * c.scale, c.y, 30 * c.scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant Mountain Range (Parallax Scroll)
  const floorY = height - 42;
  const mtnPeriod = 160;
  const mtnShift = (scrollOffset * 0.25) % mtnPeriod;
  ctx.fillStyle = '#09261d';
  ctx.beginPath();
  ctx.moveTo(-mtnPeriod, floorY);
  for (let x = -mtnPeriod; x <= width + mtnPeriod * 2; x += mtnPeriod) {
    const drawX = x - mtnShift;
    const worldIdx = Math.floor((x + scrollOffset * 0.25) / mtnPeriod);
    ctx.lineTo(drawX + 80, floorY - 120 - Math.sin(worldIdx * 1.3) * 30);
    ctx.lineTo(drawX + mtnPeriod, floorY - 25);
  }
  ctx.lineTo(width + mtnPeriod, floorY);
  ctx.closePath();
  ctx.fill();

  // Midground Rolling Hills (Parallax Scroll)
  const hillPeriod = 100;
  const hillShift = (scrollOffset * 0.5) % hillPeriod;
  ctx.fillStyle = '#0b3628';
  ctx.beginPath();
  ctx.moveTo(-hillPeriod, floorY);
  for (let x = -hillPeriod; x <= width + hillPeriod * 2; x += hillPeriod) {
    const drawX = x - hillShift;
    const worldIdx = Math.floor((x + scrollOffset * 0.5) / hillPeriod);
    ctx.quadraticCurveTo(drawX + 50, floorY - 58 - Math.cos(worldIdx * 1.7) * 18, drawX + hillPeriod, floorY - 14);
  }
  ctx.lineTo(width + hillPeriod, floorY);
  ctx.closePath();
  ctx.fill();

  // Living Forest Floor
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(0, floorY, width, 42);

  // Lush layered pine trees (Foreground Scroll)
  const step = 44;
  const treeShift = scrollOffset % step;
  for (let x = -step; x < width + step * 2; x += step) {
    const drawX = x - treeShift;
    const worldIdx = Math.floor((x + scrollOffset) / step);
    const hVar = (Math.sin(worldIdx * 0.8) + 1) * 8;
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.moveTo(drawX, floorY + 6);
    ctx.lineTo(drawX + 18, floorY - 26 - hVar);
    ctx.lineTo(drawX + 36, floorY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.moveTo(drawX + 5, floorY - 6);
    ctx.lineTo(drawX + 18, floorY - 32 - hVar);
    ctx.lineTo(drawX + 31, floorY - 6);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing Fireflies
  for (const f of fireflies) {
    f.x += f.speedX * 0.016;
    f.y += f.speedY * 0.016;
    if (f.x < 0) f.x = width;
    if (f.x > width) f.x = 0;
    if (f.y < height * 0.4) f.y = height - 50;
    if (f.y > height - 45) f.y = height * 0.45;

    const glow = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.2 + f.phase));
    ctx.fillStyle = `rgba(167, 243, 208, ${glow * 0.75})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shield Barrier
  if (shieldTimer > 0) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 6);
    ctx.lineTo(width, floorY - 6);
    ctx.stroke();
  }

  // Sustainable (Left) & Harmful (Right) Sorting Zones
  const zoneW = Math.min(210, width * 0.26);
  const zoneH = 38;
  const zoneY = floorY - zoneH;

  // Left: Sustainable Zone
  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(10, zoneY, zoneW - 10, zoneH, [10, 10, 0, 0]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a7f3d0';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♻️ SUSTAINABLE ZONE', 10 + (zoneW - 10) / 2, zoneY + zoneH / 2);

  // Right: Harmful Zone
  ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.75)';
  ctx.beginPath();
  ctx.roundRect(width - zoneW, zoneY, zoneW - 10, zoneH, [10, 10, 0, 0]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fecaca';
  ctx.fillText('☣️ HARMFUL ZONE', width - zoneW + (zoneW - 10) / 2, zoneY + zoneH / 2);
}

function draw() {
  ctx.save();
  if (screenShake > 0) {
    const mag = screenShake * 18;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  drawBackground();

  // Powerups
  for (const p of powerups) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.type === 'solar' ? '#facc15' : p.type === 'water' ? '#34d399' : '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.shadowColor = ctx.fillStyle;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#06281e';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.type === 'solar' ? '☀️' : p.type === 'water' ? '💧' : '🛡️', 0, 1);
    ctx.restore();
  }

  // Sort Items
  for (const item of sortItems) {
    const isDragged = item === draggedItem;
    ctx.save();
    ctx.translate(item.x, item.y);
    if (isDragged) {
      ctx.scale(1.22, 1.22);
      ctx.shadowBlur = 16;
      ctx.shadowColor = '#fff';
    }
    ctx.fillStyle = item.category === 'sustainable' ? 'rgba(16, 185, 129, 0.85)' : 'rgba(239, 68, 68, 0.85)';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.icon, 0, 1);
    ctx.restore();
  }

  // Bullets
  for (const b of bullets) {
    ctx.save();
    ctx.fillStyle = b.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Enemies
  for (const e of enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);

    if (e.type === 'smog') {
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(-8, 2, 14, 0, Math.PI * 2);
      ctx.arc(8, 2, 14, 0, Math.PI * 2);
      ctx.arc(0, -6, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === 'plastic') {
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(15, 0);
      ctx.lineTo(0, 16);
      ctx.lineTo(-15, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#84cc16';
      ctx.beginPath();
      ctx.roundRect(-20, -24, 40, 48, 8);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('☣️', 0, 0);
    }

    // HP bar for damaged enemies
    if (e.hp < e.maxHp) {
      const bw = 32;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(-bw / 2, -e.radius - 10, bw, 4);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(-bw / 2, -e.radius - 10, bw * (e.hp / e.maxHp), 4);
    }

    ctx.restore();
  }

  // Player
  if (player && gameState !== 'start') {
    player.draw();
  }

  // Sort Items (nudge with player OR drag-and-drop into Sustainable [left] or Harmful [right] zone)
  const zoneWidth = Math.min(210, width * 0.26);
  for (let i = sortItems.length - 1; i >= 0; i--) {
    const item = sortItems[i];
    if (item === draggedItem) {
      item.x = Math.max(item.radius, Math.min(width - item.radius, mouse.x));
      item.y = Math.max(item.radius, Math.min(forestFloorY - 4, mouse.y));
      continue;
    }

    item.x += item.vx * dt;
    item.y += item.vy * dt;
    item.vx *= 0.94;
    item.x = Math.max(item.radius, Math.min(width - item.radius, item.x));

    // Player nudges item toward left/right zone
    const dist = Math.hypot(item.x - player.x, item.y - player.y);
    if (dist < item.radius + player.radius + 8) {
      const pushDir = item.x >= player.x ? 1 : -1;
      item.vx = pushDir * 240;
      item.y -= 10 * dt;
    }

    if (item.y + item.radius >= forestFloorY) {
      const inLeftZone = item.x <= zoneWidth;
      const inRightZone = item.x >= width - zoneWidth;

      if (inLeftZone || inRightZone) {
        const correct =
          (inLeftZone && item.category === 'sustainable') ||
          (inRightZone && item.category === 'harmful');

        if (correct) {
          correctAnswers++;
          score += 40;
          purifyEnergy = Math.min(100, purifyEnergy + 15);
          forestHealth = Math.min(100, forestHealth + 5);
          playSound('powerup');
          addFloatingText(item.x, forestFloorY - 20, 'SORTED! +40', '#34d399');
        } else {
          incorrectAnswers++;
          forestHealth = Math.max(0, forestHealth - 8);
          screenShake = 0.15;
          playSound('damage');
          addFloatingText(item.x, forestFloorY - 20, 'WRONG ZONE! -8%', '#f87171');
        }
      }
      sortItems.splice(i, 1);
    }
  }

  // Particles
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floating Texts
  for (const ft of floatingTexts) {
    ctx.globalAlpha = Math.min(1, ft.life * 1.5);
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  // Wave Banner
  if (waveBannerTimer > 0 && gameState === 'playing') {
    ctx.save();
    ctx.globalAlpha = Math.min(1, waveBannerTimer);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '800 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#10b981';
    ctx.fillText(
      wave === 1 ? 'LEVEL 1 — WARM UP!' : wave === 2 ? 'LEVEL 2 — RISING TIDE!' : `WAVE ${wave}`,
      width / 2,
      height * 0.36
    );
    ctx.restore();
  }

  ctx.restore();
}

function loop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;

  try {
    update(dt);
    draw();
  } catch (err) {
    console.error('Game loop error:', err);
  }
  requestAnimationFrame(loop);
}

// Event Listeners
window.addEventListener('resize', resize);

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (gameState === 'start' && (e.code === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    startGame();
    return;
  }
  if (e.code === 'KeyP') togglePause();
  if (e.code === 'KeyE') triggerPurifyWave();
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('mousedown', (e) => {
  initAudio();
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  mouse.x = mx;
  mouse.y = my;

  if (e.button === 0 && gameState === 'playing') {
    // Check if clicking a sort item to drag it
    for (let i = sortItems.length - 1; i >= 0; i--) {
      const item = sortItems[i];
      if (Math.hypot(mx - item.x, my - item.y) <= item.radius + 10) {
        draggedItem = item;
        return;
      }
    }
    mouse.down = true;
  }
  if (e.button === 2) triggerPurifyWave();
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) {
    mouse.down = false;
    if (draggedItem) {
      const forestFloorY = height - 42;
      const zoneWidth = Math.min(210, width * 0.26);
      const inZoneBand = draggedItem.y >= forestFloorY - 60;
      const inLeftZone = draggedItem.x <= zoneWidth;
      const inRightZone = draggedItem.x >= width - zoneWidth;

      if (inZoneBand && (inLeftZone || inRightZone)) {
        draggedItem.y = forestFloorY - draggedItem.radius;
      }
      draggedItem = null;
    }
  }
});

// Touch Drag-and-Drop support
canvas.addEventListener('touchstart', (e) => {
  initAudio();
  const touch = e.touches[0];
  if (!touch) return;
  const rect = canvas.getBoundingClientRect();
  const tx = touch.clientX - rect.left;
  const ty = touch.clientY - rect.top;
  mouse.x = tx;
  mouse.y = ty;

  for (let i = sortItems.length - 1; i >= 0; i--) {
    const item = sortItems[i];
    if (Math.hypot(tx - item.x, ty - item.y) <= item.radius + 16) {
      draggedItem = item;
      e.preventDefault();
      return;
    }
  }
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  const touch = e.touches[0];
  if (!touch) return;
  const rect = canvas.getBoundingClientRect();
  mouse.x = touch.clientX - rect.left;
  mouse.y = touch.clientY - rect.top;
  if (draggedItem) e.preventDefault();
}, { passive: false });

canvas.addEventListener('touchend', () => {
  if (draggedItem) {
    const forestFloorY = height - 42;
    const zoneWidth = Math.min(210, width * 0.26);
    if (draggedItem.y >= forestFloorY - 60 && (draggedItem.x <= zoneWidth || draggedItem.x >= width - zoneWidth)) {
      draggedItem.y = forestFloorY - draggedItem.radius;
    }
    draggedItem = null;
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

startBtn.addEventListener('click', startGame);
resumeBtn.addEventListener('click', togglePause);
restartFromPauseBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
if (playAgainWinBtn) playAgainWinBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
if (continueLvl2Btn) {
  continueLvl2Btn.addEventListener('click', () => {
    level1CompleteScreen.classList.add('hidden');
    showActionCards();
  });
}

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
});

// Initialize
resize();
highScoreVal.textContent = highScore;
const startHighScoreVal = document.getElementById('startHighScoreVal');
if (startHighScoreVal) startHighScoreVal.textContent = highScore;
requestAnimationFrame(loop);
