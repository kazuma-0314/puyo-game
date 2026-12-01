
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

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
    initializeGame();

    titleScreen.style.display = "none";
    gameOverScreen.style.display = "none";
    gameScreen.style.display = "block";
});

// 盤面を描画する関数
function drawBoard() {
    ctx.strokeStyle = "black";

    for (let y = HIDDEN_ROWS; y < TOTAL_ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            ctx.strokeRect(
                BOARD_X + x * CELL_SIZE,
                BOARD_Y + (y - HIDDEN_ROWS) * CELL_SIZE,
                CELL_SIZE,
                CELL_SIZE
            );
        }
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
//ネクストぷよ表示の関数
function drawPuyo() {

    const sub = getSubPosition();

    // 1個目のぷよ
    if (puyoPair.y >= HIDDEN_ROWS) {
        ctx.fillStyle = puyoPair.colors[0];

        ctx.fillRect(
            BOARD_X + puyoPair.x * CELL_SIZE,
            BOARD_Y + (puyoPair.y - HIDDEN_ROWS) * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE
        );
    }

    // 2個目のぷよ
    if (sub.y >= HIDDEN_ROWS) {
        ctx.fillStyle = puyoPair.colors[1];

        ctx.fillRect(
            BOARD_X + sub.x * CELL_SIZE,
            BOARD_Y + (sub.y - HIDDEN_ROWS) * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE
        );
    }
}

function drawNext() {
    ctx.fillStyle = "black";
    ctx.font = "20px sans-serif";
    ctx.fillText("NEXT", 300, 100);

    for (let i = 0; i < nextPuyos.length; i++) {
        const x = 320;
        const y = 140 + i * 100;

        // 1個目
        ctx.fillStyle = nextPuyos[i][0];
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);

        // 2個目
        ctx.fillStyle = nextPuyos[i][1];
        ctx.fillRect(x, y + CELL_SIZE, CELL_SIZE, CELL_SIZE);
    }
}

function fixPuyo() {
    const sub = getSubPosition();

    board[puyoPair.y][puyoPair.x] = puyoPair.colors[0];
    board[sub.y][sub.x] = puyoPair.colors[1];

    resolveChain();

    puyoPair.x = 2;
    puyoPair.y = 2;
    puyoPair.direction = 0;
   
    // ネクスト1組目を操作中のぷよにする
    puyoPair.colors = nextPuyos.shift();

    // 新しいネクストを追加
    nextPuyos.push(createRandomPair());

    checkGameOver();
}

function drawFixedPuyos() {
    for (let y = HIDDEN_ROWS; y < TOTAL_ROWS; y++) {
        for (let x = 0; x < COLS; x++) {

            if (board[y][x] !== null) {
                ctx.fillStyle = board[y][x];

                ctx.fillRect(
                    BOARD_X + x * CELL_SIZE,
                    BOARD_Y + (y - HIDDEN_ROWS) * CELL_SIZE,
                    CELL_SIZE,
                    CELL_SIZE
                );
            }
        }
    }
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

//ぷよを移動する関数
document.addEventListener("keydown", (event) => {

    if (!gameStarted || gameOver || isPaused) {
        return;
    }

    if (event.key === "ArrowLeft") {
        if (canMove(-1, 0)) {
            puyoPair.x--;
        }
    }

    if (event.key === "ArrowRight") {
        if (canMove(1, 0)) {
            puyoPair.x++;
        }
    }

    if (event.key === "ArrowUp") {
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
        }
    }

    if(event.key === "ArrowDown"){

        while(canMove(0,1)){
            puyoPair.y++;
        }

        fixPuyo();
        draw();
    }

    draw();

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
