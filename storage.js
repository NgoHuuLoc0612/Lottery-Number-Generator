// Storage Manager for History and Settings

class StorageManager {
    constructor() {
        this.storageKey = 'lotteryHistory';
        this.settingsKey = 'lotterySettings';
    }

    /**
     * Save generated ticket to history
     */
    saveTicket(ticket) {
        const history = this.getHistory();
        
        const entry = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            lotteryType: ticket.lotteryType,
            method: ticket.method,
            mainNumbers: ticket.mainNumbers,
            bonusNumbers: ticket.bonusNumbers || [],
            config: ticket.config
        };

        history.unshift(entry); // Add to beginning
        
        // Keep only last 100 entries
        if (history.length > 100) {
            history.splice(100);
        }

        this.setHistory(history);
        return entry;
    }

    /**
     * Get all history
     */
    getHistory() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Error loading history:', e);
            return [];
        }
    }

    /**
     * Set history
     */
    setHistory(history) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(history));
        } catch (e) {
            console.error('Error saving history:', e);
        }
    }

    /**
     * Clear all history
     */
    clearHistory() {
        localStorage.removeItem(this.storageKey);
    }

    /**
     * Delete specific entry
     */
    deleteEntry(id) {
        const history = this.getHistory();
        const filtered = history.filter(entry => entry.id !== id);
        this.setHistory(filtered);
    }

    /**
     * Get history by lottery type
     */
    getHistoryByType(lotteryType) {
        const history = this.getHistory();
        return history.filter(entry => entry.lotteryType === lotteryType);
    }

    /**
     * Save settings
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.settingsKey, JSON.stringify(settings));
        } catch (e) {
            console.error('Error saving settings:', e);
        }
    }

    /**
     * Load settings
     */
    loadSettings() {
        try {
            const data = localStorage.getItem(this.settingsKey);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Error loading settings:', e);
            return null;
        }
    }

    /**
     * Export history as JSON
     */
    exportHistory() {
        const history = this.getHistory();
        const dataStr = JSON.stringify(history, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `lottery-history-${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Export ticket as text
     */
    exportTicket(ticket) {
        const config = LOTTERY_CONFIGS[ticket.lotteryType];
        let text = `${config.name} Lottery Numbers\n`;
        text += `Generated: ${new Date(ticket.timestamp).toLocaleString()}\n`;
        text += `Method: ${GENERATION_METHODS[ticket.method]}\n`;
        text += `\nMain Numbers: ${ticket.mainNumbers.join(', ')}\n`;
        
        if (ticket.bonusNumbers && ticket.bonusNumbers.length > 0) {
            text += `Bonus Numbers: ${ticket.bonusNumbers.join(', ')}\n`;
        }

        return text;
    }

    /**
     * Share ticket
     */
    async shareTicket(ticket) {
        const text = this.exportTicket(ticket);
        
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'My Lottery Numbers',
                    text: text
                });
            } catch (e) {
                // Fallback to clipboard
                this.copyToClipboard(text);
            }
        } else {
            this.copyToClipboard(text);
        }
    }

    /**
     * Copy to clipboard
     */
    copyToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                alert('Numbers copied to clipboard!');
            }).catch(e => {
                console.error('Failed to copy:', e);
                this.fallbackCopy(text);
            });
        } else {
            this.fallbackCopy(text);
        }
    }

    /**
     * Fallback copy method
     */
    fallbackCopy(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            document.execCommand('copy');
            alert('Numbers copied to clipboard!');
        } catch (e) {
            console.error('Failed to copy:', e);
            alert('Failed to copy. Please copy manually.');
        }
        
        document.body.removeChild(textarea);
    }

    /**
     * Print ticket
     */
    printTicket(ticket) {
        const config = LOTTERY_CONFIGS[ticket.lotteryType];
        const printWindow = window.open('', '', 'width=600,height=400');
        
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Lottery Ticket</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 20px;
                        text-align: center;
                    }
                    h1 {
                        color: #6366f1;
                    }
                    .numbers {
                        display: flex;
                        gap: 10px;
                        justify-content: center;
                        margin: 20px 0;
                        flex-wrap: wrap;
                    }
                    .number {
                        width: 50px;
                        height: 50px;
                        border: 3px solid #6366f1;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 20px;
                        font-weight: bold;
                    }
                    .bonus {
                        border-color: gold;
                        background: #fffbeb;
                    }
                    .info {
                        margin-top: 30px;
                        color: #666;
                        font-size: 12px;
                    }
                </style>
            </head>
            <body>
                <h1>${config.name}</h1>
                <p><strong>Generated:</strong> ${new Date(ticket.timestamp).toLocaleString()}</p>
                <p><strong>Method:</strong> ${GENERATION_METHODS[ticket.method]}</p>
                
                <h2>Main Numbers</h2>
                <div class="numbers">
                    ${ticket.mainNumbers.map(n => `<div class="number">${n}</div>`).join('')}
                </div>
                
                ${ticket.bonusNumbers && ticket.bonusNumbers.length > 0 ? `
                    <h2>Bonus Numbers</h2>
                    <div class="numbers">
                        ${ticket.bonusNumbers.map(n => `<div class="number bonus">${n}</div>`).join('')}
                    </div>
                ` : ''}
                
                <div class="info">
                    <p>Good luck! Remember to play responsibly.</p>
                    <p>&copy; ${new Date().getFullYear()} Advanced Lottery Generator</p>
                </div>
                
                <script>
                    window.onload = function() {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `;
        
        printWindow.document.write(html);
        printWindow.document.close();
    }

    /**
     * Get statistics from history
     */
    getStatistics() {
        const history = this.getHistory();
        
        const stats = {
            totalGenerated: history.length,
            byLottery: {},
            byMethod: {},
            mostCommonNumbers: {},
            recentActivity: []
        };

        history.forEach(entry => {
            // Count by lottery
            stats.byLottery[entry.lotteryType] = (stats.byLottery[entry.lotteryType] || 0) + 1;
            
            // Count by method
            stats.byMethod[entry.method] = (stats.byMethod[entry.method] || 0) + 1;
            
            // Count numbers
            entry.mainNumbers.forEach(num => {
                const key = `${entry.lotteryType}-${num}`;
                stats.mostCommonNumbers[key] = (stats.mostCommonNumbers[key] || 0) + 1;
            });
        });

        // Get recent activity (last 7 days)
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        stats.recentActivity = history.filter(entry => 
            new Date(entry.timestamp).getTime() > sevenDaysAgo
        );

        return stats;
    }
}

// Export instance
const storageManager = new StorageManager();