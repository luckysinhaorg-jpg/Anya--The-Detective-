let currentScore = 0;
let puzzlePieces = 0;
let currentLocation = 0; // 0=School, 1=H1, 2=H2, 3=H3, 4=H4, 5=Home
let currentHouse = 0;
let currentRiddleIndex = 0;
let chancesLeft = 2;
let triesOnCurrentRiddle = 0;

let gameLoopId = null;
let isPlaying = false;
let player, world, canvas;

const shopItems = [
  { id: 1, name: "Detective Outfit", cost: 10, unlocked: false, emoji: "🕵️‍♀️" },
  { id: 2, name: "Peanut Hairpins", cost: 5, unlocked: false, emoji: "🥜" },
  { id: 3, name: "Eden Academy Uniform", cost: 15, unlocked: false, emoji: "🏫" },
  { id: 4, name: "Stuffed Chimera Backpack", cost: 12, unlocked: false, emoji: "🎒" }
];

window.onload = () => {
    initGameSystem();
    updatePuzzle();
    updateMapUI();
    initShop();
    
    // UI Game over bounds
    document.getElementById('btn-restart').onclick = restartGame;
    document.getElementById('btn-go-shop').onclick = () => showScreen('screen-shop');
    document.getElementById('btn-shop-done').onclick = restartGame;
};

function initGameSystem() {
    canvas = document.getElementById('gameCanvas');
    player = new Player(canvas.width, canvas.height);
    world = new GameWorld(canvas);
    
    // Keyboard Event listeners attached dynamically but mapped safely via window
    window.addEventListener('keydown', (e) => {
        if (!isPlaying) return;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') player.keys.right = true;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') player.keys.left = true;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') player.keys.up = true;
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') player.keys.down = true;
    });
    
    window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') player.keys.right = false;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') player.keys.left = false;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') player.keys.up = false;
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') player.keys.down = false;
    });
    
    document.getElementById('btn-travel').onclick = startPlatformerLevel;
    document.getElementById('btn-continue-riddle').onclick = enterHouseRiddlePhase;
    
    document.getElementById('btn-gravity-toggle').onclick = () => {
        if (!player) return;
        player.gravityEnabled = !player.gravityEnabled;
        document.getElementById('btn-gravity-toggle').innerText = player.gravityEnabled ? "Gravity: ON" : "Gravity: OFF";
        if (!player.gravityEnabled && player.vy < -5) player.vy = -2; // damp up-velocity
    };
}

function updateScore() {
    document.getElementById('score').innerText = currentScore;
}

function updatePuzzle() {
    document.getElementById('pieces').innerText = puzzlePieces;
    const container = document.getElementById('puzzle-visual');
    container.innerHTML = '';
    
    if (puzzlePieces >= 8) {
        const img = document.createElement('img');
        img.src = '../Pictures/stella_star.png';
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'contain';
        container.appendChild(img);
    } else {
        for(let i = 0; i < 8; i++) {
            const piece = document.createElement('div');
            piece.className = 'puzzle-piece';
            if(i < puzzlePieces) piece.classList.add('collected');
            container.appendChild(piece);
        }
    }
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function updateMapUI() {
    for (let i = 0; i <= 5; i++) {
        const node = document.getElementById(`node-${i}`);
        node.classList.remove('active', 'completed');
        if (i < currentLocation) {
            node.classList.add('completed');
        } else if (i === currentLocation) {
            node.classList.add('active');
        }
    }
    
    document.getElementById('map-progress-bar').style.width = (currentLocation / 5 * 100) + '%';
    
    const btn = document.getElementById('btn-travel');
    if (currentLocation === 4) {
        btn.innerText = "Travel Home";
    } else if (currentLocation < 4) {
        btn.innerText = `Start Journey To City Sector ${currentLocation + 1}`;
    }
}

function gameLoop() {
    if (!isPlaying) return;
    
    player.update(world.levelLength, world.platforms);
    
    // Camera config (keep player centered)
    let cameraX = player.x - canvas.width / 3;
    if (cameraX < 0) cameraX = 0;
    if (cameraX > world.levelLength - canvas.width + 300) cameraX = world.levelLength - canvas.width + 300;
    
    // Collision with Collectibles
    for (let c of world.collectibles) {
        if (!c.collected && player.checkCollision(player, c)) {
            c.collected = true;
            if (c.type === 'piece') {
                puzzlePieces++;
                updatePuzzle();
            } else if (c.type === 'peanut') {
                currentScore++;
                updateScore();
            }
        }
    }
    
    // Collision with Obstacles
    for (let o of world.obstacles) {
        // Reduced hitbox for better playability
        let hitbox = { x: o.x + 10, y: o.y + o.height/2, width: o.width - 20, height: o.height/2 };
        if (player.checkCollision(player, hitbox)) {
            player.x -= 80;
            player.vy = -6; 
            player.vx = 0;
        }
    }
    
    // Check End Goal
    if (player.x + player.width >= world.house.x + 40) {
        isPlaying = false;
        completePlatformerLevel();
        return; 
    }
    
    // UI Minimap Updates
    let progressPct = (player.x / world.levelLength) * 100;
    if (progressPct > 100) progressPct = 100;
    document.getElementById('minimap-player').style.left = progressPct + '%';
    
    // Draw
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    world.draw(cameraX);
    player.draw(ctx, cameraX);
    
    gameLoopId = requestAnimationFrame(gameLoop);
}

function startPlatformerLevel() {
    if (currentLocation >= 4) {
        currentLocation = 5;
        updateMapUI();
        document.getElementById('final-score').innerText = currentScore;
        document.getElementById('shop-points').innerText = currentScore;
        showScreen('screen-victory');
        return;
    }
    
    currentLocation++; 
    currentHouse = currentLocation - 1;
    
    world.loadLevel(currentLocation);
    
    player.x = 50;
    player.y = 100;
    player.vx = 0;
    player.vy = 0;
    
    // Reset Key States
    player.keys.left = player.keys.right = player.keys.up = false;
    
    showScreen('screen-game');
    document.getElementById('minimap-player').style.left = '0%';
    
    isPlaying = true;
    gameLoop();
}

function completePlatformerLevel() {
    updateMapUI();
    document.getElementById('map-message').innerText = `Anya completed Sector ${currentLocation} and reached the specific house!`;
    document.getElementById('btn-travel').style.display = 'none';
    document.getElementById('btn-continue-riddle').style.display = 'inline-block';
    showScreen('screen-map');
}

function enterHouseRiddlePhase() {
    document.getElementById('btn-continue-riddle').style.display = 'none';
    document.getElementById('btn-travel').style.display = 'inline-block';
    startHouseRiddle();
}

// ---------------------------
// Riddle Logic section
// ---------------------------
function startHouseRiddle() {
    currentRiddleIndex = 0;
    chancesLeft = 2;
    triesOnCurrentRiddle = 0;
    
    document.getElementById('house-title').innerText = `House ${currentLocation} Challenges`;
    loadRiddle();
    showScreen('screen-riddle');
}

function loadRiddle() {
    const houseRiddles = window.riddlesBase[currentHouse];
    const currentRiddle = houseRiddles[currentRiddleIndex];
    
    document.getElementById('riddle-status').innerText = `Question ${currentRiddleIndex + 1} / 3`;
    document.getElementById('chances-left').innerText = chancesLeft;
    document.querySelector('.chances').style.color = chancesLeft === 1 ? 'var(--error-color)' : '#e07a5f';
    
    document.getElementById('question-text').innerText = currentRiddle.question;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    currentRiddle.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(index, btn);
        optionsContainer.appendChild(btn);
    });
}

function checkAnswer(selectedIndex, buttonElem) {
    const houseRiddles = window.riddlesBase[currentHouse];
    const currentRiddle = houseRiddles[currentRiddleIndex];
    
    const options = document.querySelectorAll('.option-btn');
    options.forEach(btn => btn.disabled = true);

    if (selectedIndex === currentRiddle.answer) {
        buttonElem.classList.add('correct');
        const points = (triesOnCurrentRiddle === 0) ? 3 : 1;
        currentScore += points;
        updateScore();
        
        setTimeout(() => {
            currentRiddleIndex++;
            if (currentRiddleIndex >= houseRiddles.length) {
                // Complete riddles for this house
                document.getElementById('map-message').innerText = `Anya completed House ${currentLocation}! Select Travel Next.`;
                showScreen('screen-map'); 
            } else {
                chancesLeft = 2; 
                triesOnCurrentRiddle = 0;
                loadRiddle();
            }
        }, 1200);
    } else {
        buttonElem.classList.add('wrong');
        triesOnCurrentRiddle++;
        chancesLeft--;
        
        document.getElementById('chances-left').innerText = chancesLeft;
        document.querySelector('.chances').style.color = chancesLeft === 1 ? 'var(--error-color)' : '#e07a5f';
        
        if (chancesLeft <= 0) {
            setTimeout(() => {
                showScreen('screen-gameover');
            }, 1000);
        } else {
            options.forEach(btn => {
                if (!btn.classList.contains('wrong')) btn.disabled = false;
            });
        }
    }
}

function restartGame() {
    isPlaying = false;
    currentScore = 0;
    puzzlePieces = 0;
    currentLocation = 0;
    currentHouse = 0;
    
    updateScore();
    updatePuzzle();
    updateMapUI();
    document.getElementById('map-message').innerText = "Anya is at School. Time to begin!";
    
    document.getElementById('btn-travel').style.display = 'inline-block';
    document.getElementById('btn-continue-riddle').style.display = 'none';
    
    showScreen('screen-map');
}

function initShop() {
    const shopContainer = document.getElementById('shop-items');
    shopContainer.innerHTML = '';
    
    shopItems.forEach(item => {
        const div = document.createElement('div');
        div.className = 'shop-item';
        
        div.innerHTML = `
            <div class="emoji">${item.emoji}</div>
            <h3>${item.name}</h3>
            <p>Cost: ${item.cost} pts</p>
            <button class="primary-btn" id="buy-${item.id}" ${item.unlocked ? 'disabled' : ''}>
                ${item.unlocked ? 'Purchased ✓' : 'Buy'}
            </button>
        `;
        shopContainer.appendChild(div);
        
        setTimeout(() => {
            const btn = document.getElementById(`buy-${item.id}`);
            btn.onclick = () => {
                if (!item.unlocked && currentScore >= item.cost) {
                    currentScore -= item.cost;
                    item.unlocked = true;
                    updateScore();
                    document.getElementById('shop-points').innerText = currentScore;
                    initShop(); 
                } else if (!item.unlocked && currentScore < item.cost) {
                    btn.style.animation = "shake 0.4s";
                    setTimeout(() => btn.style.animation = "", 400);
                }
            };
        }, 0);
    });
}
