const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Canvas full layar
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// BATUAI object
let batuai = {
  x: 50,
  y: canvas.height / 2,
  width: 60,
  height: 100,
  gravity: 1.6,
  lift: -10,
  velocity: 0
};

let pipes = [];
let score = 0;
let highScore = 0;
let gameRunning = false;

// Load assets
const batuaiImg = new Image();
batuaiImg.src = "batu.png";

const bgDay = new Image();
bgDay.src = "background_day.png";

const bgNight = new Image();
bgNight.src = "background_night.png";

let bgX = 0;

// 🎶 Load audio
const gameOverSound = new Audio("sounds/gameover.mp3");
const bgMusic = new Audio("sounds/music.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.4;

let musicEnabled = true;

// Game Over screen elements
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScoreText = document.getElementById("finalScore");
const bestScoreText = document.getElementById("bestScore");

// Background dinamis
function getCurrentBackground() {
  let cycle = Math.floor(score / 10);
  return cycle % 2 === 0 ? bgDay : bgNight;
}

function drawBackground() {
  const bgImg = getCurrentBackground();
  if (!bgImg.complete) return;
  bgX -= 0.5;
  if (bgX <= -canvas.width) bgX = 0;
  ctx.drawImage(bgImg, bgX, 0, canvas.width, canvas.height);
  ctx.drawImage(bgImg, bgX + canvas.width, 0, canvas.width, canvas.height);
}

// Gambar BATUAI
function drawBATUAI() {
  ctx.save();
  ctx.translate(batuai.x + batuai.width / 2, batuai.y + batuai.height / 2);
  let angle = Math.max(Math.min(batuai.velocity / 10, 0.4), -0.4);
  ctx.rotate(angle);
  ctx.drawImage(batuaiImg, -batuai.width / 2, -batuai.height / 2, batuai.width, batuai.height);
  ctx.restore();
}

// Gambar obstacle pipa
function drawPipes() {
  pipes.forEach(pipe => {
    let gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
    gradient.addColorStop(0, "#145a32");
    gradient.addColorStop(0.5, "#2ecc71");
    gradient.addColorStop(1, "#145a32");

    ctx.fillStyle = gradient;
    ctx.fillRect(pipe.x, 0, pipe.width, pipe.top);
    ctx.fillStyle = "#006400";
    ctx.fillRect(pipe.x - 5, pipe.top - 25, pipe.width + 10, 25);

    ctx.fillStyle = gradient;
    ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipe.width, pipe.bottom);
    ctx.fillStyle = "#006400";
    ctx.fillRect(pipe.x - 5, canvas.height - pipe.bottom, pipe.width + 10, 25);

    ctx.strokeStyle = "#0b3d0b";
    ctx.lineWidth = 2;
    ctx.strokeRect(pipe.x, 0, pipe.width, pipe.top);
    ctx.strokeRect(pipe.x, canvas.height - pipe.bottom, pipe.width, pipe.bottom);
  });
}

// Update
function update() {
  batuai.velocity += batuai.gravity * 0.5;
  batuai.y += batuai.velocity;

  pipes.forEach(pipe => {
    pipe.x -= 2;
    if (pipe.x + pipe.width < 0) {
      pipes.shift();
      score++;
      showScorePopup();
    }
  });

  if (batuai.y + batuai.height > canvas.height - 10 || batuai.y < 10) resetGame();

  pipes.forEach(pipe => {
    if (
      batuai.x < pipe.x + pipe.width &&
      batuai.x + batuai.width > pipe.x &&
      (batuai.y < pipe.top || batuai.y + batuai.height > canvas.height - pipe.bottom)
    ) {
      resetGame();
    }
  });
}

// Reset game
function resetGame() {
  if (score > highScore) highScore = score;
  canvas.classList.add("shake");
  setTimeout(() => canvas.classList.remove("shake"), 300);
  batuai.y = canvas.height / 2;
  batuai.velocity = 0;
  pipes = [];
  gameRunning = false;

  // Tampilkan Game Over screen
  finalScoreText.textContent = "Score: " + score;
  bestScoreText.textContent = "Best: " + highScore;
  gameOverScreen.classList.remove("hidden");

  gameOverSound.play();
  startBtn.style.display = "block";
}

// Loop utama
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawBATUAI();
  drawPipes();
  if (gameRunning) update();
  ctx.fillStyle = "black";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 10, 30);
  ctx.fillText("High Score: " + highScore, 10, 60);
  requestAnimationFrame(loop);
}

// Kontrol flap
document.addEventListener("keydown", e => {
  if (e.code === "Space") {
    if (!gameRunning) startGame();
    batuai.velocity = batuai.lift;
  }
});

document.addEventListener("touchstart", () => {
  if (!gameRunning) startGame();
  batuai.velocity = batuai.lift;
});

// Spawn obstacle
function spawnPipe() {
  let gap = Math.floor(Math.random() * 80) + canvas.height * 0.3;
  let minTop = 80;
  let maxTop = canvas.height - gap - 80;
  let top = Math.random() * (maxTop - minTop) + minTop;

  pipes.push({
    x: canvas.width,
    width: 80,
    top: top,
    bottom: canvas.height - top - gap
  });
}

setInterval(() => {
  if (gameRunning) spawnPipe();
}, 2500);

// Popup skor
function showScorePopup() {
  let popup = document.createElement("div");
  popup.innerText = "+1";
  popup.className = "score-popup";
  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 800);
}

// Start game
function startGame() {
  gameRunning = true;
  score = 0;
  pipes = [];
  batuai.y = canvas.height / 2;
  batuai.velocity = 0;
  startBtn.style.display = "none";

  // Hilangkan Game Over screen saat mulai
  gameOverScreen.classList.add("hidden");

  if (musicEnabled && bgMusic.paused) {
    bgMusic.play().catch(err => console.log("Autoplay blocked:", err));
  }
}

// Mulai loop
batuaiImg.onload = () => {
  loop();
};

// Tombol musik
const toggleBtn = document.getElementById("musicToggle");
toggleBtn.addEventListener("click", () => {
  if (musicEnabled) {
    bgMusic.pause();
    toggleBtn.textContent = "🔇 Musik";
    musicEnabled = false;
  } else {
    bgMusic.play().catch(err => console.log("Autoplay blocked:", err));
    toggleBtn.textContent = "🔊 Musik";
    musicEnabled = true;
  }
});

// Tombol start
const startBtn = document.getElementById("startBtn");
startBtn.addEventListener("click", () => {
  startGame();
});
