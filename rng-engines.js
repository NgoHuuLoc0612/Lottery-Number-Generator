// Random Number Generation Engines

class RNGEngine {
    /**
     * Cryptographic Random Number Generator using Web Crypto API
     */
    static cryptoRNG(min, max) {
        const range = max - min + 1;
        const bytesNeeded = Math.ceil(Math.log2(range) / 8);
        const randomBytes = new Uint8Array(bytesNeeded);
        const maxValue = Math.pow(256, bytesNeeded);
        const maxValidValue = Math.floor(maxValue / range) * range;
        
        let randomValue;
        do {
            crypto.getRandomValues(randomBytes);
            randomValue = 0;
            for (let i = 0; i < bytesNeeded; i++) {
                randomValue = randomValue * 256 + randomBytes[i];
            }
        } while (randomValue >= maxValidValue);
        
        return min + (randomValue % range);
    }

    /**
     * Generate unique numbers using cryptographic RNG
     */
    static generateCryptoNumbers(count, pool) {
        const numbers = new Set();
        while (numbers.size < count) {
            numbers.add(this.cryptoRNG(1, pool));
        }
        return Array.from(numbers).sort((a, b) => a - b);
    }

    /**
     * Quantum Superposition Simulation
     * Simulates quantum state collapse for random selection
     */
    static quantumRNG(min, max) {
        // Simulate quantum superposition with multiple probability amplitudes
        const numStates = max - min + 1;
        const amplitudes = new Array(numStates).fill(0).map(() => {
            const real = Math.random() * 2 - 1;
            const imag = Math.random() * 2 - 1;
            return { real, imag };
        });
        
        // Normalize amplitudes
        const totalProb = amplitudes.reduce((sum, amp) => 
            sum + (amp.real * amp.real + amp.imag * amp.imag), 0);
        const normFactor = Math.sqrt(totalProb);
        
        amplitudes.forEach(amp => {
            amp.real /= normFactor;
            amp.imag /= normFactor;
        });
        
        // Simulate measurement (collapse)
        let random = Math.random();
        let cumulative = 0;
        
        for (let i = 0; i < numStates; i++) {
            const probability = amplitudes[i].real * amplitudes[i].real + 
                              amplitudes[i].imag * amplitudes[i].imag;
            cumulative += probability;
            if (random <= cumulative) {
                return min + i;
            }
        }
        
        return max; // Fallback
    }

    /**
     * Generate numbers using quantum simulation
     */
    static generateQuantumNumbers(count, pool) {
        const numbers = new Set();
        while (numbers.size < count) {
            numbers.add(this.quantumRNG(1, pool));
        }
        return Array.from(numbers).sort((a, b) => a - b);
    }

    /**
     * Statistical Analysis RNG
     * Uses historical frequency data for weighted selection
     */
    static statisticalRNG(pool, lotteryType) {
        const frequencies = HISTORICAL_DATA[lotteryType]?.frequencies || {};
        const weights = [];
        let totalWeight = 0;
        
        for (let i = 1; i <= pool; i++) {
            const weight = frequencies[i] || 50;
            weights.push(weight);
            totalWeight += weight;
        }
        
        const random = Math.random() * totalWeight;
        let cumulative = 0;
        
        for (let i = 0; i < weights.length; i++) {
            cumulative += weights[i];
            if (random <= cumulative) {
                return i + 1;
            }
        }
        
        return pool;
    }

    /**
     * Generate numbers using statistical analysis
     */
    static generateStatisticalNumbers(count, pool, lotteryType) {
        const numbers = new Set();
        while (numbers.size < count) {
            numbers.add(this.statisticalRNG(pool, lotteryType));
        }
        return Array.from(numbers).sort((a, b) => a - b);
    }

    /**
     * Hot/Cold Number Analysis
     * Prioritizes frequently drawn (hot) or rarely drawn (cold) numbers
     */
    static hotColdRNG(pool, lotteryType, preferHot = true) {
        const frequencies = HISTORICAL_DATA[lotteryType]?.frequencies || {};
        const lastDrawn = HISTORICAL_DATA[lotteryType]?.lastDrawn || {};
        
        // Calculate scores based on frequency and recency
        const scores = [];
        for (let i = 1; i <= pool; i++) {
            const freq = frequencies[i] || 50;
            const recency = lastDrawn[i] || 180;
            
            // Hot numbers: high frequency, recent draws
            // Cold numbers: low frequency, old draws
            const score = preferHot ? 
                (freq * 0.7 + (365 - recency) * 0.3) : 
                ((150 - freq) * 0.7 + recency * 0.3);
            
            scores.push({ number: i, score });
        }
        
        // Sort by score and select with weighted randomness
        scores.sort((a, b) => b.score - a.score);
        
        // Weighted selection from top candidates
        const topCandidates = scores.slice(0, Math.floor(pool * 0.6));
        const weights = topCandidates.map(s => s.score);
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        
        const random = Math.random() * totalWeight;
        let cumulative = 0;
        
        for (let i = 0; i < topCandidates.length; i++) {
            cumulative += weights[i];
            if (random <= cumulative) {
                return topCandidates[i].number;
            }
        }
        
        return topCandidates[0].number;
    }

    /**
     * Generate numbers using hot/cold analysis
     */
    static generateHotColdNumbers(count, pool, lotteryType) {
        const numbers = new Set();
        const preferHot = Math.random() > 0.5; // Randomly choose hot or cold strategy
        
        while (numbers.size < count) {
            numbers.add(this.hotColdRNG(pool, lotteryType, preferHot));
        }
        
        return Array.from(numbers).sort((a, b) => a - b);
    }

    /**
     * Master generation function
     */
    static generateNumbers(method, count, pool, lotteryType) {
        switch (method) {
            case 'crypto':
                return this.generateCryptoNumbers(count, pool);
            case 'quantum':
                return this.generateQuantumNumbers(count, pool);
            case 'statistical':
                return this.generateStatisticalNumbers(count, pool, lotteryType);
            case 'hot-cold':
                return this.generateHotColdNumbers(count, pool, lotteryType);
            default:
                return this.generateCryptoNumbers(count, pool);
        }
    }
}

// Utility functions for number analysis
class NumberAnalyzer {
    /**
     * Calculate sum of numbers
     */
    static sum(numbers) {
        return numbers.reduce((a, b) => a + b, 0);
    }

    /**
     * Check if numbers follow sequential pattern
     */
    static hasSequential(numbers) {
        for (let i = 0; i < numbers.length - 1; i++) {
            if (numbers[i + 1] - numbers[i] === 1) {
                return true;
            }
        }
        return false;
    }

    /**
     * Calculate number distribution (low, mid, high)
     */
    static distribution(numbers, pool) {
        const third = pool / 3;
        let low = 0, mid = 0, high = 0;
        
        numbers.forEach(n => {
            if (n <= third) low++;
            else if (n <= third * 2) mid++;
            else high++;
        });
        
        return { low, mid, high };
    }

    /**
     * Check for odd/even balance
     */
    static oddEvenRatio(numbers) {
        const odd = numbers.filter(n => n % 2 === 1).length;
        const even = numbers.length - odd;
        return { odd, even };
    }

    /**
     * Get hot numbers from historical data
     */
    static getHotNumbers(lotteryType, count = 10) {
        const frequencies = HISTORICAL_DATA[lotteryType]?.frequencies || {};
        const sorted = Object.entries(frequencies)
            .sort((a, b) => b[1] - a[1])
            .slice(0, count);
        return sorted.map(([num]) => parseInt(num));
    }

    /**
     * Get cold numbers from historical data
     */
    static getColdNumbers(lotteryType, count = 10) {
        const frequencies = HISTORICAL_DATA[lotteryType]?.frequencies || {};
        const sorted = Object.entries(frequencies)
            .sort((a, b) => a[1] - b[1])
            .slice(0, count);
        return sorted.map(([num]) => parseInt(num));
    }
}