const gameContainer = document.getElementById('gameContainer');
const player = document.getElementById('player');
const scoreElement = document.getElementById('score');
const timeElement = document.getElementById('time');
const gameOverDiv = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const finalTimeElement = document.getElementById('finalTime');
const restartBtn = document.getElementById('restartBtn');

let gameRunning = false;
let playerX = gameContainer.offsetWidth / 2;
let bombs = [];
let score = 0;
let gameTime = 0;
let bombSpawnRate = 2000; // ミリ秒
let bombSpeed = 2;
let lastBombSpawn = 0;
let animationId;

const playerWidth = 40;
const playerHeight = 40;
const bombRadius = 15;

// キーボード入力
const keys = {};
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// マウス移動
gameContainer.addEventListener('mousemove', (e) => {
    if (gameRunning) {
        const rect = gameContainer.getBoundingClientRect();
        playerX = e.clientX - rect.left;
        playerX = Math.max(playerWidth/2, Math.min(gameContainer.offsetWidth - playerWidth/2, playerX));
    }
});

// プレイヤーの位置更新
function updatePlayer() {
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        playerX -= 5;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        playerX += 5;
    }
    playerX = Math.max(playerWidth/2, Math.min(gameContainer.offsetWidth - playerWidth/2, playerX));
    player.style.left = (playerX - playerWidth/2) + 'px';
}

// 爆弾の生成
function spawnBomb() {
    const bomb = document.createElement('div');
    bomb.className = 'bomb';
    const x = Math.random() * (gameContainer.offsetWidth - 30);
    bomb.style.left = x + 'px';
    bomb.style.top = '-30px';
    gameContainer.appendChild(bomb);
    
    bombs.push({
        element: bomb,
        x: x + 15,
        y: -15,
        speed: bombSpeed
    });
}

// 爆弾の更新
function updateBombs() {
    const currentTime = Date.now();
    if (currentTime - lastBombSpawn > bombSpawnRate) {
        spawnBomb();
        lastBombSpawn = currentTime;
    }

    bombs.forEach((bomb, index) => {
        bomb.y += bomb.speed;
        bomb.element.style.top = bomb.y + 'px';

        // 画面外に出たら削除
        if (bomb.y > gameContainer.offsetHeight) {
            bomb.element.remove();
            bombs.splice(index, 1);
            score += 10;
            scoreElement.textContent = score;
        }
    });
}

// 当たり判定（円形）
function checkCollision() {
    const playerCenterX = playerX;
    const playerCenterY = gameContainer.offsetHeight - 20 - playerHeight/2;

    for (let bomb of bombs) {
        const bombCenterX = bomb.x;
        const bombCenterY = bomb.y + bombRadius;
        const distance = Math.sqrt(
            Math.pow(playerCenterX - bombCenterX, 2) + 
            Math.pow(playerCenterY - bombCenterY, 2)
        );

        if (distance < (playerWidth/2 + bombRadius)) {
            return true;
        }
    }
    return false;
}

// 難易度上昇
function increaseDifficulty() {
    gameTime += 0.016; // 約60FPS想定
    timeElement.textContent = gameTime.toFixed(1);
    
    // 時間経過で難易度上昇
    bombSpawnRate = Math.max(500, 2000 - gameTime * 50);
    bombSpeed = 2 + gameTime * 0.1;
    
    // 既存の爆弾の速度も更新
    bombs.forEach(bomb => {
        bomb.speed = bombSpeed;
    });
}

// ゲームループ
function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    updateBombs();
    increaseDifficulty();

    if (checkCollision()) {
        gameOver();
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

// ゲーム開始
function startGame() {
    gameRunning = true;
    playerX = gameContainer.offsetWidth / 2;
    bombs = [];
    score = 0;
    gameTime = 0;
    bombSpawnRate = 2000;
    bombSpeed = 2;
    lastBombSpawn = Date.now();
    
    // 既存の爆弾を削除
    document.querySelectorAll('.bomb').forEach(bomb => bomb.remove());
    
    scoreElement.textContent = score;
    timeElement.textContent = '0.0';
    gameOverDiv.style.display = 'none';
    
    gameLoop();
}

// ゲームオーバー
function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    finalScoreElement.textContent = score;
    finalTimeElement.textContent = gameTime.toFixed(1);
    gameOverDiv.style.display = 'block';
}

// リスタートボタン
restartBtn.addEventListener('click', startGame);

// 初期化
startGame();
