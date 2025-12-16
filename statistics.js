// Statistics and Chart Management

class StatisticsManager {
    constructor() {
        this.frequencyChart = null;
        this.distributionChart = null;
    }

    /**
     * Initialize charts
     */
    initCharts() {
        this.createFrequencyChart();
        this.createDistributionChart();
    }

    /**
     * Create frequency chart
     */
    createFrequencyChart() {
        const canvas = document.getElementById('frequencyChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const lotteryType = APP_STATE.currentLottery;
        const frequencies = HISTORICAL_DATA[lotteryType]?.frequencies || {};
        
        const labels = Object.keys(frequencies).slice(0, 20);
        const data = labels.map(key => frequencies[key]);

        if (this.frequencyChart) {
            this.frequencyChart.destroy();
        }

        this.frequencyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Draw Frequency',
                    data: data,
                    backgroundColor: CHART_COLORS.primary,
                    borderColor: CHART_COLORS.primary,
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'Top 20 Most Frequent Numbers'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Times Drawn'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Number'
                        }
                    }
                }
            }
        });
    }

    /**
     * Create distribution chart
     */
    createDistributionChart() {
        const canvas = document.getElementById('distributionChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const lotteryType = APP_STATE.currentLottery;
        const config = LOTTERY_CONFIGS[lotteryType];
        const pool = config.mainPool;

        // Calculate distribution ranges
        const third = Math.floor(pool / 3);
        const frequencies = HISTORICAL_DATA[lotteryType]?.frequencies || {};
        
        let low = 0, mid = 0, high = 0;
        for (let i = 1; i <= pool; i++) {
            const freq = frequencies[i] || 50;
            if (i <= third) low += freq;
            else if (i <= third * 2) mid += freq;
            else high += freq;
        }

        if (this.distributionChart) {
            this.distributionChart.destroy();
        }

        this.distributionChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Low (1-' + third + ')', 'Mid (' + (third + 1) + '-' + (third * 2) + ')', 'High (' + (third * 2 + 1) + '-' + pool + ')'],
                datasets: [{
                    data: [low, mid, high],
                    backgroundColor: [
                        CHART_COLORS.success,
                        CHART_COLORS.warning,
                        CHART_COLORS.danger
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    title: {
                        display: true,
                        text: 'Number Range Distribution'
                    }
                }
            }
        });
    }

    /**
     * Update hot numbers display
     */
    updateHotNumbers() {
        const container = document.getElementById('hotNumbers');
        if (!container) return;

        const lotteryType = APP_STATE.currentLottery;
        const hotNumbers = NumberAnalyzer.getHotNumbers(lotteryType, 10);

        container.innerHTML = '';
        hotNumbers.forEach(num => {
            const div = document.createElement('div');
            div.className = 'hot-number';
            div.textContent = num;
            div.title = 'Drawn frequently';
            container.appendChild(div);
        });
    }

    /**
     * Update cold numbers display
     */
    updateColdNumbers() {
        const container = document.getElementById('coldNumbers');
        if (!container) return;

        const lotteryType = APP_STATE.currentLottery;
        const coldNumbers = NumberAnalyzer.getColdNumbers(lotteryType, 10);

        container.innerHTML = '';
        coldNumbers.forEach(num => {
            const div = document.createElement('div');
            div.className = 'cold-number';
            div.textContent = num;
            div.title = 'Rarely drawn';
            container.appendChild(div);
        });
    }

    /**
     * Update all statistics
     */
    updateAll() {
        this.createFrequencyChart();
        this.createDistributionChart();
        this.updateHotNumbers();
        this.updateColdNumbers();
    }

    /**
     * Add generated numbers to statistics
     */
    addToStatistics(numbers, lotteryType) {
        if (!HISTORICAL_DATA[lotteryType]) {
            HISTORICAL_DATA[lotteryType] = {
                frequencies: {},
                lastDrawn: {}
            };
        }

        const data = HISTORICAL_DATA[lotteryType];
        
        numbers.forEach(num => {
            // Update frequency
            data.frequencies[num] = (data.frequencies[num] || 50) + 1;
            
            // Update last drawn
            data.lastDrawn[num] = 0;
        });

        // Increment days for all other numbers
        const config = LOTTERY_CONFIGS[lotteryType];
        for (let i = 1; i <= config.mainPool; i++) {
            if (!numbers.includes(i)) {
                data.lastDrawn[i] = (data.lastDrawn[i] || 0) + 1;
            }
        }
    }

    /**
     * Analyze generated ticket
     */
    analyzeTicket(numbers, config) {
        const analysis = {
            sum: NumberAnalyzer.sum(numbers),
            hasSequential: NumberAnalyzer.hasSequential(numbers),
            distribution: NumberAnalyzer.distribution(numbers, config.mainPool),
            oddEven: NumberAnalyzer.oddEvenRatio(numbers)
        };

        return analysis;
    }

    /**
     * Format analysis for display
     */
    formatAnalysis(analysis) {
        return `
            <div class="ticket-analysis">
                <div class="analysis-item">
                    <span class="label">Sum:</span>
                    <span class="value">${analysis.sum}</span>
                </div>
                <div class="analysis-item">
                    <span class="label">Distribution:</span>
                    <span class="value">Low: ${analysis.distribution.low}, Mid: ${analysis.distribution.mid}, High: ${analysis.distribution.high}</span>
                </div>
                <div class="analysis-item">
                    <span class="label">Odd/Even:</span>
                    <span class="value">${analysis.oddEven.odd}/${analysis.oddEven.even}</span>
                </div>
                <div class="analysis-item">
                    <span class="label">Sequential:</span>
                    <span class="value">${analysis.hasSequential ? 'Yes' : 'No'}</span>
                </div>
            </div>
        `;
    }
}

// Export instance
const statsManager = new StatisticsManager();