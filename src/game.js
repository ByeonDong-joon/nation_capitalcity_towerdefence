import { Enemy, Tower, Projectile } from './entities.js';
import { QuizSystem } from './quiz.js';
import { getTowerStats, getTowerInfo, getAllTowerTypes } from './towerConfig.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;

        this.lastTime = 0;
        this.isRunning = true;
        this.isPaused = false;

        // Game State
        this.money = 50;  // Start with less money to encourage quiz solving
        this.score = 0;
        this.lives = 15;  // Increased for elementary students
        this.wave = 1;
        this.enemies = [];
        this.towers = [];
        this.projectiles = [];
        this.explosions = [];

        // Grid System - 21x16 tiles
        this.tileSize = 60;
        this.cols = 21;
        this.rows = 16;

        // Castle at Bottom Center
        this.castle = {
            x: 10 * this.tileSize + this.tileSize / 2,
            y: 14 * this.tileSize + this.tileSize / 2,
            radius: 50
        };

        // Generate Symmetrical Paths
        this.generatePaths();

        // Assets
        this.assets = {};
        this.loadAssets();

        // Systems
        this.quizSystem = new QuizSystem(this);

        // Input
        this.selectedTowerType = null;
        this.selectedTower = null;  // Currently selected tower for upgrade/info
        this.setupInputs();

        // Spawning
        this.waveTimer = 0;
        this.waveDuration = 40000;
        this.spawnTimer = 0;

        // Message Display System
        this.message = null;
        this.messageTimer = 0;
    }

    generatePaths() {
        // Define left path (will be mirrored for right)
        const leftPathTiles = [
            [0, 3],   // Start from left edge
            [6, 3],   // Move right
            [6, 9],   // Move down
            [10, 9],  // Move to center
            [10, 14]  // Castle
        ];

        // Center path (straight down)
        const centerPathTiles = [
            [10, 0],  // Start from top center
            [10, 14]  // Castle
        ];

        // Generate right path by mirroring left path
        const mirrorX = (x) => (this.cols - 1) - x;
        const rightPathTiles = leftPathTiles.map(([x, y]) => [mirrorX(x), y]);

        // Convert tile coordinates to pixel coordinates
        this.paths = {
            left: this.tileArrayToPath(leftPathTiles),
            center: this.tileArrayToPath(centerPathTiles),
            right: this.tileArrayToPath(rightPathTiles)
        };

        // Verify symmetry (debug)
        console.log('Path verification:');
        console.log('Left path tiles:', leftPathTiles);
        console.log('Right path tiles:', rightPathTiles);
        console.log('Symmetry check:',
            leftPathTiles.every((tile, i) =>
                tile[1] === rightPathTiles[i][1] &&
                tile[0] + rightPathTiles[i][0] === this.cols - 1
            ) ? '✓ Perfect symmetry' : '✗ Asymmetrical');
    }

    tileArrayToPath(tiles) {
        return tiles.map(([col, row]) => ({
            x: col * this.tileSize + this.tileSize / 2,
            y: row * this.tileSize + this.tileSize / 2
        }));
    }

    loadAssets() {
        const load = (src, removeWhite = false) => {
            const img = new Image();
            img.src = src;
            if (removeWhite) {
                const processed = new Image();
                img.onload = () => {
                    const c = document.createElement('canvas');
                    c.width = img.width;
                    c.height = img.height;
                    const ctx = c.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    const imageData = ctx.getImageData(0, 0, c.width, c.height);
                    const data = imageData.data;
                    for (let i = 0; i < data.length; i += 4) {
                        const r = data[i];
                        const g = data[i + 1];
                        const b = data[i + 2];
                        if ((r > 240 && g > 240 && b > 240) || (r > 240 && g < 50 && b > 240)) {
                            data[i + 3] = 0;
                        }
                    }
                    ctx.putImageData(imageData, 0, 0);
                    processed.src = c.toDataURL();
                };
                return processed;
            }
            return img;
        };

        // Background and enemies
        this.assets.grass = load('assets/resize_grass.png');
        this.assets.enemy = load('assets/resize_enemy.png', true);

        // Tower images - simplified names
        // Archer towers
        this.assets.tower_archer1 = load('assets/resize_tower_archer1.png', true);
        this.assets.tower_archer2 = load('assets/resize_tower_archer2.png', true);
        this.assets.tower_archer3 = load('assets/resize_tower_archer3.png', true);

        // Ice towers
        this.assets.tower_ice1 = load('assets/resize_tower_ice1.png', true);
        this.assets.tower_ice2 = load('assets/resize_tower_ice2.png', true);
        this.assets.tower_ice3 = load('assets/resize_tower_ice3.png', true);

        // Bomb towers
        this.assets.tower_bomb1 = load('assets/resize_tower_bomb1.png', true);
        this.assets.tower_bomb2 = load('assets/resize_tower_bomb2.png', true);
        this.assets.tower_bomb3 = load('assets/resize_tower_bomb3.png', true);

        // Sniper towers
        this.assets.tower_sniper1 = load('assets/resize_tower_sniper1.png', true);
        this.assets.tower_sniper2 = load('assets/resize_tower_sniper2.png', true);
        this.assets.tower_sniper3 = load('assets/resize_tower_sniper3.png', true);

        // Poison towers
        this.assets.tower_poison1 = load('assets/resize_tower_poison1.png', true);
        this.assets.tower_poison2 = load('assets/resize_tower_poison2.png', true);
        this.assets.tower_poison3 = load('assets/resize_tower_poison3.png', true);

        // Projectile sprites
        this.assets.projectile_archer = load('assets/resize_projectile_arrow.png', true);
        this.assets.projectile_ice = load('assets/resize_projectile_ice.png', true);
        this.assets.projectile_bomb = load('assets/resize_projectile_bomb.png', true);
        this.assets.projectile_sniper = load('assets/resize_projectile_sniper.png', true);
        this.assets.projectile_poison = load('assets/resize_projectile_poison.png', true);

        // Effect sprites
        this.assets.effect_explosion = load('assets/resize_sprite-explosion.png', true);
        this.assets.effect_poison_cloud = load('assets/resize_Poison Cloud AOE.png', true);
        this.assets.effect_ice_burst = load('assets/resize_sprite_status_frozen.png', true);
        this.assets.level_badge_2 = load('assets/resize_badge_level2.png', true);
        this.assets.level_badge_3 = load('assets/resize_badge_level3.png', true);
    }

    start() {
        this.quizSystem.startQuiz();
        requestAnimationFrame(this.loop.bind(this));
        this.updateHUD();
        this.updateTowerInfo();
    }

    setupInputs() {
        window.selectTower = (type) => {
            this.selectedTowerType = type;
            this.selectedTower = null; // Deselect any selected tower
            this.updateTowerInfo();
            document.querySelectorAll('.tower-btn').forEach(btn => btn.classList.remove('selected'));
            if (type) {
                const btn = document.querySelector(`.tower-btn[data-type="${type}"]`);
                if (btn) btn.classList.add('selected');
            }
        };

        // Add upgrade handler
        this.handleUpgrade = () => {
            if (!this.selectedTower) return;

            const upgradeCost = this.selectedTower.stats.upgradeCost;
            if (!upgradeCost) {
                this.showMessage('이미 최대 레벨입니다');
                return;
            }

            if (this.money >= upgradeCost) {
                this.money -= upgradeCost;
                this.selectedTower.upgrade();
                this.updateHUD();
                this.showMessage(`${getTowerInfo(this.selectedTower.type).name} 타워 업그레이드!`);
            } else {
                this.showMessage('돈이 부족합니다');
            }
        };

        // Add sell handler
        this.handleSell = () => {
            if (!this.selectedTower) return;

            // Sell for 50% of total cost
            const sellValue = Math.floor(this.selectedTower.stats.cost * 0.5);
            this.money += sellValue;

            const index = this.towers.indexOf(this.selectedTower);
            if (index > -1) {
                this.towers.splice(index, 1);
            }

            this.selectedTower = null;
            this.towerButtons = null;
            this.updateHUD();
            this.showMessage(`타워 판매: +$${sellValue}`);
        };

        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;

            const mouseX = (e.clientX - rect.left) * scaleX;
            const mouseY = (e.clientY - rect.top) * scaleY;

            console.log('Canvas clicked:', mouseX, mouseY); // Debug

            // Check if clicking on upgrade/sell buttons (if tower is selected)
            if (this.selectedTower && this.towerButtons) {
                // Check upgrade button
                if (this.towerButtons.upgradeBtn &&
                    mouseX >= this.towerButtons.upgradeBtn.x &&
                    mouseX <= this.towerButtons.upgradeBtn.x + this.towerButtons.upgradeBtn.width &&
                    mouseY >= this.towerButtons.upgradeBtn.y &&
                    mouseY <= this.towerButtons.upgradeBtn.y + this.towerButtons.upgradeBtn.height) {
                    // Upgrade button clicked
                    this.handleUpgrade();
                    return;
                }

                // Check sell button
                if (this.towerButtons.sellBtn &&
                    mouseX >= this.towerButtons.sellBtn.x &&
                    mouseX <= this.towerButtons.sellBtn.x + this.towerButtons.sellBtn.width &&
                    mouseY >= this.towerButtons.sellBtn.y &&
                    mouseY <= this.towerButtons.sellBtn.y + this.towerButtons.sellBtn.height) {
                    // Sell button clicked
                    this.handleSell();
                    return;
                }
            }

            // Check if clicking on existing tower (increased radius for easier clicking)
            const clickedTower = this.towers.find(t => {
                const distance = Math.hypot(t.x - mouseX, t.y - mouseY);
                console.log(`Tower at (${t.x}, ${t.y}), distance: ${distance}`); // Debug
                return distance < 50; // Increased from 40 to 50 for easier clicking
            });

            if (clickedTower) {
                // Select tower
                console.log('Tower selected!', clickedTower.type, clickedTower.level); // Debug
                this.selectedTower = clickedTower;
                this.selectedTowerType = null;
                // Deselect tower building buttons
                document.querySelectorAll('.tower-btn').forEach(btn => btn.classList.remove('selected'));
            } else if (this.selectedTowerType) {
                // Place new tower
                const col = Math.floor(mouseX / this.tileSize);
                const row = Math.floor(mouseY / this.tileSize);
                const x = col * this.tileSize + this.tileSize / 2;
                const y = row * this.tileSize + this.tileSize / 2;

                this.tryPlaceTower(x, y);
            } else {
                // Deselect
                console.log('Deselecting tower'); // Debug
                this.selectedTower = null;
                this.towerButtons = null;
            }
        });
    }

    tryPlaceTower(x, y) {
        const stats = getTowerStats(this.selectedTowerType, 1);
        if (!stats) return;

        const cost = stats.cost;
        if (this.money >= cost) {
            const occupied = this.towers.some(t => t.x === x && t.y === y);
            const onPath = this.isOnPath(x, y);

            if (!occupied && !onPath) {
                this.money -= cost;
                this.towers.push(new Tower(x, y, this.selectedTowerType, this.assets, 1));
                this.updateHUD();
                this.selectedTowerType = null;
                window.selectTower(null);
            } else if (onPath) {
                this.showMessage('길 위에는 지을 수 없습니다');
            }
        } else {
            this.showMessage('돈이 부족합니다');
        }
    }

    isOnPath(x, y) {
        const tolerance = 25;
        for (const pathKey in this.paths) {
            const path = this.paths[pathKey];
            for (let i = 0; i < path.length - 1; i++) {
                const p1 = path[i];
                const p2 = path[i + 1];
                if (this.isPointOnSegment(x, y, p1.x, p1.y, p2.x, p2.y, tolerance)) {
                    return true;
                }
            }
        }
        return false;
    }

    isPointOnSegment(px, py, ax, ay, bx, by, tolerance) {
        if (px < Math.min(ax, bx) - tolerance || px > Math.max(ax, bx) + tolerance ||
            py < Math.min(ay, by) - tolerance || py > Math.max(ay, by) + tolerance) {
            return false;
        }

        if (Math.abs(ax - bx) < tolerance) {
            return Math.abs(px - ax) < tolerance;
        }

        if (Math.abs(ay - by) < tolerance) {
            return Math.abs(py - ay) < tolerance;
        }

        return false;
    }

    showMessage(text) {
        this.message = text;
        this.messageTimer = 2000;
    }

    loop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        if (!this.isPaused) {
            this.update(deltaTime);
        }
        this.draw();

        requestAnimationFrame(this.loop.bind(this));
    }

    update(deltaTime) {
        if (this.messageTimer > 0) {
            this.messageTimer -= deltaTime;
            if (this.messageTimer <= 0) {
                this.message = null;
            }
        }

        this.waveTimer += deltaTime;
        if (this.waveTimer >= this.waveDuration) {
            this.wave++;
            this.waveTimer = 0;
            this.updateHUD();
            this.showMessage(`Wave ${this.wave} 시작!`);
        }

        this.spawnTimer += deltaTime;
        const currentInterval = Math.max(500, 2000 - (this.wave * 100));

        if (this.spawnTimer > currentInterval) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }

        this.enemies.forEach(e => e.update(deltaTime, e.path));
        this.towers.forEach(t => t.update(deltaTime, this.enemies, this.projectiles));
        this.projectiles.forEach(p => p.update(deltaTime));

        // Limit explosions to prevent performance issues
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            this.explosions[i].life -= deltaTime;
            if (this.explosions[i].life <= 0) {
                this.explosions.splice(i, 1);
            }
        }

        // Hard limit on explosion count for performance
        if (this.explosions.length > 50) {
            this.explosions = this.explosions.slice(-50);
        }

        // Hard limit on projectile count for performance
        if (this.projectiles.length > 100) {
            this.projectiles = this.projectiles.slice(-100);
        }

        // Projectile collision (optimized with early exit)
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            if (!p.active) {
                this.projectiles.splice(i, 1);
                continue;
            }

            let hit = false;
            // Early exit for non-AOE projectiles
            const isAOE = p.type === 'bomb' || p.type === 'ice';

            for (const e of this.enemies) {
                const dist = Math.hypot(p.x - e.x, p.y - e.y);
                if (dist < e.radius + p.radius) {
                    // Handle different tower types

                    // Archer - basic single target with synergy bonus
                    if (p.type === 'archer') {
                        let damage = p.damage;
                        // Synergy: +25% damage if enemy is debuffed
                        if (e.isDebuffed()) {
                            damage *= 1.25;
                        }
                        e.takeDamage(damage);

                    } else if (p.type === 'bomb') {
                        // Splash damage with distance-based falloff and synergy bonus
                        let targetsHit = 0;
                        const maxTargets = p.stats.maxTargets || 10;
                        const splashRadius = p.stats.splashRadius || 216;

                        this.enemies.forEach(enemy => {
                            if (targetsHit < maxTargets) {
                                const distance = Math.hypot(enemy.x - p.x, enemy.y - p.y);
                                if (distance < splashRadius) {
                                    // Distance-based damage: 100% at center, 30% at edge
                                    const damagePercent = 1 - (distance / splashRadius) * 0.7;
                                    let actualDamage = p.damage * damagePercent;

                                    // Synergy: +25% damage if enemy is debuffed
                                    if (enemy.isDebuffed()) {
                                        actualDamage *= 1.25;
                                    }

                                    enemy.takeDamage(actualDamage);
                                    targetsHit++;
                                }
                            }
                        });

                        this.explosions.push({
                            x: p.x, y: p.y,
                            life: 200, maxLife: 200,  // Reduced from 300 for performance
                            radius: splashRadius,
                            type: 'bomb'
                        });

                    } else if (p.type === 'ice') {
                        // Ice tower now has AOE splash damage + slow
                        let targetsHit = 0;
                        const maxTargets = p.stats.maxTargets || 6;
                        const splashRadius = p.stats.splashRadius || 96;

                        this.enemies.forEach(enemy => {
                            if (targetsHit < maxTargets &&
                                Math.hypot(enemy.x - p.x, enemy.y - p.y) < splashRadius) {
                                enemy.takeDamage(p.damage);
                                enemy.applySlow(p.stats.slowPercent, p.stats.slowDuration);
                                targetsHit++;

                                // Level 3 ice can freeze
                                if (p.stats.freezeChance && Math.random() < p.stats.freezeChance) {
                                    enemy.applyFreeze(p.stats.freezeDuration);
                                }
                            }
                        });

                        this.explosions.push({
                            x: p.x, y: p.y,
                            life: 200, maxLife: 200,  // Reduced from 300
                            radius: splashRadius,
                            type: 'ice'
                        });

                    } else if (p.type === 'poison') {
                        e.takeDamage(p.damage);
                        e.applyDOT(p.stats.dotDps, p.stats.dotDuration, p.stats.maxStacks);

                        // Poison spread effect - chains to nearby enemies
                        if (p.stats.poisonSpreadRadius && p.stats.poisonSpreadCount) {
                            const spreadRadius = p.stats.poisonSpreadRadius;
                            const spreadCount = p.stats.poisonSpreadCount;
                            let spreadsApplied = 0;

                            // Find nearby enemies to spread poison to
                            this.enemies.forEach(nearbyEnemy => {
                                if (spreadsApplied < spreadCount &&
                                    nearbyEnemy !== e &&
                                    Math.hypot(nearbyEnemy.x - e.x, nearbyEnemy.y - e.y) < spreadRadius) {
                                    // Apply poison to nearby enemy (50% of original DOT damage)
                                    nearbyEnemy.applyDOT(p.stats.dotDps * 0.5, p.stats.dotDuration, p.stats.maxStacks);
                                    spreadsApplied++;
                                }
                            });
                        }

                        this.explosions.push({
                            x: p.x, y: p.y,
                            life: 250, maxLife: 250,  // Reduced from 400
                            radius: p.stats.poisonSpreadRadius || 25,
                            type: 'poison'
                        });

                    } else if (p.type === 'sniper') {
                        let damage = p.damage;

                        // Crit chance
                        const isCrit = p.stats.critChance && Math.random() < p.stats.critChance;
                        if (isCrit) {
                            damage *= 2;
                            this.explosions.push({
                                x: e.x, y: e.y,
                                life: 300, maxLife: 300,
                                radius: 20,
                                type: 'crit'
                            });
                        }

                        // Synergy: +25% damage if enemy is debuffed
                        if (e.isDebuffed()) {
                            damage *= 1.25;
                        }

                        e.takeDamage(damage);

                        // Pierce through (if applicable)
                        if (p.stats.pierceCount && p.stats.pierceCount > 0) {
                            let pierced = 0;
                            this.enemies.forEach(other => {
                                if (other !== e && pierced < p.stats.pierceCount &&
                                    Math.hypot(other.x - e.x, other.y - e.y) < 120) {
                                    let pierceDamage = damage * 0.5;
                                    // Synergy applies to pierce too
                                    if (other.isDebuffed()) {
                                        pierceDamage *= 1.25;
                                    }
                                    other.takeDamage(pierceDamage);
                                    pierced++;
                                }
                            });
                        }
                    }

                    p.active = false;
                    this.projectiles.splice(i, 1);
                    hit = true;
                    break;
                }
            }
        }

        // Enemy cleanup
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            if (e.reachedEnd) {
                this.lives--;
                this.enemies.splice(i, 1);
                this.updateHUD();
                if (this.lives <= 0) this.gameOver();
            } else if (e.hp <= 0) {
                this.money += e.reward;
                this.score += e.scoreReward;
                this.enemies.splice(i, 1);
                this.updateHUD();
            }
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Background
        if (this.assets.grass) {
            const pattern = this.ctx.createPattern(this.assets.grass, 'repeat');
            this.ctx.fillStyle = pattern;
            this.ctx.fillRect(0, 0, this.width, this.height);
        } else {
            this.ctx.fillStyle = '#e2f0cb';
            this.ctx.fillRect(0, 0, this.width, this.height);
        }

        // Grid
        this.ctx.strokeStyle = 'rgba(0,0,0,0.05)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        for (let x = 0; x <= this.width; x += this.tileSize) {
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
        }
        for (let y = 0; y <= this.height; y += this.tileSize) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
        }
        this.ctx.stroke();

        // Paths
        this.ctx.strokeStyle = '#e6c2a1';
        this.ctx.lineWidth = 60;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.beginPath();
        Object.values(this.paths).forEach(path => {
            this.ctx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) {
                this.ctx.lineTo(path[i].x, path[i].y);
            }
        });
        this.ctx.stroke();

        // Castle
        this.drawCastle();

        // Game entities
        this.towers.forEach(t => t.draw(this.ctx));

        // Range indicator for selected tower
        if (this.selectedTower) {
            this.ctx.strokeStyle = 'rgba(100, 200, 255, 0.4)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(this.selectedTower.x, this.selectedTower.y, this.selectedTower.range, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        this.enemies.forEach(e => e.draw(this.ctx, this.assets.enemy));
        this.projectiles.forEach(p => p.draw(this.ctx));

        // Explosions/Effects
        this.explosions.forEach(exp => {
            const alpha = exp.life / exp.maxLife;

            if (exp.type === 'bomb') {
                const img = this.assets.effect_explosion;
                if (img && img.complete) {
                    this.ctx.save();
                    this.ctx.globalAlpha = alpha;
                    this.ctx.drawImage(img, exp.x - exp.radius, exp.y - exp.radius,
                        exp.radius * 2, exp.radius * 2);
                    this.ctx.restore();
                } else {
                    this.ctx.fillStyle = `rgba(255, 100, 0, ${alpha})`;
                    this.ctx.beginPath();
                    this.ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            } else if (exp.type === 'poison') {
                const img = this.assets.effect_poison_cloud;
                if (img && img.complete) {
                    this.ctx.save();
                    this.ctx.globalAlpha = alpha;
                    this.ctx.drawImage(img, exp.x - exp.radius, exp.y - exp.radius,
                        exp.radius * 2, exp.radius * 2);
                    this.ctx.restore();
                } else {
                    this.ctx.fillStyle = `rgba(100, 255, 100, ${alpha * 0.6})`;
                    this.ctx.beginPath();
                    this.ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            } else if (exp.type === 'ice') {
                const img = this.assets.effect_ice_burst;
                if (img && img.complete) {
                    this.ctx.save();
                    this.ctx.globalAlpha = alpha;
                    this.ctx.drawImage(img, exp.x - exp.radius, exp.y - exp.radius,
                        exp.radius * 2, exp.radius * 2);
                    this.ctx.restore();
                } else {
                    this.ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
                    this.ctx.beginPath();
                    this.ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            } else if (exp.type === 'crit') {
                // Crit flash
                this.ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
                this.ctx.font = 'bold 20px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('CRIT!', exp.x, exp.y - 10);
            }
        });

        // Draw tower selection UI on canvas
        if (this.selectedTower) {
            const tower = this.selectedTower;
            const info = getTowerInfo(tower.type);
            const stats = tower.stats;

            // Position buttons above the tower
            const btnWidth = 120;
            const btnHeight = 35;
            const btnSpacing = 10;
            const btnY = tower.y - 120;

            // Store button positions for click detection
            this.towerButtons = {};

            // Background panel
            const panelWidth = btnWidth * 2 + btnSpacing + 20;
            const panelHeight = 80;
            const panelX = tower.x - panelWidth / 2;
            const panelY = btnY - 35;

            this.ctx.save();
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.roundRect(panelX, panelY, panelWidth, panelHeight, 10);
            this.ctx.fill();
            this.ctx.stroke();

            // Tower name
            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 16px "Nunito", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`${info.icon} ${info.name} Lv.${tower.level}`, tower.x, btnY - 10);

            // Upgrade button
            if (stats.upgradeCost) {
                const upgradeBtnX = tower.x - btnWidth - btnSpacing / 2;
                this.towerButtons.upgradeBtn = {
                    x: upgradeBtnX,
                    y: btnY,
                    width: btnWidth,
                    height: btnHeight
                };

                const canAfford = this.money >= stats.upgradeCost;
                this.ctx.fillStyle = canAfford ? '#4ecdc4' : '#777';
                this.ctx.strokeStyle = canAfford ? '#44a39d' : '#555';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.roundRect(upgradeBtnX, btnY, btnWidth, btnHeight, 8);
                this.ctx.fill();
                this.ctx.stroke();

                this.ctx.fillStyle = 'white';
                this.ctx.font = 'bold 14px "Nunito", sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(`업그레이드`, upgradeBtnX + btnWidth / 2, btnY + 15);
                this.ctx.font = '12px "Nunito", sans-serif';
                this.ctx.fillText(`$${stats.upgradeCost}`, upgradeBtnX + btnWidth / 2, btnY + 30);
            }

            // Sell button
            const sellBtnX = tower.x + btnSpacing / 2;
            const sellValue = Math.floor(stats.cost * 0.5);
            this.towerButtons.sellBtn = {
                x: sellBtnX,
                y: btnY,
                width: btnWidth,
                height: btnHeight
            };

            this.ctx.fillStyle = '#ff6b6b';
            this.ctx.strokeStyle = '#ff8e8e';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.roundRect(sellBtnX, btnY, btnWidth, btnHeight, 8);
            this.ctx.fill();
            this.ctx.stroke();

            this.ctx.fillStyle = 'white';
            this.ctx.font = 'bold 14px "Nunito", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('판매', sellBtnX + btnWidth / 2, btnY + 15);
            this.ctx.font = '12px "Nunito", sans-serif';
            this.ctx.fillText(`$${sellValue}`, sellBtnX + btnWidth / 2, btnY + 30);

            this.ctx.restore();
        }

        // Message display
        if (this.message) {
            const alpha = Math.min(1, this.messageTimer / 500);
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = 'rgba(255, 100, 100, 0.95)';
            this.ctx.strokeStyle = 'rgba(200, 0, 0, 0.8)';
            this.ctx.lineWidth = 3;
            this.ctx.font = 'bold 24px "Nunito", sans-serif';
            const textWidth = this.ctx.measureText(this.message).width;
            const x = this.width - textWidth - 30;
            const y = 20;
            this.ctx.fillRect(x - 15, y - 5, textWidth + 30, 40);
            this.ctx.strokeRect(x - 15, y - 5, textWidth + 30, 40);
            this.ctx.fillStyle = 'white';
            this.ctx.fillText(this.message, x, y + 22);
            this.ctx.restore();
        }
    }

    drawCastle() {
        this.ctx.save();
        this.ctx.translate(this.castle.x, this.castle.y);

        // Shadow
        this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
        this.ctx.beginPath();
        this.ctx.ellipse(0, 40, 90, 40, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Main Keep
        this.ctx.fillStyle = '#95a5a6';
        this.ctx.fillRect(-60, -40, 120, 80);

        // Towers
        const drawTower = (tx, ty) => {
            this.ctx.fillStyle = '#7f8c8d';
            this.ctx.fillRect(tx - 20, ty - 60, 40, 100);
            this.ctx.fillStyle = '#3498db';
            this.ctx.beginPath();
            this.ctx.moveTo(tx - 25, ty - 60);
            this.ctx.lineTo(tx + 25, ty - 60);
            this.ctx.lineTo(tx, ty - 100);
            this.ctx.fill();
            this.ctx.strokeStyle = '#e74c3c';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(tx, ty - 100);
            this.ctx.lineTo(tx, ty - 120);
            this.ctx.stroke();
            this.ctx.fillStyle = '#e74c3c';
            this.ctx.beginPath();
            this.ctx.moveTo(tx, ty - 120);
            this.ctx.lineTo(tx + 15, ty - 115);
            this.ctx.lineTo(tx, ty - 110);
            this.ctx.fill();
        };

        drawTower(-60, 0);
        drawTower(60, 0);
        drawTower(0, -20);

        // Gate
        this.ctx.fillStyle = '#5d4037';
        this.ctx.beginPath();
        this.ctx.arc(0, 40, 30, Math.PI, 0);
        this.ctx.fill();

        this.ctx.restore();
    }

    spawnEnemy() {
        let activePaths = [];
        let tier = 1;

        if (this.wave === 1) {
            activePaths = ['center'];
        } else if (this.wave === 2) {
            activePaths = ['left', 'right'];
        } else if (this.wave === 3) {
            activePaths = ['left', 'center', 'right'];
        } else if (this.wave === 4) {
            activePaths = ['left', 'center', 'right'];
            tier = Math.random() < 0.33 ? 2 : 1;
        } else if (this.wave === 5) {
            activePaths = ['left', 'center', 'right'];
            tier = Math.random() < 0.66 ? 2 : 1;
        } else if (this.wave === 6) {
            activePaths = ['left', 'center', 'right'];
            tier = 2;
        } else if (this.wave === 7) {
            activePaths = ['left', 'center', 'right'];
            tier = Math.random() < 0.33 ? 3 : 2;
        } else if (this.wave >= 8) {
            activePaths = ['left', 'center', 'right'];
            const roll = Math.random();
            if (this.wave >= 9 && roll < 0.4) tier = 4;
            else if (roll < 0.5) tier = 3;
            else tier = 2;
        }

        const pathKey = activePaths[Math.floor(Math.random() * activePaths.length)];
        const path = this.paths[pathKey];

        const enemy = new Enemy(path[0].x, path[0].y, this.wave, tier);
        enemy.path = path;
        this.enemies.push(enemy);
    }

    updateHUD() {
        document.getElementById('lives').innerText = this.lives;
        document.getElementById('money').innerText = this.money;
        document.getElementById('score').innerText = this.score;
        document.getElementById('wave').innerText = this.wave;
    }

    updateTowerInfo() {
        // Tower info is now displayed on canvas, not in sidebar panel
        // This function is kept for compatibility but does nothing
        return;
    }

    gameOver() {
        this.isPaused = true;
        document.getElementById('final-wave').innerText = this.wave;
        document.getElementById('game-over-modal').classList.remove('hidden');
    }
}
