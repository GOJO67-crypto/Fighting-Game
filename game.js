
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const health1 = document.getElementById("health1");
const health2 = document.getElementById("health2");
const timerDisplay = document.getElementById("timer");
const message = document.getElementById("message");

const keys = {};

let gameOver = false;
let timeLeft = 60;
let lastTime = 0;
let timerAccumulator = 0;

class Fighter {
  constructor(x, color, controls, facing) {
    this.x = x;
    this.y = 350;
    this.width = 55;
    this.height = 110;

    this.color = color;
    this.controls = controls;
    this.facing = facing;

    this.health = 100;
    this.velocityY = 0;
    this.speed = 5;
    this.grounded = true;

    this.attack = null;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.hitDone = false;

    this.blocking = false;
    this.stun = 0;
  }

  move(opponent) {
    if (this.stun > 0) {
      this.stun--;
      return;
    }

    this.facing = this.x < opponent.x ? 1 : -1;

    if (keys[this.controls.block]) {
      this.blocking = true;
    } else {
      this.blocking = false;
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown--;
    }

    if (!this.attack && !this.blocking) {
      if (keys[this.controls.left]) {
        this.x -= this.speed;
      }

      if (keys[this.controls.right]) {
        this.x += this.speed;
      }

      if (keys[this.controls.jump] && this.grounded) {
        this.velocityY = -15;
        this.grounded = false;
      }
    }

    this.velocityY += 0.7;
    this.y += this.velocityY;

    if (this.y >= 350) {
      this.y = 350;
      this.velocityY = 0;
      this.grounded = true;
    }

    this.x = Math.max(10, Math.min(895, this.x));
  }

  startAttack(type) {
    if (
      gameOver ||
      this.attack ||
      this.attackCooldown > 0 ||
      this.blocking ||
      this.stun > 0
    ) return;

    this.attack = type;
    this.attackTimer = 16;
    this.hitDone = false;
    this.attackCooldown = 23;
  }

  updateAttack(opponent) {
    if (!this.attack) return;

    this.attackTimer--;

    const active = this.attackTimer >= 5 &&
                   this.attackTimer <= 11;

    if (active && !this.hitDone) {
      const range = this.attack === "kick" ? 105 : 85;

      const distance = Math.abs(
        (this.x + this.width / 2) -
        (opponent.x + opponent.width / 2)
      );

      if (distance < range && Math.abs(this.y - opponent.y) < 85) {
        let damage = this.attack === "kick" ? 13 : 8;

        if (opponent.blocking) {
          damage = Math.ceil(damage * 0.2);
        } else {
          opponent.stun = 8;
        }

        opponent.health = Math.max(0, opponent.health - damage);

        this.hitDone = true;
      }
    }

    if (this.attackTimer <= 0) {
      this.attack = null;
    }
  }

  draw() {
    ctx.save();

    const center = this.x + this.width / 2;

    // Shadow
    ctx.fillStyle = "#00000066";
    ctx.beginPath();
    ctx.ellipse(center, 465, 45, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = this.color;

    ctx.fillRect(
      this.x + 8,
      this.y + 35,
      39,
      48
    );

    // Head
    ctx.fillStyle = "#f0b68a";
    ctx.fillRect(
      this.x + 12,
      this.y + 5,
      32,
      32
    );

    // Hair
    ctx.fillStyle = "#171717";
    ctx.fillRect(
      this.x + 10,
      this.y + 3,
      36,
      10
    );

    // Eyes
    ctx.fillStyle = "#111";

    const eyeX = this.facing === 1
      ? this.x + 34
      : this.x + 16;

    ctx.fillRect(eyeX, this.y + 19, 5, 5);

    // Legs
    ctx.fillStyle = "#222";

    ctx.fillRect(
      this.x + 10,
      this.y + 80,
      15,
      30
    );

    ctx.fillRect(
      this.x + 31,
      this.y + 80,
      15,
      30
    );

    // Arms
    ctx.fillStyle = "#f0b68a";

    if (this.attack === "punch") {
      const armX = this.facing === 1
        ? this.x + 42
        : this.x - 27;

      ctx.fillRect(armX, this.y + 45, 38, 12);
    } else if (this.attack === "kick") {
      const legX = this.facing === 1
        ? this.x + 40
        : this.x - 45;

      ctx.fillStyle = "#222";
      ctx.fillRect(legX, this.y + 72, 55, 14);
    } else {
      ctx.fillRect(
        this.x + (this.facing === 1 ? 40 : -10),
        this.y + 42,
        18,
        12
      );
    }

    // Blocking effect
    if (this.blocking) {
      ctx.strokeStyle = "#48dfff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(center, this.y + 55, 50, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

const player1 = new Fighter(
  170,
  "#e83b3b",
  {
    left: "a",
    right: "d",
    jump: "w",
    punch: "f",
    kick: "g",
    block: "s"
  },
  1
);

const player2 = new Fighter(
  730,
  "#367bff",
  {
    left: "arrowleft",
    right: "arrowright",
    jump: "arrowup",
    punch: "k",
    kick: "l",
    block: "arrowdown"
  },
  -1
);

window.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();

  if (key.startsWith("arrow") || key === " ") {
    e.preventDefault();
  }

  keys[key] = true;

  if (e.repeat || gameOver) return;

  if (key === "f") player1.startAttack("punch");
  if (key === "g") player1.startAttack("kick");

  if (key === "k") player2.startAttack("punch");
  if (key === "l") player2.startAttack("kick");
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, 500);

  gradient.addColorStop(0, "#10102c");
  gradient.addColorStop(1, "#302044");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 960, 500);

  // Moon
  ctx.fillStyle = "#e8d9ff";
  ctx.beginPath();
  ctx.arc(760, 95, 42, 0, Math.PI * 2);
  ctx.fill();

  // City buildings
  for (let i = 0; i < 12; i++) {
    const x = i * 85;

    ctx.fillStyle = "#111124";
    ctx.fillRect(x, 190, 65, 275);

    ctx.fillStyle = "#ffb84a";

    for (let j = 0; j < 4; j++) {
      ctx.fillRect(x + 10, 210 + j * 45, 8, 12);
      ctx.fillRect(x + 35, 210 + j * 45, 8, 12);
    }
  }

  // Floor
  ctx.fillStyle = "#191923";
  ctx.fillRect(0, 465, 960, 35);

  ctx.strokeStyle = "#ff3434";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 465);
  ctx.lineTo(960, 465);
  ctx.stroke();
}

function updateHUD() {
  health1.style.width = player1.health + "%";
  health2.style.width = player2.health + "%";

  if (player1.health < 30) {
    health1.style.background = "#ff2222";
  }

  if (player2.health < 30) {
    health2.style.background = "#ff2222";
  }
}

function finishGame() {
  gameOver = true;

  if (player1.health > player2.health) {
    message.textContent = "🏆 PLAYER 1 WINS!";
  } else if (player2.health > player1.health) {
    message.textContent = "🏆 PLAYER 2 WINS!";
  } else {
    message.textContent = "DRAW!";
  }
}

function update(timestamp) {
  if (gameOver) return;

  const delta = Math.min(
    (timestamp - lastTime) / 16.67 || 1,
    2
  );

  lastTime = timestamp;

  player1.move(player2);
  player2.move(player1);

  player1.updateAttack(player2);
  player2.updateAttack(player1);

  // Prevent overlapping
  const distance = Math.abs(player1.x - player2.x);

  if (distance < 55) {
    if (player1.x < player2.x) {
      player1.x -= 1;
      player2.x += 1;
    } else {
      player1.x += 1;
      player2.x -= 1;
    }
  }

  timerAccumulator += delta;

  if (timerAccumulator >= 60) {
    timerAccumulator = 0;
    timeLeft--;
    timerDisplay.textContent = timeLeft;
  }

  updateHUD();

  if (
    player1.health <= 0 ||
    player2.health <= 0 ||
    timeLeft <= 0
  ) {
    finishGame();
  }
}

function render() {
  drawBackground();
  player1.draw();
  player2.draw();
}

function loop(timestamp) {
  update(timestamp);
  render();
  requestAnimationFrame(loop);
}

function restart() {
  player1.health = 100;
  player2.health = 100;

  player1.x = 170;
  player2.x = 730;

  player1.y = 350;
  player2.y = 350;

  player1.velocityY = 0;
  player2.velocityY = 0;

  player1.attack = null;
  player2.attack = null;

  player1.attackCooldown = 0;
  player2.attackCooldown = 0;

  player1.stun = 0;
  player2.stun = 0;

  player1.blocking = false;
  player2.blocking = false;

  player1.hitDone = false;
  player2.hitDone = false;

  timeLeft = 60;
  timerAccumulator = 0;
  timerDisplay.textContent = 60;

  health1.style.background = "#00ff77";
  health2.style.background = "#00ff77";

  gameOver = false;
  message.textContent = "FIGHT!";
}

document.getElementById("restart").addEventListener(
  "click",
  restart
);

requestAnimationFrame(loop);

