
// Move the player with the arrow keys (or WASD), avoid nothing (no collisions!),
// click to drop a stationary obstacle, and leave through the green exit to win.

let playerX = 40;
let playerY = 200;
let playerSize = 24;
let playerSpeed = 3;

let obstacles = [];      // moving obstacles
let placedObstacles = []; // obstacles added by mouse clicks

// Exit sits on the right edge of the canvas
let exitTop = 150;
let exitBottom = 250;
let exitWidth = 12;

let hasWon = false;

function setup() {
  createCanvas(600, 400);

  // Moving obstacles of different sizes and colors
  obstacles.push(makeObstacle(150, 80, 50, 30, color(230, 80, 80)));    // red rectangle
  obstacles.push(makeObstacle(300, 300, 70, 70, color(80, 120, 230)));  // blue square
  obstacles.push(makeObstacle(450, 150, 30, 30, color(240, 200, 60)));  // yellow square
  obstacles.push(makeObstacle(220, 200, 40, 60, color(160, 90, 210)));  // purple rectangle
}

function makeObstacle(x, y, w, h, c) {
  return {
    x: x,
    y: y,
    w: w,
    h: h,
    c: c,
    dx: random(-2, 2),
    dy: random(-2, 2)
  };
}

function draw() {
  background(235);

  drawExit();

  if (hasWon === false) {
    movePlayer();
    moveObstacles();
  }

  drawObstacles();
  drawPlacedObstacles();
  drawPlayer();

  // Check whether the player went through the exit
  // (past the right edge AND within the exit opening)
  if (playerX > width && playerY > exitTop && playerY < exitBottom) {
    hasWon = true;
  }

  if (hasWon === true) {
    showWinMessage();
  }
}

// ---------- Player ----------

function movePlayer() {
  // Keyboard movement: arrow keys or WASD (logical OR)
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) {
    playerX = playerX - playerSpeed;
  } else if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) {
    playerX = playerX + playerSpeed;
  }

  if (keyIsDown(UP_ARROW) || keyIsDown(87)) {
    playerY = playerY - playerSpeed;
  } else if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) {
    playerY = playerY + playerSpeed;
  }

  // Keep the player on the canvas, except through the exit opening
  let inExitRange = playerY > exitTop && playerY < exitBottom;

  if (playerX < playerSize / 2) {
    playerX = playerSize / 2;
  } else if (playerX > width - playerSize / 2 && !inExitRange) {
    playerX = width - playerSize / 2;
  }

  if (playerY < playerSize / 2) {
    playerY = playerSize / 2;
  } else if (playerY > height - playerSize / 2) {
    playerY = height - playerSize / 2;
  }
}

function drawPlayer() {
  fill(40, 180, 90);
  stroke(0);
  ellipse(playerX, playerY, playerSize, playerSize);
}

// Moving obstacles

function moveObstacles() {
  for (let i = 0; i < obstacles.length; i++) {
    let o = obstacles[i];

    // Small random nudge each frame so the motion feels random
    o.dx = o.dx + random(-0.3, 0.3);
    o.dy = o.dy + random(-0.3, 0.3);
    o.dx = constrain(o.dx, -3, 3);
    o.dy = constrain(o.dy, -3, 3);

    o.x = o.x + o.dx;
    o.y = o.y + o.dy;

    // Wrap around to the opposite side
    if (o.x > width) {
      o.x = 0 - o.w;
    } else if (o.x + o.w < 0) {
      o.x = width;
    }

    if (o.y > height) {
      o.y = 0 - o.h;
    } else if (o.y + o.h < 0) {
      o.y = height;
    }
  }
}

function drawObstacles() {
  stroke(0);
  for (let i = 0; i < obstacles.length; i++) {
    let o = obstacles[i];
    fill(o.c);
    rect(o.x, o.y, o.w, o.h);
  }
}

// Mouse-placed obstacles 

function mousePressed() {
  // Only place obstacles while the game is still being played
  if (hasWon === false) {
    placedObstacles.push({ x: mouseX, y: mouseY });
  }
}

function drawPlacedObstacles() {
  fill(90);
  stroke(0);
  for (let i = 0; i < placedObstacles.length; i++) {
    let p = placedObstacles[i];
    rect(p.x - 15, p.y - 15, 30, 30);
  }
}

// Exit and win message 

function drawExit() {
  noStroke();
  fill(60, 200, 90);
  rect(width - exitWidth, exitTop, exitWidth, exitBottom - exitTop);

  fill(0);
  textSize(12);
  textAlign(RIGHT, CENTER);
  text("EXIT", width - exitWidth - 4, (exitTop + exitBottom) / 2);
}

function showWinMessage() {
  fill(255, 255, 255, 220);
  noStroke();
  rect(0, 0, width, height);

  fill(30, 150, 70);
  textSize(48);
  textAlign(CENTER, CENTER);
  text("You Win!", width / 2, height / 2);
}