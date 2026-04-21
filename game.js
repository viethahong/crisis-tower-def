/**
 * Crisis Tower Defense: Dập Lửa Truyền Thông
 * Game Logic Engine
 */

// ==========================================
// CONFIGURATION & CONSTANTS
// ==========================================
const TOWER_TYPES = [
    { 
        id: 'quick', 
        name: "Tuyên Bố Nhanh", 
        icon: "📢", 
        cost: 80, 
        cooldown: 1200, 
        damage: 15, 
        range: 180, 
        color: "#00d2ff",
        desc: "Bắn nhanh, sát thương thấp. Dùng để xử lý các tin giả quy mô nhỏ.",
        realWorld: "Phản ứng tức thì để lấp đầy khoảng trống thông tin. Ngăn chặn tin giả (Fake News) lan rộng trước khi nó trở nên phức tạp.",
        piercing: false
    },
    { 
        id: 'deep', 
        name: "Xin Lỗi Sâu", 
        icon: "🙏", 
        cost: 150, 
        cooldown: 3500, 
        damage: 120, 
        range: 250, 
        color: "#00ff88",
        limit: 3,
        desc: "Sát thương cực lớn. Chỉ có thể sử dụng tối đa 3 lần.",
        realWorld: "Thừa nhận sai sót chân thành để hồi phục uy tín. Đây là vũ khí mạnh nhất nhưng không được lạm dụng vì sẽ làm mất đi giá trị của sự chân thành.",
        piercing: false
    },
    { 
        id: 'data', 
        name: "Data-Driven", 
        icon: "📊", 
        cost: 180, 
        cooldown: 4000, 
        damage: 25, 
        range: 400, 
        color: "#a855f7",
        desc: "Bắn xuyên qua nhiều mục tiêu. Tầm bắn rất xa.",
        realWorld: "Sử dụng sự thật khách quan và con số để phản bác tin đồn. Dữ liệu có tính 'xuyên thấu', bóc tách các lớp cảm tính để đi thẳng vào cốt lõi vấn đề.",
        piercing: true
    },
    { 
        id: 'kol', 
        name: "KOL Boost", 
        icon: "⭐", 
        cost: 250, 
        cooldown: 7000, 
        damage: 200, 
        range: 220, 
        color: "#fbbf24",
        desc: "Sát thương diện rộng cực mạnh. Thời gian hồi chiêu rất lâu.",
        realWorld: "Tận dụng tiếng nói từ bên thứ ba uy tín. Hiệu quả cao trong việc xoay chuyển dư luận nhưng tốn nhiều nguồn lực và thời gian điều phối.",
        piercing: false
    },
    { 
        id: 'legal', 
        name: "Legal Shield", 
        icon: "⚖️", 
        cost: 200, 
        cooldown: 5000, 
        damage: 10, 
        range: 500, 
        color: "#64748b",
        desc: "Tầm bắn xa nhất. Gây hiệu ứng 'ngăn chặn' (làm chậm) kẻ thù.",
        realWorld: "Văn bản pháp lý và biện pháp hành chính. Dùng để chặn đứng các nguồn tin độc hại từ gốc rễ, tuy chậm nhưng có tính răn đe cao.",
        piercing: false,
        slows: true
    }
];

const ENEMY_TYPES = {
    'fake': { 
        icon: '📰', speed: 1.8, hp: 40, reward: 15, damage: 10, name: 'Tin Giả',
        onHit: "Tin giả không được đính chính kịp thời đã bắt đầu làm xói mòn niềm tin khách hàng.",
        onKill: "Phản ứng nhanh giúp ngăn chặn sự lan truyền của tin đồn thất thiệt trước khi nó bùng phát."
    },
    'comment': { 
        icon: '💬', speed: 1.2, hp: 80, reward: 20, damage: 15, name: 'Bình Luận Độc',
        onHit: "Các bình luận tiêu cực tích tụ không được trung hòa đã làm xấu đi hình ảnh thương hiệu.",
        onKill: "Sự chân thành và minh bạch đã thành công xoa dịu những luồng dư luận trái chiều."
    },
    'hashtag': { 
        icon: '🔥', speed: 0.8, hp: 150, reward: 35, damage: 25, name: 'Trending Hashtag',
        onHit: "Khủng hoảng đã leo thang lên top trending, gây thiệt hại nghiêm trọng đến giá trị vốn hóa.",
        onKill: "Chiến lược đa kênh đã giúp hạ nhiệt thành công các hashtag tiêu cực đang bùng nổ."
    },
    'boss': { 
        icon: '💥', speed: 0.5, hp: 800, reward: 150, damage: 50, name: 'CEO Scandal',
        onHit: "Bê bối lãnh đạo cấp cao đã phá hủy hoàn toàn uy tín cốt lõi của doanh nghiệp.",
        onKill: "Kế hoạch xử lý toàn diện đã cứu vãn doanh nghiệp khỏi bờ vực sụp đổ hoàn toàn."
    }
};

const WAVES = [
    { enemies: ['fake', 'fake', 'fake'], interval: 2000 },
    { enemies: ['fake', 'fake', 'comment', 'fake'], interval: 1800 },
    { enemies: ['comment', 'comment', 'fake', 'fake'], interval: 1500 },
    { enemies: ['fake', 'hashtag', 'comment', 'fake'], interval: 1200 },
    { enemies: ['hashtag', 'hashtag', 'comment', 'comment'], interval: 1000 },
    { enemies: ['fake', 'hashtag', 'fake', 'hashtag', 'comment'], interval: 800 },
    { enemies: ['hashtag', 'hashtag', 'hashtag', 'comment', 'comment'], interval: 600 },
    { enemies: ['boss'], interval: 1000 }
];

// ==========================================
// GAME STATE
// ==========================================
let state = {
    money: 400,
    reputation: 100,
    waveIndex: 0,
    isPaused: false,
    isGameOver: false,
    isGameStarted: false,
    tutorialStep: 0,
    selectedTower: null,
    enemies: [],
    towers: [],
    projectiles: [],
    lastEnemySpawnTime: 0,
    currentWaveEnemies: [],
    waveInProgress: false
};

// ==========================================
// DOM ELEMENTS
// ==========================================
const arena = document.getElementById('game-arena');
const projectileLayer = document.getElementById('projectile-layer');
const towerPanel = document.getElementById('tower-panel');
const eventLog = document.getElementById('event-log');
const moneyValue = document.getElementById('money-value');
const repValue = document.getElementById('rep-value');
const repBar = document.getElementById('rep-bar');
const waveValue = document.getElementById('wave-value');
const pauseBtn = document.getElementById('pause-btn');
const modal = document.getElementById('game-modal');
const restartBtn = document.getElementById('restart-btn');

// ==========================================
// CORE CLASSES
// ==========================================

class Enemy {
    constructor(typeKey, y) {
        const type = ENEMY_TYPES[typeKey];
        this.id = Math.random().toString(36).substr(2, 9);
        this.typeKey = typeKey;
        this.icon = type.icon;
        this.speed = type.speed;
        this.maxHp = type.hp * (1 + state.waveIndex * 0.2); // Scale with waves
        this.hp = this.maxHp;
        this.reward = type.reward;
        this.damage = type.damage;
        this.name = type.name;
        
        this.x = -50;
        this.y = y;
        
        this.element = document.createElement('div');
        this.element.className = 'enemy';
        this.element.innerHTML = `
            <div class="enemy-icon">${this.icon}</div>
            <div class="enemy-hp"><div class="enemy-hp-fill" style="width: 100%"></div></div>
        `;
        arena.appendChild(this.element);
    }

    update() {
        this.x += this.speed;
        this.element.style.transform = `translate(${this.x}px, ${this.y}px)`;
        
        // Update HP bar
        const hpFill = this.element.querySelector('.enemy-hp-fill');
        hpFill.style.width = `${(this.hp / this.maxHp) * 100}%`;
        
        // Check reach HQ
        if (this.x > arena.offsetWidth - 120) {
            damageReputation(this.damage, this.typeKey);
            this.destroy();
            return false;
        }
        return true;
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            addMoney(this.reward);
            const lesson = ENEMY_TYPES[this.typeKey].onKill;
            log(`[THÀNH CÔNG] ${lesson} (+${this.reward}💰)`, 'accent-green');
            this.destroy();
            return true;
        }
        return false;
    }

    destroy() {
        this.element.remove();
        state.enemies = state.enemies.filter(e => e.id !== this.id);
    }
}

class Tower {
    constructor(type, x, y) {
        this.id = Math.random().toString(36).substr(2, 9);
        this.type = type;
        this.x = x;
        this.y = y;
        this.lastShotTime = 0;
        
        this.element = document.createElement('div');
        this.element.className = 'placed-tower';
        this.element.innerHTML = type.icon;
        this.element.style.left = `${x}px`;
        this.element.style.top = `${y}px`;
        this.element.style.borderColor = type.color;
        
        // Allow clicking placed towers to show sell option
        this.element.onclick = (e) => {
            e.stopPropagation();
            showTowerOptions(this);
        };
        
        arena.appendChild(this.element);
    }

    update(currentTime) {
        if (currentTime - this.lastShotTime >= this.type.cooldown) {
            const target = this.findTarget();
            if (target) {
                this.shoot(target);
                this.lastShotTime = currentTime;
            }
        }
    }

    findTarget() {
        // Find nearest enemy in range
        let closest = null;
        let minDistance = this.type.range;

        state.enemies.forEach(enemy => {
            const dx = enemy.x - (this.x + 30); // center of tower
            const dy = enemy.y - (this.y + 30);
            const distance = Math.sqrt(dx*dx + dy*dy);
            
            if (distance < minDistance) {
                minDistance = distance;
                closest = enemy;
            }
        });

        return closest;
    }

    shoot(target) {
        const p = new Projectile(
            this.x + 30, 
            this.y + 30, 
            target, 
            this.type.damage, 
            this.type.color, 
            this.type.piercing,
            this.type.slows
        );
        state.projectiles.push(p);
    }
}

class Projectile {
    constructor(x, y, target, damage, color, piercing = false, slows = false) {
        this.id = Math.random().toString(36).substr(2, 9);
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.speed = 8;
        this.piercing = piercing;
        this.slows = slows;
        this.hitEnemies = new Set(); // Track enemies hit to avoid multi-damage
        
        this.element = document.createElement('div');
        this.element.className = 'projectile';
        this.element.style.backgroundColor = color;
        this.element.style.boxShadow = `0 0 10px ${color}`;
        projectileLayer.appendChild(this.element);
    }

    update() {
        if (!this.piercing) {
            // Standard projectile behavior: Track target
            if (!state.enemies.find(e => e.id === this.target.id)) {
                this.destroy();
                return false;
            }

            const dx = this.target.x + 20 - this.x;
            const dy = this.target.y + 20 - this.y;
            const distance = Math.sqrt(dx*dx + dy*dy);

            if (distance < 25) {
                this.hit(this.target);
                this.destroy();
                return false;
            }

            this.x += (dx / distance) * this.speed;
            this.y += (dy / distance) * this.speed;
        } else {
            // Piercing behavior: Move in straight line towards original target position
            if (!this.vx) {
                const dx = this.target.x + 20 - this.x;
                const dy = this.target.y + 20 - this.y;
                const distance = Math.sqrt(dx*dx + dy*dy);
                this.vx = (dx / distance) * this.speed;
                this.vy = (dy / distance) * this.speed;
            }

            this.x += this.vx;
            this.y += this.vy;

            // Check collision with all enemies
            state.enemies.forEach(enemy => {
                if (!this.hitEnemies.has(enemy.id)) {
                    const dx = enemy.x + 20 - this.x;
                    const dy = enemy.y + 20 - this.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist < 30) {
                        this.hit(enemy);
                        this.hitEnemies.add(enemy.id);
                    }
                }
            });

            // Out of bounds
            if (this.x < 0 || this.x > arena.offsetWidth || this.y < 0 || this.y > arena.offsetHeight) {
                this.destroy();
                return false;
            }
        }

        this.element.style.transform = `translate(${this.x}px, ${this.y}px)`;
        return true;
    }

    hit(enemy) {
        enemy.takeDamage(this.damage);
        if (this.slows) {
            enemy.speed = Math.max(0.4, enemy.speed * 0.7);
            enemy.element.style.filter = 'grayscale(0.5) brightness(0.8)';
            setTimeout(() => {
                if (enemy.element) {
                    enemy.speed = ENEMY_TYPES[enemy.typeKey].speed;
                    enemy.element.style.filter = 'none';
                }
            }, 2000);
        }
    }

    destroy() {
        this.element.remove();
        state.projectiles = state.projectiles.filter(p => p.id !== this.id);
    }
}

// ==========================================
// GAME ENGINE
// ==========================================

function gameLoop(currentTime) {
    if (!state.isGameStarted || state.isPaused || state.isGameOver) {
        requestAnimationFrame(gameLoop);
        return;
    }

    // Spawn enemies
    if (state.waveInProgress && state.currentWaveEnemies.length > 0) {
        const wave = WAVES[state.waveIndex];
        if (currentTime - state.lastEnemySpawnTime > wave.interval) {
            const nextEnemyKey = state.currentWaveEnemies.shift();
            // Random Y within path
            const pathY = arena.offsetHeight / 2 - 40 + (Math.random() * 40 - 20);
            const enemy = new Enemy(nextEnemyKey, pathY);
            state.enemies.push(enemy);
            state.lastEnemySpawnTime = currentTime;
        }
    }

    // Check wave complete
    if (state.waveInProgress && state.currentWaveEnemies.length === 0 && state.enemies.length === 0) {
        finishWave();
    }

    // Update entities
    state.enemies.forEach(e => e.update());
    state.towers.forEach(t => t.update(currentTime));
    state.projectiles.forEach(p => p.update());

    requestAnimationFrame(gameLoop);
}

// ==========================================
// ACTIONS & UI UPDATES
// ==========================================

function init() {
    createTowerMenu();
    updateUI();
    setupEventListeners();
    requestAnimationFrame(gameLoop);
}

function setupEventListeners() {
    document.getElementById('start-btn').onclick = startGame;
    document.getElementById('tutorial-btn').onclick = () => showTutorial(1);
    document.getElementById('next-tut-btn').onclick = nextTutorial;
    document.getElementById('skip-tut-btn').onclick = startGame;
    
    pauseBtn.onclick = () => {
        state.isPaused = !state.isPaused;
        pauseBtn.innerHTML = state.isPaused ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-pause"></i>';
        log(state.isPaused ? "Đã tạm dừng trò chơi." : "Tiếp tục tác chiến!");
    };

    restartBtn.onclick = () => {
        location.reload();
    };
}

function startGame() {
    state.isGameStarted = true;
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('tutorial-overlay').classList.add('hidden');
    
    log("Tư lệnh! Cuộc khủng hoảng đang bắt đầu. Hãy triển khai phòng thủ!", "accent-amber");
    setTimeout(startWave, 2000);
}

const TUTORIAL_DATA = [
    {
        title: "Nhận diện Khủng hoảng",
        text: "Các 'Tin tức tiêu cực' (Fake News, Scandal...) sẽ xuất hiện từ phía bên trái và di chuyển về phía trụ sở của bạn.",
        visual: "🚨 ➡️ 🏛️"
    },
    {
        title: "Bảo vệ Uy tín",
        text: "Đừng để tin tiêu cực chạm tới trụ sở HQ, nếu không Uy tín của công ty sẽ sụt giảm nghiêm trọng.",
        visual: "📉 🏛️ 💥"
    },
    {
        title: "Triển khai Tháp PR",
        text: "Chọn các Tháp PR bên dưới và đặt chúng lên màn hình để dập tắt các đợt tấn công. Mỗi tháp tốn Ngân sách PR để xây dựng.",
        visual: "💰 ➡️ 📢"
    },
    {
        title: "Chiến thuật PR",
        text: "Mỗi tháp có một ý nghĩa PR thực tế. Hãy đọc kỹ mô tả khi chọn tháp để đưa ra quyết định đúng đắn nhất!",
        visual: "🧠 📊 ⚖️"
    }
];

function showTutorial(step) {
    state.tutorialStep = step;
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('tutorial-overlay').classList.remove('hidden');
    
    const data = TUTORIAL_DATA[step - 1];
    document.getElementById('tutorial-step-num').textContent = `${step}/4`;
    document.getElementById('tutorial-title').textContent = data.title;
    document.getElementById('tutorial-text').textContent = data.text;
    document.getElementById('tutorial-visual').textContent = data.visual;
    
    document.getElementById('next-tut-btn').textContent = step === 4 ? "BẮT ĐẦU CHƠI" : "Tiếp theo";
}

function nextTutorial() {
    if (state.tutorialStep < 4) {
        showTutorial(state.tutorialStep + 1);
    } else {
        startGame();
    }
}

function createTowerMenu() {
    TOWER_TYPES.forEach(t => {
        const card = document.createElement('div');
        card.className = 'tower-card';
        card.innerHTML = `
            <div class="tower-icon-large">${t.icon}</div>
            <div class="tower-name">${t.name}</div>
            <div class="tower-cost">${t.cost} 💰</div>
        `;
        
        card.onclick = (e) => {
            e.stopPropagation();
            selectTower(t, card);
        };

        card.onmouseenter = () => {
            if (!state.selectedTower) {
                showTowerDetails(t);
                document.getElementById('info-panel').classList.remove('hidden');
                document.getElementById('sell-btn').classList.add('hidden');
            }
        };

        card.onmouseleave = () => {
            if (!state.selectedTower) {
                document.getElementById('info-panel').classList.add('hidden');
            }
        };

        towerPanel.appendChild(card);
    });
}

function showTowerDetails(tower) {
    document.getElementById('info-icon').textContent = tower.icon;
    document.getElementById('info-name').textContent = tower.name;
    document.getElementById('info-desc').textContent = tower.desc;
    document.getElementById('info-real').textContent = tower.realWorld;
    
    document.getElementById('stat-range').textContent = tower.range;
    document.getElementById('stat-speed').textContent = tower.cooldown / 1000;
    document.getElementById('stat-dmg').textContent = tower.damage;
    
    const limitContainer = document.getElementById('stat-limit-container');
    if (tower.limit) {
        limitContainer.classList.remove('hidden');
        document.getElementById('stat-limit').textContent = tower.limit;
    } else {
        limitContainer.classList.add('hidden');
    }
}

function selectTower(tower, element) {
    const infoPanel = document.getElementById('info-panel');
    document.querySelectorAll('.tower-card').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.placed-tower').forEach(el => el.classList.remove('active-tower'));
    
    if (state.selectedTower?.id === tower.id) {
        state.selectedTower = null;
        infoPanel.classList.add('hidden');
    } else {
        state.selectedTower = tower;
        element.classList.add('selected');
        
        // Populate and show info panel
        infoPanel.classList.remove('hidden');
        showTowerDetails(tower);
        
        // Hide sell button when selecting from build menu
        document.getElementById('sell-btn').classList.add('hidden');
    }
}

function showTowerOptions(towerInstance) {
    const infoPanel = document.getElementById('info-panel');
    const tower = towerInstance.type;
    
    // De-select build menu
    state.selectedTower = null;
    document.querySelectorAll('.tower-card').forEach(el => el.classList.remove('selected'));
    
    // Highlight this tower
    document.querySelectorAll('.placed-tower').forEach(el => el.classList.remove('active-tower'));
    towerInstance.element.classList.add('active-tower');
    
    infoPanel.classList.remove('hidden');
    document.getElementById('info-icon').textContent = tower.icon;
    document.getElementById('info-name').textContent = tower.name;
    document.getElementById('info-desc').textContent = tower.desc;
    document.getElementById('info-real').textContent = tower.realWorld;
    
    document.getElementById('stat-range').textContent = tower.range;
    document.getElementById('stat-speed').textContent = tower.cooldown / 1000;
    document.getElementById('stat-dmg').textContent = tower.damage;
    
    // Show sell button
    const sellBtn = document.getElementById('sell-btn');
    const refund = Math.floor(tower.cost * 0.5);
    sellBtn.classList.remove('hidden');
    sellBtn.innerHTML = `<i class="fa-solid fa-rotate-left"></i> Thu hồi (+${refund}💰)`;
    sellBtn.onclick = () => sellTower(towerInstance);
    
    const limitContainer = document.getElementById('stat-limit-container');
    limitContainer.classList.add('hidden'); // Hide limits in options view
}

function sellTower(towerInstance) {
    const refund = Math.floor(towerInstance.type.cost * 0.5);
    addMoney(refund);
    
    towerInstance.element.remove();
    state.towers = state.towers.filter(t => t.id !== towerInstance.id);
    
    document.getElementById('info-panel').classList.add('hidden');
    log(`Đã thu hồi ${towerInstance.type.name}. Hoàn lại ${refund}💰 để tái cấu trúc chiến dịch.`, "accent-dim");
}

arena.onclick = (e) => {
    if (!state.selectedTower) return;
    
    // Check budget
    if (state.money < state.selectedTower.cost) {
        log("Không đủ ngân sách PR!", "accent-red");
        return;
    }

    // Check limits
    if (state.selectedTower.limit) {
        const count = state.towers.filter(t => t.type.id === state.selectedTower.id).length;
        if (count >= state.selectedTower.limit) {
            log(`Giới hạn sử dụng: Tháp ${state.selectedTower.name} chỉ được dùng tối đa ${state.selectedTower.limit} lần!`, "accent-red");
            return;
        }
    }

    // Get click coordinates relative to arena
    const rect = arena.getBoundingClientRect();
    const x = e.clientX - rect.left - 30;
    const y = e.clientY - rect.top - 30;

    // Check if clicking on path (towers should be near path but not directly on it or restricted?)
    // For simplicity, let's just place anywhere for now but could add restriction
    
    const tower = new Tower(state.selectedTower, x, y);
    state.towers.push(tower);
    addMoney(-state.selectedTower.cost);
    
    // Reset selection after build
    state.selectedTower = null;
    document.querySelectorAll('.tower-card').forEach(el => el.classList.remove('selected'));
    document.getElementById('info-panel').classList.add('hidden');
};

function startWave() {
    if (state.waveIndex >= WAVES.length) return;
    
    state.waveInProgress = true;
    state.currentWaveEnemies = [...WAVES[state.waveIndex].enemies];
    log(`BẮT ĐẦU WAVE ${state.waveIndex + 1}: ${state.currentWaveEnemies.length} tin tức tiêu cực đang tới!`, "accent-red");
    updateUI();
}

function finishWave() {
    state.waveInProgress = false;
    log(`Wave ${state.waveIndex + 1} hoàn tất! Thưởng hoàn thành: +100💰`, "accent-green");
    addMoney(100);
    state.waveIndex++;
    
    if (state.waveIndex >= WAVES.length) {
        endGame(true);
    } else {
        updateUI();
        setTimeout(startWave, 5000); // 5s break between waves
    }
}

function damageReputation(amount, enemyTypeKey) {
    state.reputation -= amount;
    if (state.reputation <= 0) {
        state.reputation = 0;
        endGame(false);
    }
    
    const lesson = ENEMY_TYPES[enemyTypeKey].onHit;
    log(`[CẢNH BÁO] ${lesson} (-${amount}% Uy tín)`, 'accent-red');

    // Screen shake
    arena.classList.add('shake');
    setTimeout(() => arena.classList.remove('shake'), 500);
    
    updateUI();
}

function addMoney(amount) {
    state.money += amount;
    updateUI();
}

function updateUI() {
    moneyValue.textContent = `💰 ${state.money}`;
    repValue.textContent = `${Math.round(state.reputation)}%`;
    repBar.style.width = `${state.reputation}%`;
    
    // Update rep bar color
    repBar.className = 'progress-bar';
    if (state.reputation < 30) repBar.classList.add('critical');
    else if (state.reputation < 60) repBar.classList.add('warning');
    
    waveValue.textContent = `${state.waveIndex + 1} / ${WAVES.length}`;
}

function log(msg, colorClass = '') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${colorClass}`;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.innerHTML = `<span style="opacity: 0.5">[${time}]</span> ${msg}`;
    eventLog.prepend(entry);
    
    if (eventLog.children.length > 20) {
        eventLog.lastChild.remove();
    }
}

function endGame(win) {
    state.isGameOver = true;
    modal.classList.remove('hidden');
    
    const icon = document.getElementById('modal-icon');
    const title = document.getElementById('modal-title');
    const desc = document.getElementById('modal-desc');
    
    if (win) {
        icon.textContent = "🏆";
        title.textContent = "CHIẾN THẮNG!";
        desc.textContent = `Bạn đã bảo vệ thành công uy tín của công ty qua 8 đợt khủng hoảng. Uy tín còn lại: ${state.reputation}%`;
    } else {
        icon.textContent = "💥";
        title.textContent = "THẤT BẠI!";
        desc.textContent = "Uy tín công ty đã sụp đổ hoàn toàn. Khủng hoảng truyền thông đã giành chiến thắng.";
    }
}

// Start
init();
