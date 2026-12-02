
//  RIVER CATCH  -  Creative Coding Final Project
// =====================================================
//  Sail your boat, cast your hook, and catch fish!
//
//  CONTROLS
//    LEFT / RIGHT arrows (or A / D) ... sail the boat
//    SPACE, DOWN arrow, or mouse click . cast the hook / reel it in
//    P - pause
//
//  RULES
//    - Orange fish = 10 pts, blue fish = 25 pts, golden fish = 100 pts
//    - Reach the target score before time runs out to WIN
//    - Jellyfish zap your hook (lose a life and any fish you caught)
//    - Floating logs crash into your boat (lose a life)
//    - Lose all 3 lives and it's game over
// =====================================================

// Settings 
const CANVAS_W = 800;
const CANVAS_H = 500;
const WATER_Y = 170;      // y position of the water surface
const SEABED_Y = 455;     // y position of the sea floor
const TARGET_SCORE = 200; // points needed to win
const ROUND_TIME = 75;    // seconds per round

// Game state 
let gameState = "start";  // "start", "playing", "win", or "lose"
let paused = false;
let score = 0;
let lives = 3;
let timeLeft = ROUND_TIME;
let zapFlash = 0;         // red screen flash after a jellyfish zap

//  Boat
let boatX = 400;
let boatY = WATER_Y - 6;
let boatDir = 1;          // 1 = facing right, -1 = facing left
let boatSpeed = 4.5;
let boatInvuln = 0;       // frames of protection after hitting a log

//  Hook 
let hookState = "idle";   // "idle", "dropping", or "reeling"
let hookX = 0;
let hookY = 0;
let hookDownSpeed = 4;
let hookUpSpeed = 5;
let hookCooldown = 0;     // frames of protection after a jellyfish zap
let caughtFish = null;    // the fish on the hook (or null)

// Arrays of game objects 
let fishList = [];
let jellies = [];
let logs = [];
let bubbles = [];
let clouds = [];
let popups = [];

// Fish types: index 0 = small, 1 = medium, 2 = golden
let typeSize = [26, 40, 34];
let typePoints = [10, 25, 100];
let typeColor = [];       // filled in setup() because color() needs p5 to be ready

// Start / restart button
const BTN = { x: CANVAS_W / 2 - 90, y: 390, w: 180, h: 50 };


//  SETUP AND DRAW


function setup() {
  createCanvas(CANVAS_W, CANVAS_H);
  typeColor = [color(255, 140, 50), color(70, 130, 230), color(255, 215, 0)];
  resetGame();
}

function draw() {
  drawBackground();

  if (gameState === "playing") {
    if (paused === false) {
      updateGame();
    }
    drawGame();
    drawHUD();
    if (paused === true) {
      drawPauseOverlay();
    }
  } else if (gameState === "start") {
    updateWorld();
    drawGame();
    drawStartScreen();
  } else {
    // "win" or "lose": the world keeps moving behind the message
    updateWorld();
    drawGame();
    drawEndScreen();
  }
}


//  GAME FLOW


// Puts everything back to its starting values
function resetGame() {
  score = 0;
  lives = 3;
  timeLeft = ROUND_TIME;
  paused = false;
  zapFlash = 0;

  boatX = CANVAS_W / 2;
  boatDir = 1;
  boatInvuln = 0;

  hookState = "idle";
  hookCooldown = 0;
  caughtFish = null;
  hookX = boatX + 52;
  hookY = boatY - 56 + 38;

  popups = [];
  buildFish();
  buildJellies();
  buildLogs();
  buildBubbles();
  buildClouds();
}

function startGame() {
  resetGame();
  gameState = "playing";
}

// Runs every frame while the game is being played
function updateGame() {
  updateWorld();
  updateBoat();
  updateHook();
  checkHookCollisions();
  checkBoatCollisions();
  updateTimer();
  updatePopups();
  checkGameEnd();
}

// Updates everything that moves on its own (also runs on menu screens)
function updateWorld() {
  updateClouds();
  updateBubbles();
  updateFish();
  updateJellies();
  updateLogs();
}

function updateTimer() {
  timeLeft = timeLeft - deltaTime / 1000;
  if (timeLeft < 0) {
    timeLeft = 0;
  }
}

function checkGameEnd() {
  if (score >= TARGET_SCORE) {
    gameState = "win";
  } else if (lives <= 0 || timeLeft <= 0) {
    gameState = "lose";
  }
}


//  CREATING OBJECTS


// Returns a random y position where fish can swim
function randomFishY() {
  return random(WATER_Y + 60, SEABED_Y - 40);
}

// Returns a new fish object of the given type (0, 1, or 2)
function makeFish(type) {
  let speed = 0;
  if (type === 0) {
    speed = random(1.5, 2.5);
  } else if (type === 1) {
    speed = random(0.8, 1.5);
  } else {
    speed = random(3, 4.2);   // golden fish are fast!
  }

  return {
    x: random(CANVAS_W),
    y: randomFishY(),
    type: type,
    size: typeSize[type],
    points: typePoints[type],
    col: typeColor[type],
    speed: speed,
    dir: random([-1, 1]),
    phase: random(TWO_PI),
    caught: false
  };
}

function buildFish() {
  fishList = [];
  let types = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2];
  for (let i = 0; i < types.length; i++) {
    fishList.push(makeFish(types[i]));
  }
}

function buildJellies() {
  jellies = [];
  for (let i = 0; i < 3; i++) {
    jellies.push({
      baseX: 150 + i * 250,
      baseY: random(WATER_Y + 130, SEABED_Y - 110),
      x: 0,
      y: 0,
      r: 22,
      phase: random(TWO_PI)
    });
  }
}

function buildLogs() {
  logs = [];
  for (let i = 0; i < 2; i++) {
    logs.push({
      x: CANVAS_W + 150 + i * 450,
      y: WATER_Y - 8,
      w: 75,
      h: 14,
      speed: random(1.2, 2.2)
    });
  }
}

function buildBubbles() {
  bubbles = [];
  for (let i = 0; i < 25; i++) {
    bubbles.push({
      x: random(CANVAS_W),
      y: random(WATER_Y, SEABED_Y),
      r: random(2, 6),
      speed: random(0.4, 1.2)
    });
  }
}

function buildClouds() {
  clouds = [];
  for (let i = 0; i < 4; i++) {
    clouds.push({
      x: random(CANVAS_W),
      y: random(20, 100),
      s: random(0.8, 1.5),
      speed: random(0.15, 0.4)
    });
  }
}

// Sends a fish back in from the edge of the screen
function respawnFish(f) {
  f.caught = false;
  f.dir = random([-1, 1]);
  if (f.dir === 1) {
    f.x = -f.size;
  } else {
    f.x = CANVAS_W + f.size;
  }
  f.y = randomFishY();
}


//  UPDATING (MOVEMENT)


function updateBoat() {
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) {
    boatX = boatX - boatSpeed;
    boatDir = -1;
  } else if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) {
    boatX = boatX + boatSpeed;
    boatDir = 1;
  }

  boatX = constrain(boatX, 70, CANVAS_W - 70);

  if (boatInvuln > 0) {
    boatInvuln = boatInvuln - 1;
  }
}

// Where the tip of the fishing rod is right now
function rodTipX() {
  return boatX + boatDir * 52;
}

function rodTipY() {
  return boatY - 56;
}

function updateHook() {
  let restY = rodTipY() + 38;   // where the hook hangs when idle

  if (hookState === "idle") {
    hookX = rodTipX();
    hookY = restY;
  } else if (hookState === "dropping") {
    hookX = lerp(hookX, rodTipX(), 0.04);
    hookY = hookY + hookDownSpeed;
    if (hookY >= SEABED_Y - 12) {
      hookState = "reeling";    // hit the bottom, so reel back up
    }
  } else if (hookState === "reeling") {
    hookX = lerp(hookX, rodTipX(), 0.08);
    hookY = hookY - hookUpSpeed;
    if (hookY <= restY) {
      deliverCatch();
    }
  }

  if (hookCooldown > 0) {
    hookCooldown = hookCooldown - 1;
  }
  if (zapFlash > 0) {
    zapFlash = zapFlash - 1;
  }
}

// Called when the hook gets back to the boat
function deliverCatch() {
  hookState = "idle";
  if (caughtFish !== null) {
    score = score + caughtFish.points;
    addPopup(boatX, boatY - 70, "+" + caughtFish.points, color(255, 255, 255));
    respawnFish(caughtFish);
    caughtFish = null;
  }
}

function updateFish() {
  for (let i = 0; i < fishList.length; i++) {
    let f = fishList[i];

    if (f.caught === true) {
      // A caught fish hangs from the hook
      f.x = hookX;
      f.y = hookY + f.size * 0.45;
    } else {
      f.x = f.x + f.speed * f.dir;
      f.y = f.y + sin(frameCount * 0.05 + f.phase) * 0.3;
      f.y = constrain(f.y, WATER_Y + 40, SEABED_Y - 30);

      // Wrap around to the other side
      if (f.dir === 1 && f.x > CANVAS_W + f.size) {
        f.x = -f.size;
        f.y = randomFishY();
      } else if (f.dir === -1 && f.x < -f.size) {
        f.x = CANVAS_W + f.size;
        f.y = randomFishY();
      }
    }
  }
}

function updateJellies() {
  for (let i = 0; i < jellies.length; i++) {
    let j = jellies[i];
    j.x = j.baseX + cos(frameCount * 0.015 + j.phase) * 60;
    j.y = j.baseY + sin(frameCount * 0.03 + j.phase) * 35;
  }
}

function updateLogs() {
  for (let i = 0; i < logs.length; i++) {
    let l = logs[i];
    l.x = l.x - l.speed;
    if (l.x + l.w < 0) {
      l.x = CANVAS_W + random(50, 300);   // come back from the right
      l.speed = random(1.2, 2.2);
    }
  }
}

function updateBubbles() {
  for (let i = 0; i < bubbles.length; i++) {
    let b = bubbles[i];
    b.y = b.y - b.speed;
    b.x = b.x + sin(frameCount * 0.05 + i) * 0.3;
    if (b.y < WATER_Y) {
      b.y = SEABED_Y;
      b.x = random(CANVAS_W);
    }
  }
}

function updateClouds() {
  for (let i = 0; i < clouds.length; i++) {
    let c = clouds[i];
    c.x = c.x + c.speed;
    if (c.x > CANVAS_W + 80) {
      c.x = -80;
    }
  }
}

function updatePopups() {
  for (let i = popups.length - 1; i >= 0; i--) {
    popups[i].y = popups[i].y - 0.8;
    popups[i].life = popups[i].life - 1;
    if (popups[i].life <= 0) {
      popups.splice(i, 1);
    }
  }
}

function addPopup(x, y, msg, col) {
  popups.push({ x: x, y: y, msg: msg, col: col, life: 60 });
}


//  COLLISIONS


// True if two circles overlap
function circleHit(x1, y1, r1, x2, y2, r2) {
  return dist(x1, y1, x2, y2) < r1 + r2;
}

// True if two rectangles overlap
function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// True if a point is inside a rectangle (used for the button)
function pointInRect(px, py, rx, ry, rw, rh) {
  return px > rx && px < rx + rw && py > ry && py < ry + rh;
}

function checkHookCollisions() {
  // The hook is only dangerous / useful when it is in the water
  if (hookState === "idle" || hookY < WATER_Y) {
    return;
  }

  // Hook vs fish: catch the first one we touch (if the hook is empty)
  if (caughtFish === null) {
    for (let i = 0; i < fishList.length; i++) {
      let f = fishList[i];
      if (f.caught === false && circleHit(hookX, hookY, 8, f.x, f.y, f.size * 0.4)) {
        f.caught = true;
        caughtFish = f;
        hookState = "reeling";
        addPopup(f.x, f.y, "Got one!", color(255, 255, 150));
        break;
      }
    }
  }

  // Hook vs jellyfish: zap!
  if (hookCooldown <= 0) {
    for (let i = 0; i < jellies.length; i++) {
      let j = jellies[i];
      if (circleHit(hookX, hookY, 8, j.x, j.y, j.r)) {
        lives = lives - 1;
        hookCooldown = 90;
        zapFlash = 20;
        hookState = "reeling";
        addPopup(j.x, j.y - 30, "Zap! -1 life", color(255, 120, 150));

        // The zap makes you drop your fish
        if (caughtFish !== null) {
          caughtFish.caught = false;
          caughtFish = null;
        }
        break;
      }
    }
  }
}

function checkBoatCollisions() {
  if (boatInvuln > 0) {
    return;
  }

  for (let i = 0; i < logs.length; i++) {
    let l = logs[i];
    if (rectsOverlap(boatX - 55, boatY - 14, 110, 26, l.x, l.y, l.w, l.h)) {
      lives = lives - 1;
      boatInvuln = 100;
      addPopup(boatX, boatY - 70, "Crash! -1 life", color(255, 120, 120));

      // Knock the boat away from the log
      if (l.x + l.w / 2 > boatX) {
        boatX = boatX - 45;
      } else {
        boatX = boatX + 45;
      }
      boatX = constrain(boatX, 70, CANVAS_W - 70);
      break;
    }
  }
}


//  INPUT EVENTS


// Casts the hook if it's idle, or starts reeling if it's dropping
function dropOrReel() {
  if (hookState === "idle") {
    hookState = "dropping";
  } else if (hookState === "dropping") {
    hookState = "reeling";
  }
}

function keyPressed() {
  if (gameState === "playing") {
    if (key === " " || keyCode === DOWN_ARROW) {
      if (paused === false) {
        dropOrReel();
      }
    } else if (key === "p" || key === "P") {
      paused = !paused;
    }
  } else if (keyCode === ENTER) {
    startGame();
  }

  // Stops the page from scrolling when pressing space or arrows
  if (key === " " || keyCode === DOWN_ARROW) {
    return false;
  }
}

function mousePressed() {
  if (gameState === "playing") {
    if (paused === false) {
      dropOrReel();
    }
  } else if (pointInRect(mouseX, mouseY, BTN.x, BTN.y, BTN.w, BTN.h)) {
    startGame();
  }
}


//  DRAWING: SCENE


function drawBackground() {
  drawSky();
  drawSun();
  drawClouds();
}

function drawSky() {
  noFill();
  for (let y = 0; y < WATER_Y; y++) {
    stroke(lerpColor(color(110, 190, 250), color(215, 240, 255), y / WATER_Y));
    line(0, y, CANVAS_W, y);
  }
}

function drawSun() {
  noStroke();
  fill(255, 240, 150, 80);
  ellipse(690, 70, 120, 120);
  fill(255, 235, 100);
  ellipse(690, 70, 70, 70);
}

function drawClouds() {
  noStroke();
  fill(255, 255, 255, 230);
  for (let i = 0; i < clouds.length; i++) {
    let c = clouds[i];
    ellipse(c.x, c.y, 70 * c.s, 30 * c.s);
    ellipse(c.x + 22 * c.s, c.y - 10 * c.s, 45 * c.s, 30 * c.s);
    ellipse(c.x - 22 * c.s, c.y - 6 * c.s, 40 * c.s, 26 * c.s);
  }
}

// Draws everything in the game world, back to front
function drawGame() {
  drawWater();
  drawSeabed();
  drawBubbles();
  drawJellies();
  drawFish();
  drawLogs();
  drawBoat();
  drawLineAndHook();
  drawWaterSurface();
  drawPopups();

  if (zapFlash > 0) {
    noStroke();
    fill(255, 0, 0, zapFlash * 6);
    rect(0, 0, CANVAS_W, CANVAS_H);
  }
}

function drawWater() {
  noStroke();
  for (let y = WATER_Y; y < CANVAS_H; y += 3) {
    let amt = (y - WATER_Y) / (CANVAS_H - WATER_Y);
    fill(lerpColor(color(60, 150, 215), color(8, 45, 95), amt));
    rect(0, y, CANVAS_W, 3);
  }
}

function drawSeabed() {
  noStroke();
  fill(205, 180, 120);
  rect(0, SEABED_Y, CANVAS_W, CANVAS_H - SEABED_Y);

  // Rocks
  fill(110, 110, 120);
  ellipse(90, SEABED_Y + 8, 70, 40);
  ellipse(330, SEABED_Y + 12, 50, 28);
  ellipse(620, SEABED_Y + 6, 90, 46);

  // Swaying seaweed
  stroke(40, 150, 80);
  strokeWeight(4);
  for (let i = 0; i < 12; i++) {
    let sx = 40 + i * 65;
    let sway = sin(frameCount * 0.04 + i) * 8;
    line(sx, SEABED_Y + 5, sx + sway, SEABED_Y - 35);
    line(sx + 8, SEABED_Y + 5, sx + 8 + sway, SEABED_Y - 25);
  }
  strokeWeight(1);
}

function drawBubbles() {
  noFill();
  stroke(255, 255, 255, 120);
  for (let i = 0; i < bubbles.length; i++) {
    ellipse(bubbles[i].x, bubbles[i].y, bubbles[i].r * 2, bubbles[i].r * 2);
  }
}

function drawFish() {
  for (let i = 0; i < fishList.length; i++) {
    let f = fishList[i];

    push();
    translate(f.x, f.y);
    if (f.caught === true) {
      rotate(-HALF_PI);          // hangs head-up from the hook
    } else {
      scale(f.dir, 1);           // face the direction of travel
    }

    if (f.type === 2) {
      stroke(255, 245, 160);     // golden fish glow
      strokeWeight(2);
    } else {
      noStroke();
    }

    fill(f.col);
    ellipse(0, 0, f.size, f.size * 0.55);                       // body
    triangle(-f.size * 0.4, 0, -f.size * 0.75, -f.size * 0.25,
             -f.size * 0.75, f.size * 0.25);                    // tail

    noStroke();
    fill(255);
    ellipse(f.size * 0.25, -f.size * 0.05, 7, 7);               // eye
    fill(0);
    ellipse(f.size * 0.27, -f.size * 0.05, 3, 3);
    pop();
  }
  strokeWeight(1);
}

function drawJellies() {
  for (let i = 0; i < jellies.length; i++) {
    let j = jellies[i];

    // Tentacles
    stroke(255, 150, 200, 170);
    strokeWeight(2);
    noFill();
    for (let t = -2; t <= 2; t++) {
      let wiggle = sin(frameCount * 0.1 + t + j.phase) * 5;
      line(j.x + t * 7, j.y, j.x + t * 7 + wiggle, j.y + 32);
    }
    strokeWeight(1);

    // Bell
    noStroke();
    fill(255, 130, 190, 200);
    arc(j.x, j.y, j.r * 2, j.r * 2, PI, TWO_PI);
    fill(255, 200, 225, 200);
    ellipse(j.x - 6, j.y - 8, 7, 5);
  }
}

function drawLogs() {
  for (let i = 0; i < logs.length; i++) {
    let l = logs[i];
    stroke(60, 35, 15);
    strokeWeight(2);
    fill(125, 80, 40);
    rect(l.x, l.y, l.w, l.h, 7);
    noStroke();
    fill(95, 60, 30);
    ellipse(l.x + 8, l.y + l.h / 2, 8, l.h - 4);   // log ends
    ellipse(l.x + l.w - 8, l.y + l.h / 2, 8, l.h - 4);
  }
  strokeWeight(1);
}

function drawBoat() {
  // Blink while protected after a crash
  if (boatInvuln > 0 && floor(boatInvuln / 6) % 2 === 0) {
    return;
  }

  push();
  translate(boatX, boatY);
  scale(boatDir, 1);

  stroke(70, 40, 20);
  strokeWeight(2);

  // Hull
  fill(150, 85, 45);
  quad(-55, -14, 55, -14, 38, 12, -38, 12);
  noStroke();
  fill(240);
  rect(-50, -10, 100, 4);

  // Cabin and roof
  stroke(70, 40, 20);
  fill(235, 210, 150);
  rect(-30, -38, 36, 24, 3);
  fill(120, 180, 230);
  rect(-24, -33, 12, 10);
  fill(200, 60, 60);
  triangle(-34, -38, 10, -38, -12, -52);

  // Fisherman
  fill(255, 210, 170);
  ellipse(30, -30, 14, 14);
  fill(60, 100, 160);
  rect(24, -24, 12, 12, 3);

  // Fishing rod
  stroke(60, 40, 20);
  strokeWeight(3);
  line(34, -24, 52, -56);

  pop();
  strokeWeight(1);
}

function drawLineAndHook() {
  // Line from the rod tip to the hook
  stroke(240);
  strokeWeight(1);
  line(rodTipX(), rodTipY(), hookX, hookY - 6);

  // The hook itself
  noFill();
  stroke(220);
  strokeWeight(2);
  line(hookX, hookY - 6, hookX, hookY + 3);
  arc(hookX - 4, hookY + 3, 8, 10, 0, PI);
  strokeWeight(1);
}

// A see-through wave drawn in front so the boat sits in the water
function drawWaterSurface() {
  noStroke();
  fill(120, 190, 240, 140);
  beginShape();
  vertex(0, WATER_Y + 12);
  for (let x = 0; x <= CANVAS_W; x += 10) {
    vertex(x, WATER_Y + sin(x * 0.04 + frameCount * 0.05) * 3);
  }
  vertex(CANVAS_W, WATER_Y + 12);
  endShape(CLOSE);
}

function drawPopups() {
  textAlign(CENTER, CENTER);
  textSize(18);
  noStroke();
  for (let i = 0; i < popups.length; i++) {
    let p = popups[i];
    fill(red(p.col), green(p.col), blue(p.col), map(p.life, 0, 60, 0, 255));
    text(p.msg, p.x, p.y);
  }
}


//  DRAWING: HUD AND SCREENS


function drawHUD() {
  noStroke();
  fill(0, 0, 0, 90);
  rect(0, 0, CANVAS_W, 36);

  fill(255);
  textSize(18);
  textAlign(LEFT, CENTER);
  text("Score: " + score + " / " + TARGET_SCORE, 14, 18);

  textAlign(CENTER, CENTER);
  text("Time: " + ceil(timeLeft), CANVAS_W / 2, 18);

  // Lives as hearts
  for (let i = 0; i < lives; i++) {
    drawHeart(CANVAS_W - 30 - i * 32, 16, 22);
  }

  // Controls reminder
  textSize(12);
  fill(255, 255, 255, 190);
  textAlign(CENTER, CENTER);
  text("Arrows / A D: sail    SPACE or click: cast and reel    P: pause", CANVAS_W / 2, CANVAS_H - 12);
}

function drawHeart(x, y, s) {
  noStroke();
  fill(230, 50, 70);
  ellipse(x - s / 4, y, s / 2 + 3, s / 2 + 3);
  ellipse(x + s / 4, y, s / 2 + 3, s / 2 + 3);
  triangle(x - s / 2 + 1, y + 2, x + s / 2 - 1, y + 2, x, y + s * 0.7);
}

function drawButton(label) {
  let hover = pointInRect(mouseX, mouseY, BTN.x, BTN.y, BTN.w, BTN.h);

  noStroke();
  if (hover === true) {
    fill(255, 205, 70);
  } else {
    fill(240, 170, 40);
  }
  rect(BTN.x, BTN.y, BTN.w, BTN.h, 12);

  fill(40);
  textAlign(CENTER, CENTER);
  textSize(24);
  text(label, BTN.x + BTN.w / 2, BTN.y + BTN.h / 2);
}

function drawStartScreen() {
  noStroke();
  fill(0, 0, 0, 140);
  rect(0, 0, CANVAS_W, CANVAS_H);

  fill(255, 220, 90);
  textAlign(CENTER, CENTER);
  textSize(60);
  text("RIVER CATCH", CANVAS_W / 2, 110);

  fill(255);
  textSize(18);
  text("Sail, cast your hook, and catch as many fish as you can!", CANVAS_W / 2, 170);

  textSize(16);
  text("Arrows or A / D: sail the boat", CANVAS_W / 2, 220);
  text("SPACE or mouse click: cast the hook and reel it in", CANVAS_W / 2, 248);
  text("Orange fish = 10    Blue fish = 25    Golden fish = 100", CANVAS_W / 2, 276);
  text("Avoid the jellyfish and the floating logs!", CANVAS_W / 2, 304);
  text("Score " + TARGET_SCORE + " points in " + ROUND_TIME + " seconds to win", CANVAS_W / 2, 332);

  drawButton("START");
}

function drawEndScreen() {
  noStroke();
  fill(0, 0, 0, 160);
  rect(0, 0, CANVAS_W, CANVAS_H);

  textAlign(CENTER, CENTER);
  if (gameState === "win") {
    fill(120, 255, 150);
    textSize(64);
    text("You Win!", CANVAS_W / 2, 140);
  } else {
    fill(255, 110, 110);
    textSize(64);
    text("Game Over", CANVAS_W / 2, 140);
  }

  fill(255);
  textSize(24);
  text("Final score: " + score, CANVAS_W / 2, 215);

  textSize(16);
  if (gameState === "win") {
    text("Great fishing, captain!", CANVAS_W / 2, 255);
  } else if (lives <= 0) {
    text("You ran out of lives.", CANVAS_W / 2, 255);
  } else {
    text("Time ran out before you reached " + TARGET_SCORE + " points.", CANVAS_W / 2, 255);
  }

  drawButton("PLAY AGAIN");
}

function drawPauseOverlay() {
  noStroke();
  fill(0, 0, 0, 120);
  rect(0, 0, CANVAS_W, CANVAS_H);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(48);
  text("PAUSED", CANVAS_W / 2, CANVAS_H / 2 - 10);
  textSize(16);
  text("Press P to resume", CANVAS_W / 2, CANVAS_H / 2 + 30);
}