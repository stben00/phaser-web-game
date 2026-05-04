const WIDTH = 800;
const HEIGHT = 500;

class GameScene extends Phaser.Scene {
  constructor() {
    super("game");
    this.score = 0;
    this.isGameOver = false;
  }

  preload() {
    // Не грузим картинки — рисуем формы через Graphics (быстро и без ассетов)
  }

  create() {
    this.score = 0;
    this.isGameOver = false;

    // Background
    this.cameras.main.setBackgroundColor("#111a33");

    // Player (rectangle)
    this.player = this.add.rectangle(WIDTH / 2, HEIGHT - 50, 70, 18, 0x6ee7ff);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setImmovable(true);

    // Groups
    this.coins = this.physics.add.group();
    this.bombs = this.physics.add.group();

    // Score text
    this.scoreText = this.add.text(16, 14, "Score: 0", {
      fontSize: "20px",
      fontFamily: "system-ui, Arial",
      color: "#e8ecff",
    });

    // Instructions in game
    this.infoText = this.add.text(WIDTH - 16, 14, "← → move | R restart", {
      fontSize: "14px",
      fontFamily: "system-ui, Arial",
      color: "#b8c0ff",
    }).setOrigin(1, 0);

    // Spawners (timers)
    this.coinTimer = this.time.addEvent({
      delay: 650,
      loop: true,
      callback: () => this.spawnCoin(),
    });

    this.bombTimer = this.time.addEvent({
      delay: 900,
      loop: true,
      callback: () => this.spawnBomb(),
    });

    // Collisions
    this.physics.add.overlap(this.player, this.coins, (player, coin) => {
      coin.destroy();
      this.addScore(1);
    });

    this.physics.add.overlap(this.player, this.bombs, (player, bomb) => {
      bomb.destroy();
      this.gameOver();
    });

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

    // Little polish: particles-ish trail (simple)
    this.trail = this.add.group();
  }

  update() {
    if (this.isGameOver) {
      if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
        this.scene.restart();
      }
      return;
    }

    const speed = 520;

    // Reset velocity
    this.player.body.setVelocityX(0);

    if (this.cursors.left.isDown) this.player.body.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.player.body.setVelocityX(speed);

    // Simple trail effect
    if (Math.random() < 0.4) {
      const dot = this.add.circle(this.player.x, this.player.y + 10, 2, 0x6ee7ff, 0.35);
      this.trail.add(dot);
      this.tweens.add({
        targets: dot,
        alpha: 0,
        duration: 350,
        onComplete: () => dot.destroy(),
      });
    }
  }

  spawnCoin() {
    if (this.isGameOver) return;

    const x = Phaser.Math.Between(20, WIDTH - 20);
    const coin = this.add.circle(x, -10, 10, 0xffd166);
    this.physics.add.existing(coin);
    coin.body.setVelocityY(Phaser.Math.Between(180, 260));
    coin.body.setCircle(10);
    coin.body.setCollideWorldBounds(false);
    this.coins.add(coin);

    // cleanup when out
    coin.body.onWorldBounds = true;
    this.time.delayedCall(4000, () => coin?.destroy?.());
  }

  spawnBomb() {
    if (this.isGameOver) return;

    const x = Phaser.Math.Between(20, WIDTH - 20);
    const bomb = this.add.circle(x, -10, 11, 0xff4d6d);
    this.physics.add.existing(bomb);
    bomb.body.setVelocityY(Phaser.Math.Between(220, 340));
    bomb.body.setCircle(11);
    this.bombs.add(bomb);

    this.time.delayedCall(4000, () => bomb?.destroy?.());
  }

  addScore(n) {
    this.score += n;
    this.scoreText.setText(`Score: ${this.score}`);
  }

  gameOver() {
    this.isGameOver = true;

    // stop spawners
    this.coinTimer.remove(false);
    this.bombTimer.remove(false);

    // overlay
    const overlay = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.55);
    const title = this.add.text(WIDTH / 2, HEIGHT / 2 - 30, "GAME OVER", {
      fontSize: "44px",
      fontFamily: "system-ui, Arial",
      color: "#ffffff",
    }).setOrigin(0.5);

    const sub = this.add.text(WIDTH / 2, HEIGHT / 2 + 20, `Score: ${this.score}\nPress R to restart`, {
      fontSize: "18px",
      fontFamily: "system-ui, Arial",
      color: "#e8ecff",
      align: "center",
    }).setOrigin(0.5);

    // small animation
    this.tweens.add({
      targets: [title, sub],
      y: "-=6",
      yoyo: true,
      duration: 250,
      repeat: 2,
    });
  }
}

const config = {
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  parent: "game",
  backgroundColor: "#111a33", // ← ВАЖНО
  physics: {
    default: "arcade",
    arcade: {
      debug: false,
    },
  },
  scene: [GameScene],
};

new Phaser.Game(config);
