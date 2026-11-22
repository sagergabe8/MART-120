// Game rebuilt with arrays
// Arrow keys (or WASD) move the player. Click to place a gray square.
// Leave through the green exit on the right wall to win. Collisions are ignored.

// Global variables 

// Player
let playerX = 40;
let playerY = 200;
let playerSize = 24;
let playerSpeed = 3;

// Border and exit
let borderSize = 10;
let exitTop = 150;
let exitBottom = 250;

// Moving obstacles: one array for each property.
// The value at the same index in every array describes the same obstacle.
let obsX = [];
let obsY = [];
let obsW = [90, 40, 60, 30, 70, 50];     // widths (all different)
let obsH = [25, 70, 60, 30, 40, 50];     // heights (all different)
let obsDX = [];                           // horizontal speeds
let obsDY = [];                           // vertical speeds
let obsColor = [];                        // colors

// Obstacles placed with the mouse (grow every time the mouse is pressed)
let clickX = [];
let clickY = [];

// Win state
let hasWon = false;

// p5.js main functions 

function setup() {
  createCanvas(600, 400);
  setupObstacles();
}

function draw() {
  background(235);

  drawExit();
  drawBorders();

  movePlayer();
  moveObstacles();

  drawObstacles();
  drawClickObjects();
  drawPlayer();

  checkWin();
  displayWinMessage();
}

// Setup helpers 

// Fills the obstacle arrays with starting values
function setupObstacles() {
  // Colors are stored in an array too
  obsColor = [
    color(230, 80, 80),    // red
    color(80, 120, 230),   // blue
    color(240, 200, 60),   // yellow
    color(160, 90, 210),   // purple
    color(255, 150, 60),   // orange
    color(70, 190, 190)    // teal
  ];

  // Give each obstacle a random start position and speed
  for (let i = 0; i < obsW.length; i++) {
    obsX[i] = random(60, width - 120);
    obsY[i] = random(30, height - 100);
    obsDX[i] = random(-2, 2);
    obsDY[i] = random(-2, 2);
  }
}

// Player 

// Draws the player at its current position
function drawPlayer() {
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

//  Moving obstacles (arrays + loops) 

// Moves every obstacle randomly and wraps it to the opposite side
function moveObstacles() {
  for (let i = 0; i < obsX.length; i++) {
    // Small random nudge each frame so the motion feels random
    obsDX[i] = obsDX[i] + random(-0.3, 0.3);
    obsDY[i] = obsDY[i] + random(-0.3, 0.3);
    obsDX[i] = constrain(obsDX[i], -3, 3);
    obsDY[i] = constrain(obsDY[i], -3, 3);

    obsX[i] = obsX[i] + obsDX[i];
    obsY[i] = obsY[i] + obsDY[i];

    // Wrap left/right
    if (obsX[i] > width) {
      obsX[i] = 0 - obsW[i];
    } else if (obsX[i] + obsW[i] < 0) {
      obsX[i] = width;
    }

    // Wrap top/bottom
    if (obsY[i] > height) {
      obsY[i] = 0 - obsH[i];
    } else if (obsY[i] + obsH[i] < 0) {
      obsY[i] = height;
    }
  }
}

// Draws every moving obstacle
function drawObstacles() {
  stroke(0);
  for (let i = 0; i < obsX.length; i++) {
    fill(obsColor[i]);
    rect(obsX[i], obsY[i], obsW[i], obsH[i]);
  }
}

// Mouse 

// p5.js event: add a new position to the click arrays each time the mouse is pressed
function mousePressed() {
  if (hasWon === false) {
    clickX.push(mouseX);
    clickY.push(mouseY);
  }
}

// Draws a non-moving obstacle at every saved click position
function drawClickObjects() {
  fill(90);
  stroke(0);
  for (let i = 0; i < clickX.length; i++) {
    rect(clickX[i] - 15, clickY[i] - 15, 30, 30);
  }
}

//  Borders and exit 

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