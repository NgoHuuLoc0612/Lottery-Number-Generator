// UI Controller - Handles all UI interactions

class UIController {
    constructor() {
        this.modal = null;
        this.currentSimulator = null;
    }

    /**
     * Initialize all event listeners
     */
    init() {
        this.setupLotterySelection();
        this.setupMethodSelection();
        this.setupPhysicsControls();
        this.setupGenerateButton();
        this.setupResultsActions();
        this.setupThemeToggle();
        this.setupModal();
        this.setupCustomConfig();
        
        // Initialize statistics
        statsManager.initCharts();
        statsManager.updateAll();
    }

    /**
     * Setup lottery type selection
     */
    setupLotterySelection() {
        const buttons = document.querySelectorAll('.lottery-btn');
        
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all
                buttons.forEach(b => b.classList.remove('active'));
                
                // Add active to clicked
                btn.classList.add('active');
                
                // Update app state
                APP_STATE.currentLottery = btn.dataset.type;
                
                // Show/hide custom config
                const customConfig = document.getElementById('customConfig');
                if (btn.dataset.type === 'custom') {
                    customConfig.style.display = 'block';
                } else {
                    customConfig.style.display = 'none';
                }
                
                // Update statistics
                statsManager.updateAll();
            });
        });
    }

    /**
     * Setup method selection tabs
     */
    setupMethodSelection() {
        const tabs = document.querySelectorAll('.method-tab');
        const infos = document.querySelectorAll('.method-info');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remove active from all tabs
                tabs.forEach(t => t.classList.remove('active'));
                infos.forEach(i => i.classList.remove('active'));
                
                // Add active to clicked
                tab.classList.add('active');
                
                // Show corresponding info
                const method = tab.dataset.method;
                const info = document.getElementById(`${method}-info`);
                if (info) info.classList.add('active');
                
                // Update app state
                APP_STATE.currentMethod = method;
            });
        });
    }

    /**
     * Setup physics controls
     */
    setupPhysicsControls() {
        const turbulence = document.getElementById('turbulence');
        const pressure = document.getElementById('pressure');
        const weight = document.getElementById('weight');
        
        if (turbulence) {
            turbulence.addEventListener('input', (e) => {
                APP_STATE.physicsParams.turbulence = e.target.value;
                document.getElementById('turbulenceValue').textContent = e.target.value;
            });
        }
        
        if (pressure) {
            pressure.addEventListener('input', (e) => {
                APP_STATE.physicsParams.pressure = e.target.value;
                document.getElementById('pressureValue').textContent = e.target.value;
            });
        }
        
        if (weight) {
            weight.addEventListener('input', (e) => {
                APP_STATE.physicsParams.weightVariation = e.target.value;
                document.getElementById('weightValue').textContent = e.target.value;
            });
        }
    }

    /**
     * Setup generate button
     */
    setupGenerateButton() {
        const btn = document.getElementById('generateBtn');
        
        btn.addEventListener('click', async () => {
            await this.generateNumbers();
        });
    }

    /**
     * Setup custom configuration
     */
    setupCustomConfig() {
        const mainCount = document.getElementById('mainCount');
        const mainPool = document.getElementById('mainPool');
        const bonusCount = document.getElementById('bonusCount');
        const bonusPool = document.getElementById('bonusPool');
        
        const updateCustomConfig = () => {
            LOTTERY_CONFIGS.custom = {
                name: 'Custom',
                mainNumbers: parseInt(mainCount.value),
                mainPool: parseInt(mainPool.value),
                bonusNumbers: parseInt(bonusCount.value),
                bonusPool: parseInt(bonusPool.value),
                description: 'Custom configuration'
            };
        };
        
        [mainCount, mainPool, bonusCount, bonusPool].forEach(input => {
            if (input) {
                input.addEventListener('change', updateCustomConfig);
            }
        });
    }

    /**
     * Generate lottery numbers
     */
    async generateNumbers() {
        const btn = document.getElementById('generateBtn');
        const originalText = btn.innerHTML;
        
        try {
            // Disable button
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
            
            // Get configuration
            const config = LOTTERY_CONFIGS[APP_STATE.currentLottery];
            const method = APP_STATE.currentMethod;
            const ticketCount = parseInt(document.getElementById('ticketCount').value) || 1;
            const showAnimation = document.getElementById('showAnimation').checked;
            
            // Generate tickets
            const tickets = [];
            
            for (let i = 0; i < ticketCount; i++) {
                let mainNumbers, bonusNumbers = [];
                
                // Physical simulation
                if (method === 'physical' && showAnimation) {
                    const container = document.getElementById('simulationContainer');
                    const canvas = document.getElementById('ballCanvas');
                    container.style.display = 'block';
                    
                    // Clean up previous simulator
                    if (this.currentSimulator) {
                        this.currentSimulator.destroy();
                    }
                    
                    this.currentSimulator = new PhysicsSimulator(
                        canvas, 
                        config, 
                        APP_STATE.physicsParams
                    );
                    
                    mainNumbers = await this.currentSimulator.generateNumbers(config.mainNumbers);
                    
                    // Generate bonus numbers normally
                    if (config.bonusNumbers > 0) {
                        bonusNumbers = RNGEngine.generateCryptoNumbers(
                            config.bonusNumbers, 
                            config.bonusPool
                        );
                    }
                } else {
                    // Regular generation
                    mainNumbers = RNGEngine.generateNumbers(
                        method,
                        config.mainNumbers,
                        config.mainPool,
                        APP_STATE.currentLottery
                    );
                    
                    if (config.bonusNumbers > 0) {
                        bonusNumbers = RNGEngine.generateNumbers(
                            method,
                            config.bonusNumbers,
                            config.bonusPool,
                            APP_STATE.currentLottery
                        );
                    }
                }
                
                const ticket = {
                    id: Date.now() + i,
                    timestamp: new Date().toISOString(),
                    lotteryType: APP_STATE.currentLottery,
                    method: method,
                    mainNumbers: mainNumbers,
                    bonusNumbers: bonusNumbers,
                    config: config
                };
                
                tickets.push(ticket);
                
                // Add to statistics
                statsManager.addToStatistics(mainNumbers, APP_STATE.currentLottery);
                
                // Save to history
                storageManager.saveTicket(ticket);
            }
            
            // Display results
            this.displayResults(tickets);
            
            // Update statistics
            statsManager.updateAll();
            
            // Store in app state
            APP_STATE.generatedNumbers = tickets;
            
        } catch (error) {
            console.error('Error generating numbers:', error);
            alert('Error generating numbers. Please try again.');
        } finally {
            // Re-enable button
            btn.disabled = false;
            btn.innerHTML = originalText;
        }
    }

    /**
     * Display generated results
     */
    displayResults(tickets) {
        const section = document.getElementById('resultsSection');
        const container = document.getElementById('resultsContainer');
        
        container.innerHTML = '';
        
        tickets.forEach((ticket, index) => {
            const ticketDiv = document.createElement('div');
            ticketDiv.className = 'ticket animate__animated animate__fadeInUp';
            ticketDiv.style.animationDelay = `${index * 0.1}s`;
            
            const config = LOTTERY_CONFIGS[ticket.lotteryType];
            const analysis = statsManager.analyzeTicket(ticket.mainNumbers, config);
            
            ticketDiv.innerHTML = `
                <div class="ticket-header">
                    <strong>${config.name}</strong> - Ticket #${index + 1}
                    <small style="float: right; opacity: 0.8;">${new Date(ticket.timestamp).toLocaleTimeString()}</small>
                </div>
                <div class="numbers">
                    ${ticket.mainNumbers.map(n => `<div class="number">${n}</div>`).join('')}
                </div>
                ${ticket.bonusNumbers && ticket.bonusNumbers.length > 0 ? `
                    <div class="bonus-numbers">
                        <div class="bonus-label">Bonus Numbers</div>
                        <div class="numbers">
                            ${ticket.bonusNumbers.map(n => `<div class="number bonus">${n}</div>`).join('')}
                        </div>
                    </div>
                ` : ''}
                ${statsManager.formatAnalysis(analysis)}
            `;
            
            container.appendChild(ticketDiv);
        });
        
        section.style.display = 'block';
        section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    /**
     * Setup results actions
     */
    setupResultsActions() {
        const saveBtn = document.getElementById('saveBtn');
        const shareBtn = document.getElementById('shareBtn');
        const printBtn = document.getElementById('printBtn');
        const historyBtn = document.getElementById('historyBtn');
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                storageManager.exportHistory();
            });
        }
        
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                if (APP_STATE.generatedNumbers.length > 0) {
                    storageManager.shareTicket(APP_STATE.generatedNumbers[0]);
                }
            });
        }
        
        if (printBtn) {
            printBtn.addEventListener('click', () => {
                if (APP_STATE.generatedNumbers.length > 0) {
                    storageManager.printTicket(APP_STATE.generatedNumbers[0]);
                }
            });
        }
        
        if (historyBtn) {
            historyBtn.addEventListener('click', () => {
                this.showHistory();
            });
        }
    }

    /**
     * Setup theme toggle
     */
    setupThemeToggle() {
        const btn = document.getElementById('themeToggle');
        const icon = btn.querySelector('i');
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        
        btn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            
            // Update charts
            if (statsManager.frequencyChart) {
                statsManager.createFrequencyChart();
                statsManager.createDistributionChart();
            }
        });
    }

    /**
     * Setup modal
     */
    setupModal() {
        this.modal = document.getElementById('historyModal');
        const closeBtn = this.modal.querySelector('.close');
        
        closeBtn.addEventListener('click', () => {
            this.modal.style.display = 'none';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.modal.style.display = 'none';
            }
        });
        
        const clearBtn = document.getElementById('clearHistoryBtn');
        clearBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all history?')) {
                storageManager.clearHistory();
                this.showHistory();
            }
        });
    }

    /**
     * Show history modal
     */
    showHistory() {
        const history = storageManager.getHistory();
        const container = document.getElementById('historyList');
        
        if (history.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #94a3b8;">No history yet. Generate some numbers first!</p>';
        } else {
            container.innerHTML = history.map(entry => {
                const config = LOTTERY_CONFIGS[entry.lotteryType];
                const date = new Date(entry.timestamp);
                
                return `
                    <div class="history-item">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <strong>${config.name}</strong>
                            <small>${date.toLocaleDateString()} ${date.toLocaleTimeString()}</small>
                        </div>
                        <div>Main: ${entry.mainNumbers.join(', ')}</div>
                        ${entry.bonusNumbers && entry.bonusNumbers.length > 0 ? 
                            `<div>Bonus: ${entry.bonusNumbers.join(', ')}</div>` : ''}
                        <small style="color: #94a3b8;">Method: ${GENERATION_METHODS[entry.method]}</small>
                    </div>
                `;
            }).join('');
        }
        
        this.modal.style.display = 'block';
    }
}

// Export instance
const uiController = new UIController();