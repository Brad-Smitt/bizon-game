// Advanced game logic and utilities
class GameEngine {
    constructor() {
        this.animations = new Map();
        this.sounds = new Map();
        this.stats = {
            totalGames: 0,
            totalScore: 0,
            bestScore: 0,
            averageAccuracy: 0
        };
        
        this.loadStats();
    }
    
    // Animation utilities
    animate(element, animation, duration = 300) {
        return new Promise((resolve) => {
            element.style.animation = `${animation} ${duration}ms ease`;
            setTimeout(() => {
                element.style.animation = '';
                resolve();
            }, duration);
        });
    }
    
    // Sound utilities (placeholder for future implementation)
    playSound(soundName) {
        // Future implementation for sound effects
        console.log(`Playing sound: ${soundName}`);
    }
    
    // Statistics management
    loadStats() {
        const saved = localStorage.getItem('bizon-game-stats');
        if (saved) {
            this.stats = { ...this.stats, ...JSON.parse(saved) };
        }
    }
    
    saveStats() {
        localStorage.setItem('bizon-game-stats', JSON.stringify(this.stats));
    }
    
    updateStats(score, accuracy) {
        this.stats.totalGames++;
        this.stats.totalScore += score;
        this.stats.bestScore = Math.max(this.stats.bestScore, score);
        this.stats.averageAccuracy = (this.stats.averageAccuracy * (this.stats.totalGames - 1) + accuracy) / this.stats.totalGames;
        
        this.saveStats();
    }
    
    getStats() {
        return { ...this.stats };
    }
    
    // Game difficulty management
    getDifficultyLevel(score, questionNumber) {
        if (questionNumber < 5) return 'easy';
        if (questionNumber < 15) return 'medium';
        return 'hard';
    }
    
    // Question shuffling
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    // Timer management
    createTimer(duration, onTick, onComplete) {
        let timeLeft = duration;
        const timer = setInterval(() => {
            timeLeft--;
            onTick(timeLeft);
            
            if (timeLeft <= 0) {
                clearInterval(timer);
                onComplete();
            }
        }, 1000);
        
        return timer;
    }
    
    // Progress tracking
    calculateProgress(current, total) {
        return Math.round((current / total) * 100);
    }
    
    // Achievement system
    checkAchievements(score, accuracy, streak) {
        const achievements = [];
        
        if (score >= 100) achievements.push('Centenaire');
        if (score >= 200) achievements.push('Double Centenaire');
        if (accuracy >= 90) achievements.push('Perfectionniste');
        if (accuracy === 100) achievements.push('Maître Absolu');
        if (streak >= 5) achievements.push('Série Chaude');
        if (streak >= 10) achievements.push('Série Brûlante');
        
        return achievements;
    }
    
    // Local storage utilities
    saveGameState(gameState) {
        localStorage.setItem('bizon-game-state', JSON.stringify(gameState));
    }
    
    loadGameState() {
        const saved = localStorage.getItem('bizon-game-state');
        return saved ? JSON.parse(saved) : null;
    }
    
    clearGameState() {
        localStorage.removeItem('bizon-game-state');
    }
    
    // Performance monitoring
    measurePerformance(fn, label) {
        const start = performance.now();
        const result = fn();
        const end = performance.now();
        console.log(`${label}: ${end - start}ms`);
        return result;
    }
    
    // Error handling
    handleError(error, context) {
        console.error(`Error in ${context}:`, error);
        
        // Send to analytics if available
        if (window.gtag) {
            window.gtag('event', 'exception', {
                description: `${context}: ${error.message}`,
                fatal: false
            });
        }
    }
    
    // Accessibility utilities
    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }
    
    // Keyboard navigation
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.handleEscapeKey();
            } else if (e.key >= '1' && e.key <= '9') {
                this.handleNumberKey(parseInt(e.key) - 1);
            } else if (e.key === 'Enter' || e.key === ' ') {
                this.handleEnterKey();
            }
        });
    }
    
    handleEscapeKey() {
        if (this.currentPage === 'game') {
            this.pauseGame();
        } else {
            this.goHome();
        }
    }
    
    handleNumberKey(index) {
        if (this.currentPage === 'game') {
            const answerBtns = document.querySelectorAll('.answer-btn');
            if (answerBtns[index]) {
                answerBtns[index].click();
            }
        }
    }
    
    handleEnterKey() {
        if (this.currentPage === 'game') {
            const nextBtn = document.getElementById('next-btn');
            if (nextBtn && !nextBtn.disabled) {
                nextBtn.click();
            }
        }
    }
    
    // Responsive utilities
    isMobile() {
        return window.innerWidth <= 768;
    }
    
    isTablet() {
        return window.innerWidth > 768 && window.innerWidth <= 1024;
    }
    
    isDesktop() {
        return window.innerWidth > 1024;
    }
    
    // Theme management
    setTheme(themeName) {
        document.documentElement.setAttribute('data-theme', themeName);
        localStorage.setItem('bizon-game-theme', themeName);
    }
    
    getTheme() {
        return localStorage.getItem('bizon-game-theme') || 'light';
    }
    
    // Analytics tracking
    trackEvent(category, action, label, value) {
        if (window.gtag) {
            window.gtag('event', action, {
                event_category: category,
                event_label: label,
                value: value
            });
        }
    }
    
    trackGameStart(gameType) {
        this.trackEvent('Game', 'Start', gameType);
    }
    
    trackGameComplete(gameType, score, accuracy) {
        this.trackEvent('Game', 'Complete', gameType, score);
        this.trackEvent('Game', 'Accuracy', gameType, accuracy);
    }
    
    trackQuestionAnswer(gameType, questionId, isCorrect) {
        this.trackEvent('Question', isCorrect ? 'Correct' : 'Incorrect', `${gameType}-${questionId}`);
    }
}

// Utility functions
const Utils = {
    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Format time
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
    
    // Format score
    formatScore(score) {
        return score.toLocaleString();
    },
    
    // Generate random ID
    generateId() {
        return Math.random().toString(36).substr(2, 9);
    },
    
    // Validate email
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },
    
    // Copy to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Failed to copy text: ', err);
            return false;
        }
    },
    
    // Share functionality
    async share(content) {
        if (navigator.share) {
            try {
                await navigator.share(content);
                return true;
            } catch (err) {
                console.error('Error sharing: ', err);
                return false;
            }
        } else {
            // Fallback to clipboard
            return await this.copyToClipboard(content.text || content.url);
        }
    }
};

// Initialize game engine
window.gameEngine = new GameEngine();
window.Utils = Utils;
