// Main application logic
class BizonGame {
    constructor() {
        this.currentTheme = 'home';
        this.currentPage = 'home';
        this.gameData = {
            food: null,
            artifacts: null
        };
        this.currentGame = null;
        this.score = 0;
        this.currentQuestion = 0;
        this.correctAnswers = 0;
        
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }
    
    async init() {
        await this.loadGameData();
        this.setupEventListeners();
        this.showPage('home');
    }
    
    async loadGameData() {
        try {
            const [foodResponse, artifactsResponse] = await Promise.all([
                fetch('data/food_questions.json'),
                fetch('data/artifact_questions.json')
            ]);
            
            this.gameData.food = await foodResponse.json();
            this.gameData.artifacts = await artifactsResponse.json();
            
            console.log('Game data loaded successfully');
        } catch (error) {
            console.error('Error loading game data:', error);
            this.showToast('Erreur lors du chargement des données', 'error');
        }
    }
    
    setupEventListeners() {
        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.currentTarget.dataset.theme;
                this.setTheme(theme);
            });
        });
        
        // Home page actions
        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleAction(action);
            });
        });
        
        // Game controls
        const pauseBtn = document.getElementById('pause-btn');
        const homeBtn = document.getElementById('home-btn');
        const nextBtn = document.getElementById('next-btn');
        
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.pauseGame());
        if (homeBtn) homeBtn.addEventListener('click', () => this.goHome());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextQuestion());
        
        // Results actions
        const playAgainBtn = document.getElementById('play-again');
        const backHomeBtn = document.getElementById('back-home');
        
        if (playAgainBtn) playAgainBtn.addEventListener('click', () => this.playAgain());
        if (backHomeBtn) backHomeBtn.addEventListener('click', () => this.goHome());
        
        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }
    
    setTheme(theme) {
        this.currentTheme = theme;
        
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-theme="${theme}"]`).classList.add('active');
        
        // Update page
        if (theme === 'home') {
            this.showPage('home');
        } else if (theme === 'food') {
            this.startGame('food');
        } else if (theme === 'artifacts') {
            this.startGame('artifacts');
        }
    }
    
    handleAction(action) {
        if (action === 'start-food') {
            this.startGame('food');
        } else if (action === 'start-artifacts') {
            this.startGame('artifacts');
        }
    }
    
    startGame(gameType) {
        if (!this.gameData[gameType]) {
            this.showToast('Données de jeu non chargées', 'error');
            return;
        }
        
        this.currentGame = gameType;
        this.score = 0;
        this.currentQuestion = 0;
        this.correctAnswers = 0;
        
        this.showPage('game');
        this.loadQuestion();
    }
    
    loadQuestion() {
        const questions = this.gameData[this.currentGame].questions;
        const question = questions[this.currentQuestion];
        
        if (!question) {
            this.endGame();
            return;
        }
        
        // Update game title
        const gameTitle = document.getElementById('game-title');
        if (gameTitle) {
            gameTitle.textContent = this.currentGame === 'food' ? 'Quiz Nourriture' : 'Puzzle Histoire';
        }
        
        // Update question counter
        const questionCount = document.getElementById('question-count');
        if (questionCount) {
            questionCount.textContent = `${this.currentQuestion + 1}/${questions.length}`;
        }
        
        // Update score
        this.updateScore();
        
        // Load question content
        if (this.currentGame === 'food') {
            this.loadFoodQuestion(question);
        } else if (this.currentGame === 'artifacts') {
            this.loadArtifactQuestion(question);
        }
    }
    
    loadFoodQuestion(question) {
        const questionText = document.getElementById('question-text');
        const answersContainer = document.getElementById('answers-container');
        
        if (questionText) {
            questionText.textContent = question.question;
        }
        
        if (answersContainer) {
            answersContainer.innerHTML = '';
            
            question.answers.forEach((answer, index) => {
                const answerBtn = document.createElement('button');
                answerBtn.className = 'answer-btn';
                answerBtn.innerHTML = `
                    <span class="answer-letter">${String.fromCharCode(65 + index)}</span>
                    <span class="answer-text">${answer}</span>
                `;
                
                answerBtn.addEventListener('click', () => {
                    this.selectAnswer(index, question.correct);
                });
                
                answersContainer.appendChild(answerBtn);
            });
        }
        
        // Reset next button
        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) {
            nextBtn.disabled = true;
            nextBtn.textContent = 'Sélectionnez une réponse';
        }
    }
    
    loadArtifactQuestion(question) {
        const questionText = document.getElementById('question-text');
        const answersContainer = document.getElementById('answers-container');
        
        if (questionText) {
            questionText.textContent = question.question;
        }
        
        if (answersContainer) {
            answersContainer.innerHTML = `
                <div class="puzzle-container">
                    <div class="fragments">
                        ${question.fragments.map((fragment, index) => `
                            <div class="fragment" data-index="${index}">
                                ${fragment}
                            </div>
                        `).join('')}
                    </div>
                    <div class="drop-zone">
                        <div class="drop-zone-text">Glissez les fragments dans l'ordre chronologique</div>
                        <div class="drop-zone-hint">Commencez par le premier événement</div>
                    </div>
                </div>
            `;
            
            this.setupPuzzleDragAndDrop(question);
        }
        
        // Reset next button
        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) {
            nextBtn.disabled = true;
            nextBtn.textContent = 'Ordonnez les fragments';
        }
    }
    
    setupPuzzleDragAndDrop(question) {
        const fragments = document.querySelectorAll('.fragment');
        const dropZone = document.querySelector('.drop-zone');
        let draggedElement = null;
        let dropOrder = [];
        
        fragments.forEach(fragment => {
            fragment.draggable = true;
            
            fragment.addEventListener('dragstart', (e) => {
                draggedElement = fragment;
                fragment.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });
            
            fragment.addEventListener('dragend', () => {
                fragment.classList.remove('dragging');
                draggedElement = null;
            });
        });
        
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });
        
        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            
            if (draggedElement) {
                const index = parseInt(draggedElement.dataset.index);
                dropOrder.push(index);
                
                const clone = draggedElement.cloneNode(true);
                clone.classList.remove('fragment', 'dragging');
                clone.classList.add('dropped-fragment');
                clone.draggable = false;
                dropZone.appendChild(clone);
                
                draggedElement.style.display = 'none';
                
                // Check if all fragments are dropped
                if (dropOrder.length === question.fragments.length) {
                    this.checkPuzzleAnswer(dropOrder, question.correctOrder);
                }
            }
        });
    }
    
    selectAnswer(selectedIndex, correctIndex) {
        const answerBtns = document.querySelectorAll('.answer-btn');
        const nextBtn = document.getElementById('next-btn');
        
        answerBtns.forEach((btn, index) => {
            btn.classList.remove('selected');
            btn.disabled = true;
            
            if (index === selectedIndex) {
                btn.classList.add('selected');
                if (index === correctIndex) {
                    btn.classList.add('correct');
                    this.correctAnswers++;
                    this.score += 10;
                    this.showToast('Correct ! +10 points', 'success');
                } else {
                    btn.classList.add('incorrect');
                    this.showToast('Incorrect', 'error');
                }
            } else if (index === correctIndex) {
                btn.classList.add('correct');
            }
        });
        
        if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.textContent = 'Suivant';
        }
        
        this.updateScore();
    }
    
    checkPuzzleAnswer(selectedOrder, correctOrder) {
        const isCorrect = JSON.stringify(selectedOrder) === JSON.stringify(correctOrder);
        const nextBtn = document.getElementById('next-btn');
        
        if (isCorrect) {
            this.correctAnswers++;
            this.score += 10;
            this.showToast('Correct ! +10 points', 'success');
        } else {
            this.showToast('Incorrect', 'error');
        }
        
        if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.textContent = 'Suivant';
        }
        
        this.updateScore();
    }
    
    nextQuestion() {
        this.currentQuestion++;
        this.loadQuestion();
    }
    
    endGame() {
        const questions = this.gameData[this.currentGame].questions;
        const accuracy = Math.round((this.correctAnswers / questions.length) * 100);
        
        // Update results
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('correct-answers').textContent = `${this.correctAnswers}/${questions.length}`;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
        
        this.showPage('results');
    }
    
    updateScore() {
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
            scoreElement.textContent = this.score;
        }
    }
    
    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show selected page
        const page = document.getElementById(pageId);
        if (page) {
            page.classList.add('active');
            this.currentPage = pageId;
        }
    }
    
    pauseGame() {
        this.showToast('Jeu en pause', 'warning');
        // Implement pause logic here
    }
    
    goHome() {
        this.showPage('home');
        this.currentGame = null;
    }
    
    playAgain() {
        if (this.currentGame) {
            this.startGame(this.currentGame);
        } else {
            this.showPage('home');
        }
    }
    
    toggleTheme() {
        // Implement theme toggle logic here
        this.showToast('Changement de thème', 'info');
    }
    
    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        toastContainer.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Initialize the game
window.bizonGame = new BizonGame();
