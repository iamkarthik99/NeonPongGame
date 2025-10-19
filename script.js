<<<<<<< HEAD
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

const startMessage = document.getElementById('startMessage');
const endMessage = document.getElementById('endMessage');
const winnerText = document.getElementById('winner-text');
const restartButton = document.getElementById('restartButton');


// Game state
let gameStarted = false;
let gameEnded = false;

// --- Game Constants ---
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const BALL_RADIUS = 10;
const WINNING_SCORE = 5;

// --- Game Objects ---
let player, computer, ball;

function initializeGameObjects() {
    player = {
        x: 10,
        y: canvas.height / 2 - PADDLE_HEIGHT / 2,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        color: '#00ffff',
        score: 0
    };

    computer = {
        x: canvas.width - PADDLE_WIDTH - 10,
        y: canvas.height / 2 - PADDLE_HEIGHT / 2,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        color: '#ff00ff',
        score: 0
    };

    ball = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        radius: BALL_RADIUS,
        speed: 6,
        velocityX: 5,
        velocityY: 5,
        color: '#ffffff'
    };
}

// --- Sizing and Resize ---
function setCanvasSize() {
    const maxWidth = 800;
    const maxHeight = 600;
    const aspectRatio = maxWidth / maxHeight;

    let newWidth = window.innerWidth * 0.8;
    let newHeight = window.innerHeight * 0.7;

    if (newWidth / newHeight > aspectRatio) {
        newWidth = newHeight * aspectRatio;
    } else {
        newHeight = newWidth / aspectRatio;
    }
    
    newWidth = Math.min(newWidth, maxWidth);
    newHeight = Math.min(newHeight, maxHeight);

    canvas.width = newWidth;
    canvas.height = newHeight;
}

// --- Drawing Functions ---
function drawRect(x, y, w, h, color, glowColor) {
    ctx.fillStyle = color;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 20;
    ctx.fillRect(x, y, w, h);
    ctx.shadowBlur = 0; // Reset shadow blur
}

function drawArc(x, y, r, color, glowColor) {
    ctx.fillStyle = color;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawNet() {
    for (let i = 0; i <= canvas.height; i += 25) {
        drawRect(canvas.width / 2 - 2, i, 4, 15, '#444', '#888');
    }
}

function drawText(text, x, y, color, size = '4rem') {
    ctx.fillStyle = color;
    ctx.font = `${size} 'Press Start 2P'`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
}

// --- Game Logic ---
function collision(b, p) {
    b.top = b.y - b.radius;
    b.bottom = b.y + b.radius;
    b.left = b.x - b.radius;
    b.right = b.x + b.radius;

    p.top = p.y;
    p.bottom = p.y + p.height;
    p.left = p.x;
    p.right = p.x + p.width;

    return b.right > p.left && b.left < p.right && b.bottom > p.top && b.top < p.bottom;
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 6;
    // Reverse direction for the player who scored
    ball.velocityX = -ball.velocityX;
}

function update() {
    if (gameEnded) return;

    // Ball movement
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // Computer AI (simple)
    // A slight delay/lag makes it more beatable
    let computerLevel = 0.09;
    computer.y += (ball.y - (computer.y + computer.height / 2)) * computerLevel;
    if (computer.y < 0) computer.y = 0;
    if (computer.y > canvas.height - computer.height) computer.y = canvas.height - computer.height;

    // Wall collision (top/bottom)
    if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
        ball.velocityY = -ball.velocityY;
    }

    // Paddle collision
    let paddle = (ball.x < canvas.width / 2) ? player : computer;
    if (collision(ball, paddle)) {
        // Determine where the ball hit the paddle
        let collidePoint = ball.y - (paddle.y + paddle.height / 2);
        // Normalize the value to be between -1 and 1
        collidePoint = collidePoint / (paddle.height / 2);
        
        // Calculate angle in Radian
        let angleRad = collidePoint * (Math.PI / 4);

        // Change the X and Y velocity direction
        let direction = (ball.x < canvas.width / 2) ? 1 : -1;
        ball.velocityX = direction * ball.speed * Math.cos(angleRad);
        ball.velocityY = ball.speed * Math.sin(angleRad);
        
        // Increase speed every hit
        ball.speed += 0.5;
    }

    // Scoring
    if (ball.x - ball.radius < 0) {
        computer.score++;
        resetBall();
    } else if (ball.x + ball.radius > canvas.width) {
        player.score++;
        resetBall();
    }
    
    // Check for winner
    if(player.score >= WINNING_SCORE || computer.score >= WINNING_SCORE){
        gameEnded = true;
        showEndScreen();
    }
}

function showEndScreen() {
    endMessage.classList.remove('hidden');
    winnerText.textContent = `${player.score >= WINNING_SCORE ? 'Player 1 Wins!' : 'Computer Wins!'}`;
}

function render() {
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRect(0, 0, canvas.width, canvas.height, '#000', '#000');

    // Draw game elements
    drawNet();
    drawText(player.score, canvas.width / 4, canvas.height / 5, player.color);
    drawText(computer.score, 3 * canvas.width / 4, canvas.height / 5, computer.color);

    drawRect(player.x, player.y, player.width, player.height, player.color, player.color);
    drawRect(computer.x, computer.y, computer.width, computer.height, computer.color, computer.color);
    drawArc(ball.x, ball.y, ball.radius, ball.color, '#fff');
}

function gameLoop() {
    if(gameStarted) {
        update();
    }
    render();
    requestAnimationFrame(gameLoop);
}

// --- Event Listeners (UPDATED FOR MOBILE) ---

// Gets the relative Y position from a mouse OR touch event
function getRelativeY(evt) {
    let rect = canvas.getBoundingClientRect();
    
    // Check if it's a touch event
    if (evt.touches && evt.touches.length > 0) {
        return evt.touches[0].clientY - rect.top;
    }
    // Otherwise, assume it's a mouse event
    return evt.clientY - rect.top;
}

// Updates the paddle position and keeps it in bounds
function updatePlayerPaddle(yPos) {
    player.y = yPos - player.height / 2;

    // Prevent paddle from going off-screen
    if (player.y < 0) player.y = 0;
    if (player.y > canvas.height - player.height) player.y = canvas.height - player.height;
}

// Mouse listener
canvas.addEventListener('mousemove', (evt) => {
    let yPos = getRelativeY(evt);
    updatePlayerPaddle(yPos);
});

// Touch listener
canvas.addEventListener('touchmove', (evt) => {
    // Prevent the page from scrolling
    evt.preventDefault(); 
    
    let yPos = getRelativeY(evt);
    updatePlayerPaddle(yPos);
}, { passive: false }); // Required for preventDefault() to work


function startGame() {
    gameStarted = true;
    gameEnded = false;
    startMessage.classList.add('hidden');
    endMessage.classList.add('hidden');
    initializeGameObjects();
}

function showStartMessage() {
    startMessage.classList.remove('hidden');
}

// Start/Restart Listeners
canvas.addEventListener('click', () => {
     if (!gameStarted && !gameEnded) {
        startGame();
    }
});
canvas.addEventListener('touchstart', () => {
     if (!gameStarted && !gameEnded) {
        startGame();
    }
});

restartButton.addEventListener('click', () => {
    startGame();
});
restartButton.addEventListener('touchstart', () => {
    startGame();
});

window.addEventListener('resize', () => {
    const wasStarted = gameStarted;
    const wasEnded = gameEnded;
    gameStarted = false;
    gameEnded = false;

    setCanvasSize();
    initializeGameObjects();
    render();
    
    if (wasEnded) {
        showEndScreen();
        gameEnded = true;
    } else if (!wasStarted) {
        showStartMessage();
    } else {
        gameStarted = true;
    }
});


// --- Initial Setup ---
setCanvasSize();
initializeGameObjects();
showStartMessage();
gameLoop();
=======
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

const startMessage = document.getElementById('startMessage');
const endMessage = document.getElementById('endMessage');
const winnerText = document.getElementById('winner-text');
const restartButton = document.getElementById('restartButton');


// Game state
let gameStarted = false;
let gameEnded = false;

// --- Game Constants ---
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const BALL_RADIUS = 10;
const WINNING_SCORE = 5;

// --- Game Objects ---
let player, computer, ball;

function initializeGameObjects() {
    player = {
        x: 10,
        y: canvas.height / 2 - PADDLE_HEIGHT / 2,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        color: '#00ffff',
        score: 0
    };

    computer = {
        x: canvas.width - PADDLE_WIDTH - 10,
        y: canvas.height / 2 - PADDLE_HEIGHT / 2,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        color: '#ff00ff',
        score: 0
    };

    ball = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        radius: BALL_RADIUS,
        speed: 6,
        velocityX: 5,
        velocityY: 5,
        color: '#ffffff'
    };
}

// --- Sizing and Resize ---
function setCanvasSize() {
    const maxWidth = 800;
    const maxHeight = 600;
    const aspectRatio = maxWidth / maxHeight;

    let newWidth = window.innerWidth * 0.8;
    let newHeight = window.innerHeight * 0.7;

    if (newWidth / newHeight > aspectRatio) {
        newWidth = newHeight * aspectRatio;
    } else {
        newHeight = newWidth / aspectRatio;
    }
    
    newWidth = Math.min(newWidth, maxWidth);
    newHeight = Math.min(newHeight, maxHeight);

    canvas.width = newWidth;
    canvas.height = newHeight;
}

// --- Drawing Functions ---
function drawRect(x, y, w, h, color, glowColor) {
    ctx.fillStyle = color;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 20;
    ctx.fillRect(x, y, w, h);
    ctx.shadowBlur = 0; // Reset shadow blur
}

function drawArc(x, y, r, color, glowColor) {
    ctx.fillStyle = color;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawNet() {
    for (let i = 0; i <= canvas.height; i += 25) {
        drawRect(canvas.width / 2 - 2, i, 4, 15, '#444', '#888');
    }
}

function drawText(text, x, y, color, size = '4rem') {
    ctx.fillStyle = color;
    ctx.font = `${size} 'Press Start 2P'`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
}

// --- Game Logic ---
function collision(b, p) {
    b.top = b.y - b.radius;
    b.bottom = b.y + b.radius;
    b.left = b.x - b.radius;
    b.right = b.x + b.radius;

    p.top = p.y;
    p.bottom = p.y + p.height;
    p.left = p.x;
    p.right = p.x + p.width;

    return b.right > p.left && b.left < p.right && b.bottom > p.top && b.top < p.bottom;
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 6;
    // Reverse direction for the player who scored
    ball.velocityX = -ball.velocityX;
}

function update() {
    if (gameEnded) return;

    // Ball movement
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // Computer AI (simple)
    // A slight delay/lag makes it more beatable
    let computerLevel = 0.09;
    computer.y += (ball.y - (computer.y + computer.height / 2)) * computerLevel;
    if (computer.y < 0) computer.y = 0;
    if (computer.y > canvas.height - computer.height) computer.y = canvas.height - computer.height;

    // Wall collision (top/bottom)
    if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
        ball.velocityY = -ball.velocityY;
    }

    // Paddle collision
    let paddle = (ball.x < canvas.width / 2) ? player : computer;
    if (collision(ball, paddle)) {
        // Determine where the ball hit the paddle
        let collidePoint = ball.y - (paddle.y + paddle.height / 2);
        // Normalize the value to be between -1 and 1
        collidePoint = collidePoint / (paddle.height / 2);
        
        // Calculate angle in Radian
        let angleRad = collidePoint * (Math.PI / 4);

        // Change the X and Y velocity direction
        let direction = (ball.x < canvas.width / 2) ? 1 : -1;
        ball.velocityX = direction * ball.speed * Math.cos(angleRad);
        ball.velocityY = ball.speed * Math.sin(angleRad);
        
        // Increase speed every hit
        ball.speed += 0.5;
    }

    // Scoring
    if (ball.x - ball.radius < 0) {
        computer.score++;
        resetBall();
    } else if (ball.x + ball.radius > canvas.width) {
        player.score++;
        resetBall();
    }
    
    // Check for winner
    if(player.score >= WINNING_SCORE || computer.score >= WINNING_SCORE){
        gameEnded = true;
        showEndScreen();
    }
}

function showEndScreen() {
    endMessage.classList.remove('hidden');
    winnerText.textContent = `${player.score >= WINNING_SCORE ? 'Player 1 Wins!' : 'Computer Wins!'}`;
}

function render() {
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRect(0, 0, canvas.width, canvas.height, '#000', '#000');

    // Draw game elements
    drawNet();
    drawText(player.score, canvas.width / 4, canvas.height / 5, player.color);
    drawText(computer.score, 3 * canvas.width / 4, canvas.height / 5, computer.color);

    drawRect(player.x, player.y, player.width, player.height, player.color, player.color);
    drawRect(computer.x, computer.y, computer.width, computer.height, computer.color, computer.color);
    drawArc(ball.x, ball.y, ball.radius, ball.color, '#fff');
}

function gameLoop() {
    if(gameStarted) {
        update();
    }
    render();
    requestAnimationFrame(gameLoop);
}

// --- Event Listeners ---
function getMousePos(evt) {
    let rect = canvas.getBoundingClientRect();
    return {
        x: evt.clientX - rect.left,
        y: evt.clientY - rect.top
    };
}

canvas.addEventListener('mousemove', (evt) => {
    let mousePos = getMousePos(evt);
    player.y = mousePos.y - player.height / 2;

    // Prevent paddle from going off-screen
    if (player.y < 0) player.y = 0;
    if (player.y > canvas.height - player.height) player.y = canvas.height - player.height;
});

function startGame() {
    gameStarted = true;
    gameEnded = false;
    startMessage.classList.add('hidden');
    endMessage.classList.add('hidden');
    initializeGameObjects();
}

function showStartMessage() {
    startMessage.classList.remove('hidden');
    // We don't need to draw a rect over the canvas here anymore
    // as the start message is now a separate div.
}

canvas.addEventListener('click', () => {
     if (!gameStarted && !gameEnded) {
        startGame();
    }
});

restartButton.addEventListener('click', () => {
    startGame();
});

window.addEventListener('resize', () => {
    const wasStarted = gameStarted;
    const wasEnded = gameEnded;
    gameStarted = false;
    gameEnded = false;

    setCanvasSize();
    initializeGameObjects();
    render();
    
    if (wasEnded) {
        showEndScreen();
        gameEnded = true;
    } else if (!wasStarted) {
        showStartMessage();
    } else {
        gameStarted = true;
    }
});


// --- Initial Setup ---
setCanvasSize();
initializeGameObjects();
showStartMessage();
gameLoop();
>>>>>>> 9099222424328f0979a5713d17ba8f31e0403e45
