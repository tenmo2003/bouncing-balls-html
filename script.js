const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const width = (canvas.width = window.innerWidth);
const height = (canvas.height = window.innerHeight);

function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomRGB() {
  return `rgb(${random(0, 255)}, ${random(0, 255)}, ${random(0, 255)})`;
}

class Shape {
  constructor(x, y, color, size) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.size = size;
  }

  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
    ctx.fill();
  }

  collide(other) {
    const dx = this.x - other.x;
    const dy = this.y - other.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < this.size + other.size) {
      return true;
    }
    return false;
  }
}

class EvilCircle extends Shape {
  constructor(x, y, color, size) {
    super(x, y, color, size);
  }

  move(dirX, dirY) {
    this.x += this.size * dirX;
    this.y += this.size * dirY;
  }

  update() {
    if (this.x + this.size > width) {
      this.move(-1, 0);
    }
    if (this.y + this.size > height) {
      this.move(0, -1);
    }
    if (this.x - this.size < 0) {
      this.move(1, 0);
    }
    if (this.y - this.size < 0) {
      this.move(0, 1);
    }
  }

  draw() {
    ctx.beginPath();
    ctx.lineWidth = 5;
    ctx.fillStyle = "black";
    ctx.strokeStyle = "white";
    ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.fill();
  }

  checkCollide(other) {
    if (this.collide(other)) {
      other.eliminate();
    }
  }
}

class Ball extends Shape {
  constructor(x, y, velX, velY, color, size) {
    super(x, y, color, size);
    this.velX = velX;
    this.velY = velY;
    this.eliminated = false;
  }

  draw() {
    if (this.eliminated) {
      return;
    }
    super.draw();
  }

  update() {
    if (this.eliminated) {
      return;
    }
    if (this.x + this.size > width || this.x - this.size < 0) {
      this.velX *= -1;
    }
    if (this.y + this.size > height || this.y - this.size < 0) {
      this.velY *= -1;
    }

    this.x += this.velX;
    this.y += this.velY;
  }

  checkCollide(other) {
    if (this.eliminated || other.eliminated) {
      return;
    }

    if (this.collide(other)) {
      other.color = this.color = randomRGB();
    }
  }

  eliminate() {
    this.eliminated = true;
  }
}

const INITIAL_NUMBER_OF_BALLS = 25;

let balls = [];
for (let i = 0; i < INITIAL_NUMBER_OF_BALLS; i++) {
  const size = random(10, 50);
  balls.push(
    new Ball(
      random(0 + size, width - size),
      random(0 + size, height - size),
      random(-7, 7),
      random(-7, 7),
      randomRGB(),
      size,
    ),
  );
}

const evilCircle = new EvilCircle(width / 2, height / 2, "red", 10);

function loop() {
  ctx.fillStyle = "rgb(0 0 0 / 25%)";
  ctx.fillRect(0, 0, width, height);

  for (const ball of balls) {
    for (const otherBall of balls) {
      if (ball !== otherBall) {
        ball.checkCollide(otherBall);
      }
    }
    evilCircle.checkCollide(ball);

    ball.update();
    ball.draw();
  }

  evilCircle.update();
  evilCircle.draw();

  document.getElementById("current-balls-count").innerText =
    "Ball count: " + balls.filter((b) => !b.eliminated).length;

  requestAnimationFrame(loop);
}

loop();

window.addEventListener("keydown", (e) => {
  console.log(e.key);
  if (e.key === "ArrowLeft") {
    evilCircle.move(-1, 0);
  } else if (e.key === "ArrowRight") {
    evilCircle.move(1, 0);
  } else if (e.key === "ArrowUp") {
    evilCircle.move(0, -1);
  } else if (e.key === "ArrowDown") {
    evilCircle.move(0, 1);
  }
});
