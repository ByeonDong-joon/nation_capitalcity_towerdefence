// Tower Configuration System
// 5 tower types × 3 levels with balanced stats

export const TOWER_CONFIG = {
    archer: {
        name: '궁수',
        icon: '🏹',
        description: '기본 단일 타겟 DPS',
        levels: [
            {
                cost: 50,  // Reduced from 60 (early game tower)
                damage: 10,
                fireRate: 800, // 1.25/s
                range: 180, // 3.0 tiles
                upgradeCost: 60
            },
            {
                cost: 110,
                damage: 14,
                fireRate: 750, // 1.33/s
                range: 192,
                upgradeCost: 90
            },
            {
                cost: 200,
                damage: 18,
                fireRate: 700, // 1.43/s
                range: 210,
                upgradeCost: null
            }
        ]
    },

    ice: {
        name: '얼음',
        icon: '❄️',
        description: '광역 슬로우 및 데미지',
        levels: [
            {
                cost: 100,  // Increased from 80 (too powerful)
                damage: 12,  // Increased from 6
                fireRate: 1000,
                range: 192, // 3.2 tiles
                splashRadius: 96,  // 1.6 tiles - AOE damage
                maxTargets: 6,     // Can hit up to 6 enemies
                slowPercent: 0.35,
                slowDuration: 1200,
                freezeChance: 0,
                upgradeCost: 90
            },
            {
                cost: 170,
                damage: 18,  // Increased from 8
                fireRate: 900,
                range: 204, // 3.4 tiles
                splashRadius: 108, // 1.8 tiles - larger AOE
                maxTargets: 8,
                slowPercent: 0.45,
                slowDuration: 1300,
                freezeChance: 0,
                upgradeCost: 130
            },
            {
                cost: 300,
                damage: 26,  // Increased from 11
                fireRate: 800,
                range: 216, // 3.6 tiles
                splashRadius: 120, // 2.0 tiles - even larger AOE
                maxTargets: 10,
                slowPercent: 0.55,
                slowDuration: 1400,
                freezeChance: 0.10, // 10% chance to freeze for 400ms
                freezeDuration: 400,
                upgradeCost: null
            }
        ]
    },

    bomb: {
        name: '폭탄',
        icon: '💣',
        description: '초광역 공격 (낮은 데미지)',
        levels: [
            {
                cost: 110,
                damage: 7,   // Increased from 5 (+40%)
                fireRate: 1667,
                range: 180,
                splashRadius: 216,
                maxTargets: 10,
                upgradeCost: 140
            },
            {
                cost: 250,
                damage: 10,  // Increased from 7 (+43%)
                fireRate: 1538,
                range: 186,
                splashRadius: 252,
                maxTargets: 12,
                upgradeCost: 190
            },
            {
                cost: 440,
                damage: 14,  // Increased from 10 (+40%)
                fireRate: 1429,
                range: 192,
                splashRadius: 288,
                maxTargets: 15,
                upgradeCost: null
            }
        ]
    },

    sniper: {
        name: '저격',
        icon: '🎯',
        description: '장거리 고데미지',
        levels: [
            {
                cost: 120,
                damage: 45,
                fireRate: 2857, // ~0.35/s
                range: 360, // 6.0 tiles
                critChance: 0.10,
                critMultiplier: 2.0,
                pierce: 0,
                upgradeCost: 160
            },
            {
                cost: 280,
                damage: 62,
                fireRate: 2632, // ~0.38/s
                range: 372, // 6.2 tiles
                critChance: 0.12,
                critMultiplier: 2.0,
                pierce: 0,
                upgradeCost: 220
            },
            {
                cost: 500,
                damage: 85,
                fireRate: 2500, // 0.4/s
                range: 390, // 6.5 tiles
                critChance: 0.15,
                critMultiplier: 2.0,
                pierce: 1, // Can hit 2 enemies
                upgradeCost: null
            }
        ]
    },

    poison: {
        name: '독',
        icon: '☠️',
        description: '지속 피해 (DOT) + 전염',
        levels: [
            {
                cost: 90,
                damage: 5,
                fireRate: 1000,
                range: 198, // 3.3 tiles
                dotDps: 4,
                dotDuration: 3000,
                maxStacks: 3,
                poisonSpreadRadius: 60,  // 1 tile - poison spreads to nearby enemies
                poisonSpreadCount: 2,    // spreads to 2 nearby enemies
                upgradeCost: 110
            },
            {
                cost: 200,
                damage: 7,
                fireRate: 950,
                range: 210, // 3.5 tiles
                dotDps: 6,
                dotDuration: 3000,
                maxStacks: 3,
                poisonSpreadRadius: 72,  // 1.2 tiles
                poisonSpreadCount: 3,    // spreads to 3 nearby enemies
                upgradeCost: 160
            },
            {
                cost: 360,
                damage: 9,
                fireRate: 900,
                range: 222, // 3.7 tiles
                dotDps: 8,
                dotDuration: 3000,
                maxStacks: 4, // Can stack more
                poisonSpreadRadius: 84,  // 1.4 tiles
                poisonSpreadCount: 4,    // spreads to 4 nearby enemies
                upgradeCost: null
            }
        ]
    }
};

// Get stats for a specific tower type and level
export function getTowerStats(type, level) {
    if (!TOWER_CONFIG[type]) {
        console.error(`Unknown tower type: ${type}`);
        return null;
    }

    const stats = TOWER_CONFIG[type].levels[level - 1];
    if (!stats) {
        console.error(`Invalid level ${level} for tower type ${type}`);
        return null;
    }

    return { ...stats, type, level };
}

// Get tower display info
export function getTowerInfo(type) {
    return TOWER_CONFIG[type] || null;
}

// Get all tower types
export function getAllTowerTypes() {
    return Object.keys(TOWER_CONFIG);
}
