import { getTowerStats, getTowerInfo } from './towerConfig.js';

export class Enemy {
    constructor(x, y, wave, tier = 1) {
        this.x = x;
        this.y = y;
        this.tier = tier;
        this.pathIndex = 0;
        this.reachedEnd = false;

        // Tier-based scaling
        this.radius = 20 + (tier * 5);
        this.maxHp = 10 + (wave * 5) + (tier * 15);
        this.hp = this.maxHp;
        this.baseSpeed = (0.025 + (wave * 0.0025)) * (1 + tier * 0.1);
        this.speed = this.baseSpeed;
        this.reward = 0; // No money reward (only quiz gives money)
        this.scoreReward = 10 * tier;

        // Status effects
        this.slowTimer = 0;
        this.slowAmount = 0;
        this.freezeTimer = 0;
        this.dotStacks = []; // [{dps, timer, maxTimer}, ...]

        // Animation
        this.wobbleTime = 0;
        this.hitFlash = 0;
    }

    update(deltaTime, path) {
        if (this.reachedEnd) return;

        // Handle Freeze (stops movement completely)
        if (this.freezeTimer > 0) {
            this.freezeTimer -= deltaTime;
            this.speed = 0;
        }
        // Handle Slow
        else if (this.slowTimer > 0) {
            this.slowTimer -= deltaTime;
            this.speed = this.baseSpeed * (1 - this.slowAmount);
        } else {
            this.speed = this.baseSpeed;
            this.slowAmount = 0;
        }

        // Update DOT stacks
        for (let i = this.dotStacks.length - 1; i >= 0; i--) {
            const dot = this.dotStacks[i];
            dot.timer -= deltaTime;

            // Apply damage
            const dotDamage = (dot.dps * deltaTime) / 1000;
            this.hp -= dotDamage;

            // Remove expired DOT
            if (dot.timer <= 0) {
                this.dotStacks.splice(i, 1);
            }
        }

        // Hit flash decay
        if (this.hitFlash > 0) {
            this.hitFlash -= deltaTime;
        }

        // Animation
        this.wobbleTime += deltaTime * 0.01;

        const target = path[this.pathIndex + 1];
        if (!target) {
            this.reachedEnd = true;
            return;
        }

        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 10) {
            this.pathIndex++;
            if (this.pathIndex >= path.length - 1) {
                this.reachedEnd = true;
            }
        } else if (this.speed > 0) {
            const moveDist = this.speed * deltaTime;
            this.x += (dx / dist) * moveDist;
            this.y += (dy / dist) * moveDist;
        }
    }

    draw(ctx, img) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Wobble Animation
        const wobble = Math.sin(this.wobbleTime) * 0.2;
        ctx.rotate(wobble);

        // Tier Color Filter
        if (this.tier === 2) {
            ctx.filter = 'hue-rotate(200deg)';
        } else if (this.tier === 3) {
            ctx.filter = 'hue-rotate(280deg) brightness(0.8)';
        } else if (this.tier === 4) {
            ctx.filter = 'hue-rotate(90deg) brightness(0.6) saturate(200%)';
        }

        // Hit flash effect
        if (this.hitFlash > 0) {
            ctx.filter = (ctx.filter || '') + ' brightness(1.5)';
        }

        if (img && img.complete && img.naturalWidth !== 0) {
            ctx.drawImage(img, -this.radius, -this.radius, this.radius * 2, this.radius * 2);
        } else {
            ctx.fillStyle = '#ff6b6b';
            ctx.beginPath();
            ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();

        // Freeze effect (ice block)
        if (this.freezeTimer > 0) {
            ctx.fillStyle = 'rgba(150, 220, 255, 0.7)';
            ctx.strokeStyle = 'rgba(100, 200, 255, 0.9)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.rect(this.x - this.radius - 5, this.y - this.radius - 5,
                (this.radius + 5) * 2, (this.radius + 5) * 2);
            ctx.fill();
            ctx.stroke();
        }
        // Ice spikes (slowed)
        else if (this.slowTimer > 0) {
            ctx.fillStyle = 'rgba(0, 255, 255, 0.6)';
            for (let i = 0; i < 5; i++) {
                const angle = (Math.PI * 2 / 5) * i + this.wobbleTime;
                const sx = this.x + Math.cos(angle) * this.radius;
                const sy = this.y + Math.sin(angle) * this.radius;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + Math.cos(angle) * 10, sy + Math.sin(angle) * 10);
                ctx.lineTo(sx + Math.cos(angle + 0.5) * 5, sy + Math.sin(angle + 0.5) * 5);
                ctx.fill();
            }
        }

        // Poison bubbles (DOT)
        if (this.dotStacks.length > 0) {
            ctx.fillStyle = 'rgba(100, 255, 100, 0.5)';
            ctx.strokeStyle = 'rgba(150, 50, 200, 0.7)';
            ctx.lineWidth = 1;
            for (let i = 0; i < Math.min(this.dotStacks.length, 4); i++) {
                const angle = (Math.PI * 2 / 4) * i + this.wobbleTime * 2;
                const bx = this.x + Math.cos(angle) * (this.radius + 8);
                const by = this.y + Math.sin(angle) * (this.radius + 8);
                ctx.beginPath();
                ctx.arc(bx, by, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
        }

        // HP Bar
        const hpPct = this.hp / this.maxHp;
        ctx.fillStyle = 'rgba(100, 0, 0, 0.7)';
        ctx.fillRect(this.x - 20, this.y - this.radius - 10, 40, 6);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x - 20, this.y - this.radius - 10, 40 * hpPct, 6);
    }

    takeDamage(amount) {
        this.hp -= amount;
        this.hitFlash = 200; // Flash for 200ms
    }

    // Check if enemy has any debuffs (for synergy bonus)
    isDebuffed() {
        return this.slowTimer > 0 || this.freezeTimer > 0 || this.dotStacks.length > 0;
    }

    applySlow(percent, duration) {
        this.slowAmount = Math.max(this.slowAmount, percent);
        this.slowTimer = Math.max(this.slowTimer, duration);
    }

    applyFreeze(duration) {
        this.freezeTimer = duration;
    }

    applyDOT(dps, duration, maxStacks) {
        // Check if we can add more stacks
        if (this.dotStacks.length < maxStacks) {
            this.dotStacks.push({
                dps: dps,
                timer: duration,
                maxTimer: duration
            });
        } else {
            // Refresh existing stack
            const oldest = this.dotStacks[0];
            oldest.timer = duration;
        }
    }
}

export class Tower {
    constructor(x, y, type, assets, level = 1) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.level = level;
        this.radius = 40;
        this.cooldown = 0;
        this.assets = assets;

        // Load stats from config
        this.updateStats();
    }

    updateStats() {
        const stats = getTowerStats(this.type, this.level);
        if (!stats) {
            console.error(`Failed to get stats for ${this.type} level ${this.level}`);
            return;
        }

        this.stats = stats;
        this.damage = stats.damage;
        this.fireRate = stats.fireRate;
        this.range = stats.range;

        // Load appropriate image
        const imgKey = `tower_${this.type}${this.level}`;
        this.img = this.assets[imgKey];
    }

    upgrade() {
        if (this.level >= 3) return false;
        if (!this.stats.upgradeCost) return false;

        this.level++;
        this.updateStats();
        return true;
    }

    update(deltaTime, enemies, projectiles) {
        if (this.cooldown > 0) this.cooldown -= deltaTime;

        if (this.cooldown <= 0) {
            // Find target
            let target = null;

            if (this.type === 'sniper') {
                // Sniper targets furthest enemy in range
                let maxDist = 0;
                for (const e of enemies) {
                    const dist = Math.hypot(e.x - this.x, e.y - this.y);
                    if (dist <= this.range && dist > maxDist) {
                        maxDist = dist;
                        target = e;
                    }
                }
            } else {
                // Others target first in range
                target = enemies.find(e => Math.hypot(e.x - this.x, e.y - this.y) <= this.range);
            }

            if (target) {
                this.shoot(target, projectiles);
                this.cooldown = this.fireRate;
            }
        }
    }

    shoot(target, projectiles) {
        projectiles.push(new Projectile(
            this.x, this.y, target, this.damage, this.type, this.stats, this.assets
        ));
    }

    draw(ctx) {
        // Draw tower image
        if (this.img && this.img.complete && this.img.naturalWidth !== 0) {
            ctx.drawImage(this.img, this.x - 40, this.y - 40, 80, 80);
        } else {
            // Fallback
            ctx.fillStyle = this.type === 'archer' ? '#8B4513' :
                this.type === 'ice' ? '#4DB8FF' :
                    this.type === 'bomb' ? '#555' :
                        this.type === 'sniper' ? '#666' :
                            '#9370DB';
            ctx.fillRect(this.x - 30, this.y - 30, 60, 60);
        }

        // Draw level badge
        if (this.level > 1) {
            const badgeImg = this.assets[`level_badge_${this.level}`];
            if (badgeImg && badgeImg.complete) {
                ctx.drawImage(badgeImg, this.x + 15, this.y - 35, 24, 24);
            } else {
                // Fallback badge
                ctx.fillStyle = this.level === 2 ? '#FFD700' : '#E0E0E0';
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(this.x + 25, this.y - 25, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#000';
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(this.level, this.x + 25, this.y - 25);
            }
        }
    }
}

export class Projectile {
    constructor(x, y, target, damage, type, stats, assets) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.targetX = target.x;
        this.targetY = target.y;
        this.damage = damage;
        this.type = type;
        this.stats = stats;
        this.assets = assets;
        this.speed = 0.8;
        this.radius = 8;
        this.active = true;
        this.pierceRemaining = stats.pierce || 0;

        // Load projectile sprite
        const spriteKey = `projectile_${type}`;
        this.sprite = assets[spriteKey];
    }

    update(deltaTime) {
        // Track moving target
        if (this.target && this.target.hp > 0 && !this.target.reachedEnd) {
            this.targetX = this.target.x;
            this.targetY = this.target.y;
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);

        const moveDist = this.speed * deltaTime;
        if (dist < moveDist) {
            this.x = this.targetX;
            this.y = this.targetY;
        } else {
            this.x += (dx / dist) * moveDist;
            this.y += (dy / dist) * moveDist;
        }
    }

    draw(ctx) {
        if (this.sprite && this.sprite.complete && this.sprite.naturalWidth !== 0) {
            // Calculate rotation angle
            const angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(angle + Math.PI / 2);
            ctx.drawImage(this.sprite, -16, -16, 32, 32);
            ctx.restore();
        } else {
            // Fallback shapes
            ctx.beginPath();
            if (this.type === 'archer') {
                ctx.fillStyle = '#8B4513';
                ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
            } else if (this.type === 'ice') {
                ctx.fillStyle = '#4DB8FF';
                ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
            } else if (this.type === 'bomb') {
                ctx.fillStyle = '#000';
                ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
            } else if (this.type === 'sniper') {
                ctx.fillStyle = '#FFD700';
                ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
            } else if (this.type === 'poison') {
                ctx.fillStyle = '#00FF00';
                ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
            }
            ctx.fill();
        }
    }
}
