// Main Application Entry Point

/**
 * Initialize application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎲Lottery Generator initialized');
    
    // Initialize UI Controller
    uiController.init();
    
    // Add welcome animation
    addWelcomeAnimation();
    
    // Setup keyboard shortcuts
    setupKeyboardShortcuts();
    
    // Check for saved settings
    loadSavedSettings();
    
    // Show tips
    showRandomTip();
});

/**
 * Add welcome animation
 */
function addWelcomeAnimation() {
    const header = document.querySelector('.header');
    const sections = document.querySelectorAll('section');
    
    if (header) {
        header.classList.add('animate__animated', 'animate__fadeInDown');
    }
    
    sections.forEach((section, index) => {
        section.classList.add('animate__animated', 'animate__fadeInUp');
        section.style.animationDelay = `${index * 0.1}s`;
    });
}

/**
 * Setup keyboard shortcuts
 */
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + G: Generate numbers
        if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
            e.preventDefault();
            document.getElementById('generateBtn').click();
        }
        
        // Ctrl/Cmd + H: Show history
        if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
            e.preventDefault();
            uiController.showHistory();
        }
        
        // Ctrl/Cmd + S: Save/Export
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            storageManager.exportHistory();
        }
        
        // Escape: Close modal
        if (e.key === 'Escape') {
            const modal = document.getElementById('historyModal');
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
            }
        }
    });
}

/**
 * Load saved settings
 */
function loadSavedSettings() {
    const settings = storageManager.loadSettings();
    
    if (settings) {
        // Restore lottery type
        if (settings.lotteryType) {
            APP_STATE.currentLottery = settings.lotteryType;
            const btn = document.querySelector(`[data-type="${settings.lotteryType}"]`);
            if (btn) {
                btn.click();
            }
        }
        
        // Restore method
        if (settings.method) {
            APP_STATE.currentMethod = settings.method;
            const tab = document.querySelector(`[data-method="${settings.method}"]`);
            if (tab) {
                tab.click();
            }
        }
        
        // Restore options
        if (settings.ticketCount) {
            document.getElementById('ticketCount').value = settings.ticketCount;
        }
        
        if (settings.showAnimation !== undefined) {
            document.getElementById('showAnimation').checked = settings.showAnimation;
        }
    }
}

/**
 * Save current settings
 */
function saveCurrentSettings() {
    const settings = {
        lotteryType: APP_STATE.currentLottery,
        method: APP_STATE.currentMethod,
        ticketCount: document.getElementById('ticketCount').value,
        showAnimation: document.getElementById('showAnimation').checked,
        physicsParams: APP_STATE.physicsParams
    };
    
    storageManager.saveSettings(settings);
}

/**
 * Show random tip
 */
function showRandomTip() {
    const tips = [
        "💡 Tip: Try different generation methods to explore various randomization techniques!",
        "💡 Tip: Physical Ball Simulation uses real physics equations for authentic randomness.",
        "💡 Tip: Hot/Cold analysis shows which numbers are drawn most and least frequently.",
        "💡 Tip: Press Ctrl/Cmd + G to quickly generate numbers.",
        "💡 Tip: You can export your history and share your lucky numbers!",
        "💡 Tip: Cryptographic RNG provides the most secure random generation.",
        "💡 Tip: Adjust physics parameters for different ball simulation behaviors.",
        "💡 Tip: Remember, all lottery outcomes are random - play responsibly!"
    ];
    
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    
    // Create tip element
    const tipDiv = document.createElement('div');
    tipDiv.className = 'tip-notification';
    tipDiv.innerHTML = randomTip;
    tipDiv.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        max-width: 350px;
        animation: slideInRight 0.5s ease-out;
        cursor: pointer;
    `;
    
    document.body.appendChild(tipDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        tipDiv.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => {
            document.body.removeChild(tipDiv);
        }, 500);
    }, 5000);
    
    // Click to dismiss
    tipDiv.addEventListener('click', () => {
        document.body.removeChild(tipDiv);
    });
}

/**
 * Auto-save settings on changes
 */
window.addEventListener('beforeunload', () => {
    saveCurrentSettings();
});

/**
 * Handle visibility change to pause animations
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause any running simulations
        if (uiController.currentSimulator) {
            uiController.currentSimulator.running = false;
        }
    }
});

/**
 * Add CSS animations dynamically
 */
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    .ticket-analysis {
        margin-top: 15px;
        padding-top: 15px;
        border-top: 2px dashed rgba(255, 255, 255, 0.3);
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
        font-size: 0.9rem;
    }
    
    .analysis-item {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }
    
    .analysis-item .label {
        color: rgba(255, 255, 255, 0.8);
        font-size: 0.85rem;
    }
    
    .analysis-item .value {
        color: white;
        font-weight: bold;
    }
    
    @media (max-width: 768px) {
        .ticket-analysis {
            grid-template-columns: 1fr;
        }
        
        .tip-notification {
            left: 20px !important;
            right: 20px !important;
            max-width: none !important;
        }
    }
`;
document.head.appendChild(style);

/**
 * Performance monitoring
 */
if (window.performance) {
    window.addEventListener('load', () => {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('📊 Load time:', perfData.loadEventEnd - perfData.fetchStart, 'ms');
    });
}

/**
 * Error handling
 */
window.addEventListener('error', (e) => {
    console.error('Application error:', e.error);
    
    // Don't break the app on errors
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        max-width: 350px;
    `;
    errorDiv.innerHTML = `
        <strong>⚠️ Error</strong><br>
        <small>Something went wrong. Please refresh the page.</small>
    `;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        document.body.removeChild(errorDiv);
    }, 5000);
});

/**
 * Console art
 */
console.log(`
%c
██╗      ██████╗ ████████╗████████╗███████╗██████╗ ██╗   ██╗
██║     ██╔═══██╗╚══██╔══╝╚══██╔══╝██╔════╝██╔══██╗╚██╗ ██╔╝
██║     ██║   ██║   ██║      ██║   █████╗  ██████╔╝ ╚████╔╝ 
██║     ██║   ██║   ██║      ██║   ██╔══╝  ██╔══██╗  ╚██╔╝  
███████╗╚██████╔╝   ██║      ██║   ███████╗██║  ██║   ██║   
╚══════╝ ╚═════╝    ╚═╝      ╚═╝   ╚══════╝╚═╝  ╚═╝   ╚═╝   
                                                              
        Number Generator v1.0
        For Entertainment Purposes Only
`, 'color: #6366f1; font-family: monospace; font-size: 10px;');

console.log('%c🎲 Remember to play responsibly! 🎲', 'color: #10b981; font-size: 14px; font-weight: bold;');