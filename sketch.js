let FOG = ["F", "O", "G"];
let WINDOW = ["W", "I", "N", "D", "O", "W"];
let cols = 0;
let rows = 0;
let cellSize = 30;
let grid = [];
let phaseGrid = [];
let typeGrid = [];
let windowCharGrid = [];
let holdGrid = [];
let holdMin = 20;
let holdMaxExtra = 40;
let alphaMin = 25;
let alphaMax = 120;
let breathSpeed = 0.9;
let brushRadiusPx = 90;
let wipeStrength = 0.38;
let drawWindowTile = true;
let windowTileR = 180;
let windowTileG = 235;
let windowTileB = 255;
let windowTextR = 35;
let windowTextG = 120;
let windowTextB = 200;
let refogRate = 0.004;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  noStroke();
  rebuildGrid();
}

function rebuildGrid() {
  cellSize = constrain(floor(min(width, height) / 20), 20, 40);
  textSize(cellSize * 0.6);

  cols = floor(width / cellSize);
  rows = floor(height / cellSize);
  grid = new Array(rows);
  phaseGrid = new Array(rows);
  typeGrid = new Array(rows);
  windowCharGrid = new Array(rows);
  holdGrid = new Array(rows);

  for (let y = 0; y < rows; y++) {
    grid[y] = new Array(cols);
    phaseGrid[y] = new Array(cols);
    typeGrid[y] = new Array(cols);
    windowCharGrid[y] = new Array(cols);
    holdGrid[y] = new Array(cols);

  for (let x = 0; x < cols; x++) {
      grid[y][x] = random(FOG);
      phaseGrid[y][x] = random(TWO_PI);
      typeGrid[y][x] = "fog";
      windowCharGrid[y][x] = "";
      holdGrid[y][x] = 0;
    }
  }
}

function draw() {
  background(245);
  applyWipeIfPressed();
  updateHoldOnly();
  updateRefog();
  let t = millis() / 1000;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (typeGrid[y][x] === "fog") {
        let ph = phaseGrid[y][x];
        let wave01 = (sin(t * breathSpeed + ph) + 1) / 2;
        let a = lerp(alphaMin, alphaMax, wave01);

        fill(30, 110, 160, a);
        text(grid[y][x], x * cellSize + cellSize / 2, y * cellSize + cellSize / 2);
      } else {
        if (drawWindowTile) {
          fill(windowTileR, windowTileG, windowTileB, 255);
          rect(x * cellSize, y * cellSize, cellSize, cellSize);

          fill(windowTextR, windowTextG, windowTextB, 255);
          text(
            windowCharGrid[y][x],
            x * cellSize + cellSize / 2,
            y * cellSize + cellSize / 2
          );
        } else {
          fill(120, 205, 255, 255);
          text(
            windowCharGrid[y][x],
            x * cellSize + cellSize / 2,
            y * cellSize + cellSize / 2
          );
        }
      }
    }
  }
}

function applyWipeIfPressed() {
  if (!mouseIsPressed) return;

  let px = mouseX;
  let py = mouseY;
  let cx = floor(px / cellSize);
  let cy = floor(py / cellSize);
  let rCells = ceil(brushRadiusPx / cellSize);

  for (let gy = cy - rCells; gy <= cy + rCells; gy++) {
    if (gy < 0 || gy >= rows) continue;

    for (let gx = cx - rCells; gx <= cx + rCells; gx++) {
      if (gx < 0 || gx >= cols) continue;

      let centerX = gx * cellSize + cellSize / 2;
      let centerY = gy * cellSize + cellSize / 2;
      let d = dist(px, py, centerX, centerY);

      if (d < brushRadiusPx) {
        let strength01 = 1 - d / brushRadiusPx;
        let p = wipeStrength * strength01;
        if (random() < p) setWindow(gx, gy);
      }
    }
  }
}

function setWindow(x, y) {
  typeGrid[y][x] = "window";
  windowCharGrid[y][x] = random(WINDOW);
  holdGrid[y][x] = holdMin + floor(random(0, holdMaxExtra));
}

function setFog(x, y) {
  typeGrid[y][x] = "fog";
  windowCharGrid[y][x] = "";
  holdGrid[y][x] = 0;

  grid[y][x] = random(FOG);
}

function updateHoldOnly() {
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (typeGrid[y][x] === "window" && holdGrid[y][x] > 0) {
        holdGrid[y][x]--;
      }
    }
  }
}

function updateRefog() {
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (typeGrid[y][x] === "window" && holdGrid[y][x] <= 0) {
        if (random() < refogRate) {
          setFog(x, y);
        }
      }
    }
  }
}


function keyPressed() {
  if (key === "f" || key === "F") toggleFullscreenAndRebuild();
}

function toggleFullscreenAndRebuild() {
  fullscreen(!fullscreen());
  setTimeout(() => {
    resizeCanvas(windowWidth, windowHeight);
    rebuildGrid();
  }, 50);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  rebuildGrid();
}
