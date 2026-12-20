const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const pHealth = document.getElementById("pHealth");
const eHealth = document.getElementById("eHealth");
const timerDisplay = document.getElementById("timer");
const message = document.getElementById("message");

const keys = {};
let running = false;
let gameOver = false;
let timer = 60;
let lastTime = 0;
let timerElapsed = 0;

const ground = 370;

class Fighter {
  constructor(x, color, facing, isPlayer) {
    this.x = x;
    this.y = ground;
    this.width = 55;
    this.height = 110;
    this.color = color;
    this.facing = facing;
    this.isPlayer = isPlayer;

    this.health = 100;
    this.speed = 4;
    this.velocityY = 0;
    this.jumping = false;
    this.blocking = false;

    this.attack = null;
    this.attackTimer = 0;
    this.cooldown = 0;
    this.hitThisAttack = false;
    this.flash = 0;
    this.specialCooldown = 0;
  }

  get bottom() {
    return this.y;
  }

  move(direction) {
    if (this.attackTimer > 0) return;

    this.x += direction * this.speed;
    this.x = Math.max(15, Math.min(canvas.width - this.width - 15, this.x));
  }

  jump() {
    if (!this.jumping && running) {
      this.velocityY = -13;
      this.jumping = true;
    }
  }

  startAttack(type) {
    if (!running || this.cooldown > 0 || this.attackTimer > 0) return;

    const attacks = {
      punch: { damage: 9, range: 90, duration: 18 },
      kick: { damage: 14, range: 110, duration: 25 },
      special: { damage: 24, range: 160, duration: 35 }
    };

    if (type === "special" && this.specialCooldown > 0) return;

    this.attack = attacks[type];
    this.attackType = type;
    this.attackTimer = this.attack.duration;
    this.hitThisAttack = false;
    this.cooldown = type === "special" ? 60 : 12;

    if (type === "special") this.specialCooldown = 180;
  }

  update(dt) {
    const step = Math.min(dt / 16.67, 2);

    this.cooldown = Math.max(0, this.cooldown - step);
    this.specialCooldown = Math.max(0, this.specialCooldown - step);
    this.flash = Math.max(0, this.flash - step);

    if (this.attackTimer > 0) {
      this.attackTimer = Math.max(0, this.attackTimer - step);
      if (this.attackTimer === 0) this.attack = null;
    }

    this.velocityY += 0.65 * step;
    this.y += this.velocityY * step;

    if (this.y >= ground) {
      this.y = ground;
      this.velocityY = 0;
      this.jumping = false;
    }

    if (this.attack && !this.hitThisAttack) {
      this.checkHit();
    }
  }

  checkHit() {
    const opponent = this.isPlayer ? enemy : player;

    const distance = opponent.x - this.x;
    const inFront = this.facing === 1
      ? distance > -10 && distance < this.attack.range
      : distance < 10 && distance > -this.attack.range;

    const verticalDistance = Math.abs(opponent.y - this.y);

    if (inFront && verticalDistance < 65) {
      this.hitThisAttack = true;

      const damage = opponent.block
