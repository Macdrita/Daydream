const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const healthFill = document.getElementById('health-fill');
const messageDiv = document.getElementById('message');
const levelDisplay = document.getElementById('level-display');

const TILE_SIZE = 60;
let health = 100;
let level = 1;
let maze, player;
let levelTransition = false; // 🔧 prevents skipping

// Load images
const playerSprite = new Image();
playerSprite.src = 'https://p1.hiclipart.com/preview/214/907/634/paint-pixel-art-artist-art-museum-sprite-portrait-paint-by-number-character-png-clipart.jpg';

const doorImg = new Image();
doorImg.src = 'https://images.emojiterra.com/google/noto-emoji/unicode-15/color/512px/2620.png';

const exitImg = new Image();
exitImg.src = 'https://www.pngall.com/wp-content/uploads/12/Architecture-Gate-PNG-Images.png';

// Generate maze (harder with level + random exit)
function generateMaze() {
  const baseMaze = [
    [1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,'H',1,0,0,'H',0,0,0,1],
    [1,0,1,0,1,0,1,0,1,1,0,1],
    [1,0,1,0,0,0,1,'H',1,0,0,1],
    [1,0,'H',1,1,0,1,0,0,1,'H',1],
    [1,0,0,0,1,0,1,1,'H',0,0,1],
    [1,'H',1,0,1,0,0,1,0,1,0,1],
    [1,0,1,0,1,1,0,1,'H',1,0,1],
    [1,0,0,'H',0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1]
  ];

  // Add extra doors as difficulty increases
  for (let i = 0; i < level; i++) {
    let rx = Math.floor(Math.random() * 10) + 1;
    let ry = Math.floor(Math.random() * 8) + 1;
    if (baseMaze[ry][rx] === 0) {
      baseMaze[ry][rx] = 'H';
    }
  }

  // Place exit at random empty position
  let exitPlaced = false;
  while (!exitPlaced) {
    let ex = Math.floor(Math.random() * 10) + 1;
    let ey = Math.floor(Math.random() * 8) + 1;
    if (baseMaze[ey][ex] === 0) {
      baseMaze[ey][ex] = 'E';
      exitPlaced = true;
    }
  }

  return baseMaze;
}

// Initialize game state
function initLevel() {
  levelTransition = false; // reset lock
  maze = generateMaze();
  player = { x: 1, y: 1 };
  health = 100;
  updateHealth();
  levelDisplay.textContent = "Level: " + level;
  drawMaze();
}

// Draw maze
function drawMaze() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < maze.length; y++) {
    for (let x = 0; x < maze[y].length; x++) {
      const cell = maze[y][x];
      if (cell === 1) {
        ctx.fillStyle = '#333';
        ctx.fillRect(x*TILE_SIZE, y*TILE_SIZE, TILE_SIZE, TILE_SIZE);
      } else if (cell === 'H') {
        ctx.drawImage(doorImg, x*TILE_SIZE, y*TILE_SIZE, TILE_SIZE, TILE_SIZE);
      } else if (cell === 'E') {
        ctx.drawImage(exitImg, x*TILE_SIZE, y*TILE_SIZE, TILE_SIZE, TILE_SIZE);
      } else {
        ctx.fillStyle = '#111';
        ctx.fillRect(x*TILE_SIZE, y*TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }
  ctx.drawImage(playerSprite, player.x*TILE_SIZE, player.y*TILE_SIZE, TILE_SIZE, TILE_SIZE);
}

// Update health bar
function updateHealth() {
  healthFill.style.width = health + '%';
}

// Show temporary message
function showMessage(text) {
  messageDiv.textContent = text;
  setTimeout(() => { messageDiv.textContent = ''; }, 1500);
}

// Move player
function movePlayer(dx, dy) {
  if (levelTransition) return; // stop moves during transition

  const newX = player.x + dx;
  const newY = player.y + dy;
  const cell = maze[newY][newX];

  if (cell === 1) return; // wall

  if (cell === 'H') {
    if (health > 10) {
      health -= 10;
      maze[newY][newX] = 0; // door becomes path
      showMessage('-10 Health!');
      updateHealth();
    } else {
      showMessage('Game Over!');
      return;
    }
  } else if (cell === 'E') {
    showMessage('Level Complete!');
    level++;
    levelTransition = true; // 🔧 prevent multiple triggers
    setTimeout(initLevel, 1200);
    return;
  }

  player.x = newX;
  player.y = newY;
  drawMaze();
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp') movePlayer(0, -1);
  if (e.key === 'ArrowDown') movePlayer(0, 1);
  if (e.key === 'ArrowLeft') movePlayer(-1, 0);
  if (e.key === 'ArrowRight') movePlayer(1, 0);
});

// Start first level
playerSprite.onload = initLevel;
