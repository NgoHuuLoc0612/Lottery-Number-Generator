// Lottery Configuration
const LOTTERY_CONFIGS = {
    powerball: {
        name: 'Powerball',
        mainNumbers: 5,
        mainPool: 69,
        bonusNumbers: 1,
        bonusPool: 26,
        description: 'US Powerball Lottery'
    },
    megamillions: {
        name: 'Mega Millions',
        mainNumbers: 5,
        mainPool: 70,
        bonusNumbers: 1,
        bonusPool: 25,
        description: 'US Mega Millions Lottery'
    },
    euromillions: {
        name: 'EuroMillions',
        mainNumbers: 5,
        mainPool: 50,
        bonusNumbers: 2,
        bonusPool: 12,
        description: 'European EuroMillions Lottery'
    },
    eurojackpot: {
        name: 'EuroJackpot',
        mainNumbers: 5,
        mainPool: 50,
        bonusNumbers: 2,
        bonusPool: 12,
        description: 'European EuroJackpot Lottery'
    },
    lotto649: {
        name: 'Lotto 6/49',
        mainNumbers: 6,
        mainPool: 49,
        bonusNumbers: 0,
        bonusPool: 0,
        description: 'Classic 6/49 Lottery'
    },
    custom: {
        name: 'Custom',
        mainNumbers: 6,
        mainPool: 49,
        bonusNumbers: 0,
        bonusPool: 0,
        description: 'Custom configuration'
    }
};

// Physics Constants
const PHYSICS_CONSTANTS = {
    GRAVITY: 9.81,
    AIR_DENSITY: 1.225, // kg/m³ at sea level
    BALL_RADIUS: 0.02, // 20mm
    BALL_MASS: 0.003, // 3 grams
    DRAG_COEFFICIENT: 0.47, // sphere
    RESTITUTION: 0.8, // bounciness
    FRICTION: 0.15
};

// Statistical data (simulated historical frequencies)
const HISTORICAL_DATA = {
    powerball: {
        frequencies: {},
        lastDrawn: {}
    },
    megamillions: {
        frequencies: {},
        lastDrawn: {}
    },
    euromillions: {
        frequencies: {},
        lastDrawn: {}
    }
};

// Initialize historical data with random frequencies
function initializeHistoricalData() {
    for (const lottery in HISTORICAL_DATA) {
        const config = LOTTERY_CONFIGS[lottery];
        if (config) {
            // Main numbers
            for (let i = 1; i <= config.mainPool; i++) {
                HISTORICAL_DATA[lottery].frequencies[i] = Math.floor(Math.random() * 100) + 50;
                HISTORICAL_DATA[lottery].lastDrawn[i] = Math.floor(Math.random() * 365);
            }
        }
    }
}

// Global Application State
const APP_STATE = {
    currentLottery: 'powerball',
    currentMethod: 'crypto',
    generatedNumbers: [],
    physicsParams: {
        turbulence: 50,
        pressure: 1013,
        weightVariation: 5
    }
};

// Generation Methods
const GENERATION_METHODS = {
    crypto: 'Cryptographic Random Number Generator',
    quantum: 'Quantum Superposition Simulation',
    physical: 'Physical Ball Simulation',
    statistical: 'Statistical Pattern Analysis',
    'hot-cold': 'Hot/Cold Number Analysis'
};

// Chart Colors
const CHART_COLORS = {
    primary: 'rgba(99, 102, 241, 0.8)',
    secondary: 'rgba(139, 92, 246, 0.8)',
    success: 'rgba(16, 185, 129, 0.8)',
    warning: 'rgba(245, 158, 11, 0.8)',
    danger: 'rgba(239, 68, 68, 0.8)',
    info: 'rgba(59, 130, 246, 0.8)'
};

// Initialize on load
initializeHistoricalData();