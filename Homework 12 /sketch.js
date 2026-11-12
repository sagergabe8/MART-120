
// Arrow keys (or WASD) move the player. Click to place a gray square.
// Leave through the green exit on the right wall to win. Collisions are ignored.

//  Global variables 

// Player
let playerX = 40;
let playerY = 200;
let playerSize = 24;
let playerSpeed = 3;

// Border and exit
let borderSize = 10;
let exitTop = 150;
let exitBottom = 250;

// Obstacle 1: red rectangle (drifts mostly side to side)
let ob1 = { x: 150, y: 80, w: 50, h: 30, dx: 1.5, dy: 0.5 };

// Obstacle 2: blue square (drifts mostly up and down)
let ob2 = { x: 300, y: 300, w: 70, h: 70, dx: 0.5, dy: -1.5 };

// Obstacle 3: yellow circle (drifts diagonally)
let ob3 = { x: 450, y: 150, w: 35, h: 35, dx: 1, dy: 1 };

// Obstacle placed with the mouse
let clickX = 0;
let clickY = 0;
let hasClicked = false;

// Win state
let hasWon = false;

// p5.js main functions 

function setup() {
  createCanvas(600, 400);
}

function draw() {
  background(235);

  drawExit();
  drawBorders();

  movePlayer();
  moveObstacle1();
  moveObstacle2();
  moveObstacle3();

  createObstacles();
  drawClickObject();
  createPlayer();

  checkWin();
  displayWinMessage();
}

//  Player 

// Draws the player at its current position
function createPlayer() {
  fill(40, 180, 90);
  stroke(0);
  ellipse(playerX, playerY, playerSize, playerSize);
}

// Moves the player with the keyboard and keeps it inside the borders
// (except through the exit opening on the right wall)
function movePlayer() {
  if (hasWon === true) {
    return; // stop moving once the game is won
  }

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

  let half = playerSize / 2;
  let inExitRange = playerY > exitTop + half && playerY < exitBottom - half;

  // Left wall
  if (playerX < borderSize + half) {
    playerX = borderSize + half;
  }

  // Right wall (open at the exit)
  if (playerX > width - borderSize - half && !inExitRange) {
    playerX = width - borderSize - half;
  }

  // Top and bottom walls
  if (playerY < borderSize + half) {
    playerY = borderSize + half;
  } else if (playerY > height - borderSize - half) {
    playerY = height - borderSize - half;
  }
}

//  Obstacles

// Draws all three moving obstacles (different sizes and colors)
function createObstacles() {
  stroke(0);

  fill(230, 80, 80);
  rect(ob1.x, ob1.y, ob1.w, ob1.h);

  fill(80, 120, 230);
  rect(ob2.x, ob2.y, ob2.w, ob2.h);

  fill(240, 200, 60);
  ellipse(ob3.x, ob3.y, ob3.w, ob3.h);
}

// Obstacle 1: random horizontal jitter, wraps on all sides
function moveObstacle1() {
  ob1.dx = ob1.dx + random(-0.4, 0.4);
  ob1.dy = ob1.dy + random(-0.1, 0.1);
  ob1.dx = constrain(ob1.dx, -3, 3);
  ob1.dy = constrain(ob1.dy, -1, 1);

  ob1.x = ob1.x + ob1.dx;
  ob1.y = ob1.y + ob1.dy;

  if (ob1.x > width) {
    ob1.x = 0 - ob1.w;
  } else if (ob1.x + ob1.w < 0) {
    ob1.x = width;
  }

  if (ob1.y > height) {
    ob1.y = 0 - ob1.h;
  } else if (ob1.y + ob1.h < 0) {
    ob1.y = height;
  }
}

// Obstacle 2: random vertical jitter, wraps on all sides
function moveObstacle2() {
  ob2.dx = ob2.dx + random(-0.1, 0.1);
  ob2.dy = ob2.dy + random(-0.4, 0.4);
  ob2.dx = constrain(ob2.dx, -1, 1);
  ob2.dy = constrain(ob2.dy, -3, 3);

  ob2.x = ob2.x + ob2.dx;
  ob2.y = ob2.y + ob2.dy;

  if (ob2.x > width) {
    ob2.x = 0 - ob2.w;
  } else if (ob2.x + ob2.w < 0) {
    ob2.x = width;
  }

  if (ob2.y > height) {
    ob2.y = 0 - ob2.h;
  } else if (ob2.y + ob2.h < 0) {
    ob2.y = height;
  }
}

// Obstacle 3 (circle, x and y are its center): random diagonal drift, wraps on all sides
function moveObstacle3() {
  ob3.dx = ob3.dx + random(-0.3, 0.3);
  ob3.dy = ob3.dy + random(-0.3, 0.3);
  ob3.dx = constrain(ob3.dx, -2.5, 2.5);
  ob3.dy = constrain(ob3.dy, -2.5, 2.5);

  ob3.x = ob3.x + ob3.dx;
  ob3.y = ob3.y + ob3.dy;

  if (ob3.x - ob3.w / 2 > width) {
    ob3.x = 0 - ob3.w / 2;
  } else if (ob3.x + ob3.w / 2 < 0) {
    ob3.x = width + ob3.w / 2;
  }

  if (ob3.y - ob3.h / 2 > height) {
    ob3.y = 0 - ob3.h / 2;
  } else if (ob3.y + ob3.h / 2 < 0) {
    ob3.y = height + ob3.h / 2;
  }
}

// Mouse 

// p5.js event: remember where the mouse was pressed
function mousePressed() {
  if (hasWon === false) {
    clickX = mouseX;
    clickY = mouseY;
    hasClicked = true;
  }
}

// Draws the non-moving obstacle at the last place the mouse was pressed
function drawClickObject() {
  if (hasClicked === true) {
    fill(90);
    stroke(0);
    rect(clickX - 15, clickY - 15, 30, 30);
  }
}

// Borders and exit 

// Draws walls around the screen, leaving a gap for the exit on the right
function drawBorders() {
  noStroke();
  fill(50);
  rect(0, 0, width, borderSize);                       // top
  rect(0, height - borderSize, width, borderSize);     // bottom
  rect(0, 0, borderSize, height);                      // left
  rect(width - borderSize, 0, borderSize, exitTop);    // right, above exit
  rect(width - borderSize, exitBottom, borderSize, height - exitBottom); // right, below exit
}

// Draws the exit in the gap of the right wall
function drawExit() {
  noStroke();
  fill(60, 200, 90);
  rect(width - borderSize, exitTop, borderSize, exitBottom - exitTop);

  fill(0);
  textSize(12);
  textAlign(RIGHT, CENTER);
  text("EXIT", width - borderSize - 6, (exitTop + exitBottom) / 2);
}

// Winning 

// Sets hasWon when the player passes through the exit
function checkWin() {
  if (playerX > width && playerY > exitTop && playerY < exitBottom) {
    hasWon = true;
  }
}

// Shows the "You Win!" message once the game is won
function displayWinMessage() {
  if (hasWon === true) {
    fill(255, 255, 255, 220);
    noStroke();
    rect(0, 0, width, height);

    fill(30, 150, 70);
    textSize(48);
    textAlign(CENTER, CENTER);
    text("You Win!", width / 2, height / 2);
  }
}