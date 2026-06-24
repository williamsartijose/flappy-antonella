/**
 * Flappy Antonella
 * Jogo web infantil inspirado no estilo "flappy", feito com Canvas API.
 * Sem dependências externas — HTML, CSS e JavaScript puro.
 */

// ============================================
// Referências do DOM
// ============================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const finalScoreEl = document.getElementById("finalScore");

// ============================================
// Configuração do jogo (personalize aqui!)
// ============================================
const CONFIG = {
  // Física
  gravity: 0.45,
  jumpForce: -8.5,
  maxFallSpeed: 10,

  // Obstáculos (nuvens coloridas)
  pipeGap: 160,
  pipeWidth: 70,
  pipeSpeed: 2.8,
  pipeSpawnInterval: 90, // frames entre cada obstáculo

  // Personagem
  birdX: 90,
  birdRadius: 22,

  // Cores do cenário
  skyTop: "#87ceeb",
  skyBottom: "#b8e6ff",
  groundColor: "#7ec850",
  groundStripe: "#6ab33e",

  // Sprite da personagem (desenho original da Antonella)
  spritePath: "assets/antonella-cat.png",
  spriteHeight: 72, // altura no canvas — grande o suficiente para ver o desenho

  // Cores dos obstáculos (arcos-íris suaves)
  obstacleColors: ["#ff9ff3", "#feca57", "#48dbfb", "#ff6b9d", "#a29bfe"],
};

// ============================================
// Estados do jogo
// ============================================
const STATE = {
  MENU: "menu",
  PLAYING: "playing",
  GAME_OVER: "game_over",
};

let gameState = STATE.MENU;
let score = 0;
let frameCount = 0;
let animationId = null;

// Dimensões lógicas do canvas (escala automática no resize)
let gameWidth = 400;
let gameHeight = 700;

// ============================================
// Objetos do jogo
// ============================================

/** Personagem principal — Antonella, a gatinha do desenho */
const bird = {
  x: CONFIG.birdX,
  y: 0,
  velocity: 0,
  rotation: 0,
  wingPhase: 0,

  reset() {
    this.x = CONFIG.birdX;
    this.y = gameHeight * 0.4;
    this.velocity = 0;
    this.rotation = 0;
    this.wingPhase = 0;
  },

  jump() {
    this.velocity = CONFIG.jumpForce;
    this.wingPhase = 0;
  },

  update() {
    this.velocity += CONFIG.gravity;
    if (this.velocity > CONFIG.maxFallSpeed) {
      this.velocity = CONFIG.maxFallSpeed;
    }
    this.y += this.velocity;

    // Rotação suave conforme a velocidade (efeito de voo)
    const targetRotation = Math.min(Math.max(this.velocity * 3, -25), 70);
    this.rotation += (targetRotation - this.rotation) * 0.15;

    // Animação das asas
    this.wingPhase += 0.3;
  },
};

/** Lista de obstáculos na tela */
let obstacles = [];

/** Nuvens decorativas de fundo */
let clouds = [];

/** Partículas de estrelinhas ao pontuar */
let particles = [];

/** Sprite — desenho real da gatinha da Antonella */
const antonellaSprite = new Image();
antonellaSprite.src = CONFIG.spritePath;

// ============================================
// Canvas — redimensionamento responsivo
// ============================================

function resizeCanvas() {
  const wrapper = canvas.parentElement;
  const maxW = Math.min(wrapper.clientWidth, 480);
  const maxH = Math.min(wrapper.clientHeight, 800);

  // Proporção típica de telemóvel
  const aspect = 400 / 700;
  let w = maxW;
  let h = w / aspect;

  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }

  canvas.width = gameWidth;
  canvas.height = gameHeight;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}

// ============================================
// Inicialização de elementos decorativos
// ============================================

function createCloud(x, y, size) {
  return { x, y, size, speed: 0.3 + Math.random() * 0.4 };
}

function initClouds() {
  clouds = [];
  for (let i = 0; i < 5; i++) {
    clouds.push(
      createCloud(
        Math.random() * gameWidth,
        40 + Math.random() * (gameHeight * 0.35),
        30 + Math.random() * 40
      )
    );
  }
}

function resetObstacles() {
  obstacles = [];
  frameCount = 0;
}

// ============================================
// Obstáculos
// ============================================

function spawnObstacle() {
  const minTop = 80;
  const maxTop = gameHeight - CONFIG.pipeGap - 120;
  const topHeight = minTop + Math.random() * (maxTop - minTop);
  const colorIndex = Math.floor(Math.random() * CONFIG.obstacleColors.length);

  obstacles.push({
    x: gameWidth + CONFIG.pipeWidth,
    topHeight,
    bottomY: topHeight + CONFIG.pipeGap,
    color: CONFIG.obstacleColors[colorIndex],
    passed: false,
  });
}

function updateObstacles() {
  // Gerar novo obstáculo periodicamente
  if (frameCount % CONFIG.pipeSpawnInterval === 0 && frameCount > 0) {
    spawnObstacle();
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= CONFIG.pipeSpeed;

    // Pontuação ao passar pelo obstáculo
    if (!obs.passed && obs.x + CONFIG.pipeWidth < bird.x) {
      obs.passed = true;
      score++;
      spawnScoreParticles(bird.x, bird.y);
    }

    // Remover obstáculos fora da tela
    if (obs.x + CONFIG.pipeWidth < -20) {
      obstacles.splice(i, 1);
    }
  }
}

// ============================================
// Partículas de pontuação
// ============================================

function spawnScoreParticles(x, y) {
  for (let i = 0; i < 6; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: -2 - Math.random() * 3,
      life: 30,
      color: ["#ffd93d", "#ff6b9d", "#48dbfb"][Math.floor(Math.random() * 3)],
      size: 4 + Math.random() * 4,
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.1;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

// ============================================
// Colisão
// ============================================

function checkCollision() {
  const groundY = gameHeight - 60;
  const margin = 6;

  // Chão e teto
  if (bird.y + CONFIG.birdRadius - margin > groundY) return true;
  if (bird.y - CONFIG.birdRadius + margin < 0) return true;

  // Obstáculos (retângulos arredondados)
  for (const obs of obstacles) {
    const inX =
      bird.x + CONFIG.birdRadius - margin > obs.x &&
      bird.x - CONFIG.birdRadius + margin < obs.x + CONFIG.pipeWidth;

    if (!inX) continue;

    const hitTop = bird.y - CONFIG.birdRadius + margin < obs.topHeight;
    const hitBottom = bird.y + CONFIG.birdRadius - margin > obs.bottomY;

    if (hitTop || hitBottom) return true;
  }

  return false;
}

// ============================================
// Desenho — cenário
// ============================================

function drawBackground() {
  // Céu em gradiente
  const gradient = ctx.createLinearGradient(0, 0, 0, gameHeight);
  gradient.addColorStop(0, CONFIG.skyTop);
  gradient.addColorStop(1, CONFIG.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, gameWidth, gameHeight);

  // Sol fofo
  ctx.beginPath();
  ctx.arc(gameWidth - 60, 70, 35, 0, Math.PI * 2);
  ctx.fillStyle = "#ffe66d";
  ctx.fill();
  ctx.strokeStyle = "#ff9f43";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Raios do sol
  ctx.strokeStyle = "#ffe66d";
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(
      gameWidth - 60 + Math.cos(angle) * 42,
      70 + Math.sin(angle) * 42
    );
    ctx.lineTo(
      gameWidth - 60 + Math.cos(angle) * 52,
      70 + Math.sin(angle) * 52
    );
    ctx.stroke();
  }
}

function drawCloud(cloud) {
  const { x, y, size } = cloud;
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";

  ctx.beginPath();
  ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
  ctx.arc(x + size * 0.4, y - size * 0.15, size * 0.4, 0, Math.PI * 2);
  ctx.arc(x + size * 0.8, y, size * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function updateClouds() {
  for (const cloud of clouds) {
    cloud.x -= cloud.speed;
    if (cloud.x + cloud.size < 0) {
      cloud.x = gameWidth + cloud.size;
      cloud.y = 40 + Math.random() * (gameHeight * 0.35);
    }
  }
}

function drawGround() {
  const groundY = gameHeight - 60;

  // Grama
  ctx.fillStyle = CONFIG.groundColor;
  ctx.fillRect(0, groundY, gameWidth, 60);

  // Listras decorativas
  ctx.fillStyle = CONFIG.groundStripe;
  for (let x = 0; x < gameWidth; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 60);
    ctx.lineTo(x + 10, groundY + 45);
    ctx.lineTo(x + 20, groundY + 60);
    ctx.fill();
  }

  // Flores simples no chão
  const flowerPositions = [50, 150, 280, 350];
  flowerPositions.forEach((fx, i) => {
    const fy = groundY + 15;
    const colors = ["#ff6b9d", "#a29bfe", "#ffd93d", "#48dbfb"];
    ctx.fillStyle = colors[i % colors.length];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe66d";
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

// ============================================
// Desenho — obstáculos (pilares coloridos arredondados)
// ============================================

function drawRoundedRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawObstacle(obs) {
  const { x, topHeight, bottomY, color } = obs;
  const w = CONFIG.pipeWidth;
  const capH = 18;
  const radius = 12;

  // Sombra suave
  ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
  drawRoundedRect(x + 3, 0, w, topHeight, radius);
  ctx.fill();
  drawRoundedRect(x + 3, bottomY, w, gameHeight - bottomY - 60, radius);
  ctx.fill();

  // Pilar de cima
  ctx.fillStyle = color;
  drawRoundedRect(x, 0, w, topHeight, radius);
  ctx.fill();

  // Tampa de cima
  ctx.fillStyle = shadeColor(color, -20);
  drawRoundedRect(x - 5, topHeight - capH, w + 10, capH, 8);
  ctx.fill();

  // Pilar de baixo
  ctx.fillStyle = color;
  drawRoundedRect(x, bottomY, w, gameHeight - bottomY - 60, radius);
  ctx.fill();

  // Tampa de baixo
  ctx.fillStyle = shadeColor(color, -20);
  drawRoundedRect(x - 5, bottomY, w + 10, capH, 8);
  ctx.fill();

  // Brilho
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  drawRoundedRect(x + 8, 10, 12, topHeight - 20, 6);
  ctx.fill();
}

/** Escurece ou clareia uma cor hex */
function shadeColor(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + percent));
  const b = Math.min(255, Math.max(0, (num & 0xff) + percent));
  return `rgb(${r},${g},${b})`;
}

// ============================================
// Desenho — Antonella (sprite do desenho original)
// ============================================

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate((bird.rotation * Math.PI) / 180);

  if (antonellaSprite.complete && antonellaSprite.naturalWidth > 0) {
    const h = CONFIG.spriteHeight;
    const aspect = antonellaSprite.naturalWidth / antonellaSprite.naturalHeight;
    const w = h * aspect;

    ctx.drawImage(antonellaSprite, -w / 2, -h / 2, w, h);
  }

  ctx.restore();
}

// ============================================
// Desenho — UI no canvas (pontuação)
// ============================================

function drawScore() {
  ctx.save();
  ctx.font = "bold 36px 'Segoe UI', sans-serif";
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.strokeStyle = "rgba(90, 61, 107, 0.5)";
  ctx.lineWidth = 4;
  ctx.strokeText(String(score), gameWidth - 20, 50);
  ctx.fillText(String(score), gameWidth - 20, 50);
  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = p.life / 30;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ============================================
// Loop principal do jogo
// ============================================

function update() {
  if (gameState === STATE.PLAYING) {
    bird.update();
    updateObstacles();
    updateClouds();
    updateParticles();

    if (checkCollision()) {
      endGame();
    }
  } else {
    // No menu, nuvens ainda se movem suavemente
    updateClouds();
    // Antonella flutua no lugar
    bird.y = gameHeight * 0.4 + Math.sin(frameCount * 0.05) * 8;
    bird.wingPhase += 0.15;
  }

  frameCount++;
}

function draw() {
  drawBackground();

  for (const cloud of clouds) {
    drawCloud(cloud);
  }

  for (const obs of obstacles) {
    drawObstacle(obs);
  }

  drawGround();
  drawBird();
  drawParticles();

  if (gameState === STATE.PLAYING) {
    drawScore();
  }
}

function gameLoop() {
  update();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

// ============================================
// Controle de estados
// ============================================

function startGame() {
  score = 0;
  frameCount = 0;
  particles = [];
  bird.reset();
  resetObstacles();
  spawnObstacle();

  gameState = STATE.PLAYING;
  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
}

function endGame() {
  gameState = STATE.GAME_OVER;
  finalScoreEl.textContent = String(score);
  gameOverScreen.classList.remove("hidden");
}

function showMenu() {
  gameState = STATE.MENU;
  bird.reset();
  resetObstacles();
  particles = [];
  score = 0;

  startScreen.classList.remove("hidden");
  gameOverScreen.classList.add("hidden");
}

function handleJump() {
  if (gameState === STATE.PLAYING) {
    bird.jump();
  }
}

// ============================================
// Eventos de entrada
// ============================================

function onPointerDown(e) {
  // Evita duplo salto ao clicar nos botões
  if (e.target.closest(".btn")) return;
  handleJump();
}

startBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

restartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

canvas.addEventListener("pointerdown", onPointerDown);

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (gameState === STATE.MENU) {
      startGame();
    } else if (gameState === STATE.PLAYING) {
      handleJump();
    }
  }
});

window.addEventListener("resize", resizeCanvas);

// ============================================
// Inicialização
// ============================================

function init() {
  resizeCanvas();
  initClouds();
  bird.reset();
  gameLoop();
}

init();
