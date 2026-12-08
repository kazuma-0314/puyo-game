
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// 効果音の設定
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// 単音を鳴らす関数
function playTone(frequency, duration, type = "sine", volume = 0.12, delay = 0) {
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    const startTime = audioCtx.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        startTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
}

// 左右移動
function seMove() {
    playTone(450, 0.06, "sine", 0.07);
}

// 回転
function seRotate() {
    playTone(750, 0.08, "sine", 0.09);
}

// ぷよ設置
function seFix() {
    playTone(220, 0.12, "triangle", 0.13);
}

// ぷよ消去
function seClear() {
    playTone(600, 0.12, "sine", 0.12);
    playTone(850, 0.15, "sine", 0.10, 0.08);
    playTone(1100, 0.18, "sine", 0.08, 0.16);
}

// ゲームオーバー
function seGameOver() {
    playTone(400, 0.2, "triangle", 0.12);
    playTone(300, 0.25, "triangle", 0.12, 0.2);
    playTone(180, 0.4, "triangle", 0.12, 0.45);
}

canvas.width = 450;
canvas.height = 500;

// 盤面の設定
const COLS = 6;
const ROWS = 12;
const HIDDEN_ROWS = 3;
const TOTAL_ROWS = ROWS +HIDDEN_ROWS;
const CELL_SIZE = 30;

const BOARD_X = 60;
const BOARD_Y = 50;

// ぷよの情報
const colors = ["red","blue","green","yellow"]

function getRandomColor() {
    return colors[
        Math.floor(Math.random() * colors.length)
    ];
}

function createRandomPair() {
    return [getRandomColor(), getRandomColor()];
}
const nextPuyos = [
    createRandomPair(),
    createRandomPair()
];

// 盤面の初期化
const board = [];

for (let y = 0; y < TOTAL_ROWS; y++) {
    board[y] = [];

    for (let x = 0; x < COLS; x++) {
        board[y][x] = null;
    }
}

const puyoPair = {
    x: 2,
    y: 2,
    direction:0,
    colors: createRandomPair()
};

//ゲーム設定
let gameStarted = false;
let gameOver = false;
let isPaused = false;
let score = 0;

//スコア表示
const scoreDisplay = document.getElementById("score");

function updateScore() {
    scoreDisplay.textContent = "スコア：" + score;
}

//ゲームオーバーの判定
const gameOverScreen = document.getElementById("gameOverScreen");
const titleButton = document.getElementById("titleButton");

function checkGameOver() {

    const sub = getSubPosition();

    if (
        board[puyoPair.y][puyoPair.x] !== null ||
        board[sub.y][sub.x] !== null
    ) {
        gameOver = true;

        seGameOver();

        gameScreen.style.display = "none";
        gameOverScreen.style.display = "block";
    }
}

//タイトル,ゲームオーバー表示
const titleScreen = document.getElementById("titleScreen");
const gameScreen = document.getElementById("gameScreen");
const startButton = document.getElementById("startButton");

//タイトルに戻る処理
titleButton.addEventListener("click", () => {
    gameOverScreen.style.display = "none";
    titleScreen.style.display = "block";
});

//ポーズ処理
const pauseButton = document.getElementById("pauseButton");

pauseButton.addEventListener("click", () => {
    if (gameOver) return;

    isPaused = !isPaused;

    if (isPaused) {
        pauseButton.textContent = "再開";
    } else {
        pauseButton.textContent = "ポーズ";
    }
});

// ゲームの初期化
function initializeGame() {

    // 盤面を空にする
    for (let y = 0; y < TOTAL_ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            board[y][x] = null;
        }
    }

    // 操作中のぷよを初期化
    puyoPair.x = 2;
    puyoPair.y = 2;
    puyoPair.direction = 0;
    puyoPair.colors = createRandomPair();

    // NEXTを作り直す
    nextPuyos.splice(
        0,
        nextPuyos.length,
        createRandomPair(),
        createRandomPair()
    );

    // ゲーム状態を初期化
    gameStarted = true;
    gameOver = false;
    isPaused = false;
    score = 0;
    updateScore();

    pauseButton.textContent = "ポーズ";

    draw();
}
//リセット処理
const resetButton = document.getElementById("resetButton");
resetButton.addEventListener("click", () => {
    if (!gameStarted) return;

    initializeGame();
});

//スタート処理
startButton.addEventListener("click", () => {
    if(audioCtx.state === "suspended"){
        audioCtx.resume();
    }
    
    initializeGame();

    titleScreen.style.display = "none";
    gameOverScreen.style.display = "none";
    gameScreen.style.display = "block";
});

// 盤面を描画する関数
function drawBoard() {
    const boardWidth = COLS * CELL_SIZE;
    const boardHeight = ROWS * CELL_SIZE;
    const boardTop = BOARD_Y;
    const boardBottom = BOARD_Y + boardHeight;

    // 盤面の背景
    ctx.fillStyle = "#e9f8ff";
    drawRoundedRect(
        BOARD_X - 5,
        boardTop - 5,
        boardWidth + 10,
        boardHeight + 10,
        10
    );

    // 盤面の枠
    ctx.strokeStyle = "#8bcde2";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        BOARD_X,
        boardTop,
        boardWidth,
        boardHeight
    );

    // マス目
    ctx.strokeStyle = "#c5e5ef";
    ctx.lineWidth = 1;

    for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(BOARD_X, boardTop + y * CELL_SIZE);
        ctx.lineTo(BOARD_X + boardWidth, boardTop + y * CELL_SIZE);
        ctx.stroke();
    }

    for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(BOARD_X + x * CELL_SIZE, boardTop);
        ctx.lineTo(BOARD_X + x * CELL_SIZE, boardBottom);
        ctx.stroke();
    }
}
// ぷよを描画する関数
function getSubPosition() {

    let subX = puyoPair.x;
    let subY = puyoPair.y;

    if (puyoPair.direction === 0) {
        subY++;
    }
    else if (puyoPair.direction === 1) {
        subX++;
    }
    else if (puyoPair.direction === 2) {
        subY--;
    }
    else if (puyoPair.direction === 3) {
        subX--;
    }

    return { x: subX, y: subY };
}


// 角丸の四角形を描く関数
function drawRoundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
}

// ぷよを描く関数
function drawPuyoAt(x, y, color) {
    const centerX = x + CELL_SIZE / 2;
    const centerY = y + CELL_SIZE / 2;
    const radius = CELL_SIZE / 2 - 2;

    // グラデーション
    const gradient = ctx.createRadialGradient(
        centerX - 5,
        centerY - 6,
        2,
        centerX,
        centerY,
        radius
    );

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.25, color);
    gradient.addColorStop(1, color);

    // ぷよ本体
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // 外枠
    ctx.strokeStyle = "rgba(0, 0, 0, 0.15)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // 光沢
    ctx.beginPath();
    ctx.ellipse(
        centerX - 4,
        centerY - 6,
        4,
        2.5,
        -0.5,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.fill();
}

//ぷよ表示の関数
function drawPuyo() {
    const sub = getSubPosition();

    // 1個目
    if (puyoPair.y >= HIDDEN_ROWS) {
        drawPuyoAt(
            BOARD_X + puyoPair.x * CELL_SIZE,
            BOARD_Y + (puyoPair.y - HIDDEN_ROWS) * CELL_SIZE,
            puyoPair.colors[0]
        );
    }

    // 2個目
    if (sub.y >= HIDDEN_ROWS) {
        drawPuyoAt(
            BOARD_X + sub.x * CELL_SIZE,
            BOARD_Y + (sub.y - HIDDEN_ROWS) * CELL_SIZE,
            puyoPair.colors[1]
        );
    }
}

function drawNext() {
    // NEXTのカード
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(285, 75, 145, 260, 12);

    ctx.strokeStyle = "#b6e3ef";
    ctx.lineWidth = 2;
    ctx.stroke();

    // タイトル
    ctx.fillStyle = "#3284a8";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("NEXT", 325, 108);

    // NEXTぷよ
    for (let i = 0; i < nextPuyos.length; i++) {
        const x = 320;
        const y = 125 + i * 100;

        drawPuyoAt(x, y, nextPuyos[i][0]);
        drawPuyoAt(x, y + CELL_SIZE, nextPuyos[i][1]);
    }
}

function drawFixedPuyos() {
    for (let y = HIDDEN_ROWS; y < TOTAL_ROWS; y++) {
        for (let x = 0; x < COLS; x++) {

            if (board[y][x] !== null) {
                drawPuyoAt(
                    BOARD_X + x * CELL_SIZE,
                    BOARD_Y + (y - HIDDEN_ROWS) * CELL_SIZE,
                    board[y][x]
                );
            }
        }
    }
}

function fixPuyo() {
    seFix();

    const sub = getSubPosition();

    board[puyoPair.y][puyoPair.x] = puyoPair.colors[0];
    board[sub.y][sub.x] = puyoPair.colors[1];

    resolveChain();

    puyoPair.x = 2;
    puyoPair.y = 2;
    puyoPair.direction = 0;

    puyoPair.colors = nextPuyos.shift();
    nextPuyos.push(createRandomPair());

    checkGameOver();
}

// 最初の描画
draw();

// 画面全体を描画する関数
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBoard();
    drawFixedPuyos();
    drawPuyo();
    drawNext();
}

// 画面操作ボタンの取得
const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");
const downButton = document.getElementById("downButton");
const rotateButton = document.getElementById("rotateButton");

// 画面ボタンの操作
leftButton.addEventListener("click", () => {
    if (!gameStarted || gameOver || isPaused) return;
    moveLeft();
});

rightButton.addEventListener("click", () => {
    if (!gameStarted || gameOver || isPaused) return;
    moveRight();
});

downButton.addEventListener("click", () => {
    if (!gameStarted || gameOver || isPaused) return;
    moveDown();
});

rotateButton.addEventListener("click", () => {
    if (!gameStarted || gameOver || isPaused) return;
    moveUp();
});

// 矢印キーの取得
function moveLeft(){
    if(canMove(-1, 0)){
        puyoPair.x--;
        seMove();
    }
    draw();
}

function moveRight(){
    if(canMove(1, 0)){
        puyoPair.x++;
        seMove();
    }
    draw();
}

function moveUp() {
    const oldDirection = puyoPair.direction;

    puyoPair.direction = (puyoPair.direction + 1) % 4;

    const sub = getSubPosition();

    if (
        sub.x < 0 ||
        sub.x >= COLS ||
        sub.y < 0 ||
        sub.y >= TOTAL_ROWS ||
        board[sub.y][sub.x] !== null
    ) {
        puyoPair.direction = oldDirection;
    } else {
        seRotate();
    }

    draw();
}

function moveDown(){
     while(canMove(0,1)){
            puyoPair.y++;
        }

     fixPuyo();
     draw();
}

// 矢印キーの操作
document.addEventListener("keydown", (event) => {

    if (!gameStarted || gameOver || isPaused) {
        return;
    }

    if(event.key === "ArrowLeft" ){
        moveLeft()
    }

    if(event.key === "ArrowRight" ){
        moveRight()
    }

    if(event.key === "ArrowUp" ){
        moveUp()
    }

    if(event.key === "ArrowDown" ){
        moveDown()
    }
});

//ぷよの位置把握
function canMove(dx, dy) {
    const sub = getSubPosition();

    const nextX = puyoPair.x + dx;
    const nextY = puyoPair.y + dy;

    const nextSubX = sub.x + dx;
    const nextSubY = sub.y + dy;

    // 1個目のぷよの範囲確認
    if (nextX < 0 || nextX >= COLS || nextY >= TOTAL_ROWS) {
        return false;
    }

    // 2個目のぷよの範囲確認
    if (nextSubX < 0 || nextSubX >= COLS || nextSubY >= TOTAL_ROWS) {
        return false;
    }

    // 固定されたぷよとの衝突確認
    if (nextY >= 0 && board[nextY][nextX] !== null) {
        return false;
    }

    if (nextSubY >= 0 && board[nextSubY][nextSubX] !== null) {
        return false;
    }

    return true;
}

//ぷよの自由落下
setInterval(() => {

    if (!gameStarted || gameOver || isPaused) {
    return;
}
    if(canMove(0,1)){
        puyoPair.y++;
    }
    else{
        fixPuyo();
    }
        draw();
    
},500);
//繋がっているぷよを調べる関数
function findConnectedPuyos(startX, startY) {
    const color = board[startY][startX];

    const checked = [];
    const stack = [{ x: startX, y: startY }];

    while (stack.length > 0) {
        const current = stack.pop();

        // すでに調べた場所なら飛ばす
        if (checked.some(p => p.x === current.x && p.y === current.y)) {
            continue;
        }

        checked.push(current);

        // 上下左右の座標
        const directions = [
            { x: 0, y: -1 },
            { x: 0, y: 1 },
            { x: -1, y: 0 },
            { x: 1, y: 0 }
        ];

        for (const d of directions) {
            const nextX = current.x + d.x;
            const nextY = current.y + d.y;

            if (
                nextX >= 0 &&
                nextX < COLS &&
                nextY >= 0 &&
                nextY < TOTAL_ROWS &&
                board[nextY][nextX] === color &&
                !checked.some(p => p.x === nextX && p.y === nextY)
            ) {
                stack.push({ x: nextX, y: nextY });
            }
        }
    }

    return checked;
}
//ぷよを消す関数
function checkClear() {
    

    let cleared = false;

    for (let y = 0; y < TOTAL_ROWS; y++) {
        for (let x = 0; x < COLS; x++) {

            if (board[y][x] === null) {
                continue;
            }

            const connected = findConnectedPuyos(x, y);

            if (connected.length >= 4) {

                seClear();

                score += connected.length * 10;
                updateScore();

                for (const p of connected) {
                    board[p.y][p.x] = null;
                }

                cleared = true;
            }
        }
    }

    return cleared;
}

//ぷよが落下する関数
function applyGravity() {
    for (let x = 0; x < COLS; x++) {
        // 下から上に向かって調べる
        for (let y = TOTAL_ROWS - 1; y >= 0; y--) {

            if (board[y][x] === null) {
                continue;
            }

            let targetY = y;

            // 下に空きがある限り移動先を探す
            while (
                targetY + 1 < TOTAL_ROWS &&
                board[targetY + 1][x] === null
            ) {
                targetY++;
            }

            // 元の位置から移動
            if (targetY !== y) {
                board[targetY][x] = board[y][x];
                board[y][x] = null;
            }
        }
    }
}
//ぷよが連鎖する関数
function resolveChain() {
    applyGravity();

    while (checkClear()) {
        applyGravity();
    }
}
