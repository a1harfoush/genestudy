/**
 * Interactions Module
 * Handles interactive components: calculators, quizzes, drag-drop, modals
 */

/**
 * Modal Manager
 * Handles opening/closing modals
 */
class ModalManager {
    constructor() {
        this.activeModal = null;
        this.init();
    }

    init() {
        // Open modal triggers
        document.querySelectorAll('[data-modal-open]').forEach(trigger => {
            trigger.addEventListener('click', () => {
                const modalId = trigger.dataset.modalOpen;
                this.open(modalId);
            });
        });

        // Close modal triggers
        document.querySelectorAll('[data-modal-close]').forEach(trigger => {
            trigger.addEventListener('click', () => {
                this.close();
            });
        });

        // Close on backdrop click
        document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) {
                    this.close();
                }
            });
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal) {
                this.close();
            }
        });
    }

    open(modalId) {
        const modal = document.getElementById(modalId);
        const backdrop = modal?.closest('.modal-backdrop') || document.querySelector('.modal-backdrop');

        if (!modal) return;

        backdrop?.classList.add('active');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        this.activeModal = modal;
    }

    close() {
        if (!this.activeModal) return;

        const backdrop = this.activeModal.closest('.modal-backdrop') || document.querySelector('.modal-backdrop');

        backdrop?.classList.remove('active');
        this.activeModal.classList.remove('active');
        document.body.style.overflow = '';
        this.activeModal = null;
    }
}

/**
 * UV Spectrophotometry Calculator
 * Calculates DNA concentration and purity
 */
class UVCalculator {
    constructor(container) {
        this.container = container;
        if (!this.container) return;

        this.a260Input = this.container.querySelector('[data-input="a260"]');
        this.a280Input = this.container.querySelector('[data-input="a280"]');
        this.concentrationDisplay = this.container.querySelector('[data-result="concentration"]');
        this.purityDisplay = this.container.querySelector('[data-result="purity"]');
        this.statusDisplay = this.container.querySelector('[data-result="status"]');

        this.init();
    }

    init() {
        const calculate = () => this.calculate();

        this.a260Input?.addEventListener('input', calculate);
        this.a280Input?.addEventListener('input', calculate);
    }

    calculate() {
        const a260 = parseFloat(this.a260Input?.value) || 0;
        const a280 = parseFloat(this.a280Input?.value) || 0;

        // Concentration = A260 × 50 μg/μl
        const concentration = (a260 * 50).toFixed(2);

        // Purity ratio = A260 / A280
        const purity = a280 > 0 ? (a260 / a280).toFixed(2) : '—';

        // Status determination
        let status = { text: 'Enter values', class: 'badge-gray' };

        if (a260 > 0 && a280 > 0) {
            const purityValue = parseFloat(purity);

            if (purityValue >= 1.7 && purityValue <= 2.0) {
                status = { text: '✓ Pure DNA', class: 'badge-success' };
            } else if (purityValue < 1.6) {
                status = { text: '⚠ Protein Contamination', class: 'badge-warning' };
            } else if (purityValue > 2.0) {
                status = { text: '⚠ RNA Contamination', class: 'badge-error' };
            } else {
                status = { text: 'Borderline', class: 'badge-warning' };
            }
        }

        // Update displays
        if (this.concentrationDisplay) {
            this.concentrationDisplay.textContent = `${concentration} μg/μl`;
        }

        if (this.purityDisplay) {
            this.purityDisplay.textContent = purity;
        }

        if (this.statusDisplay) {
            this.statusDisplay.textContent = status.text;
            this.statusDisplay.className = `badge ${status.class}`;
        }
    }
}

/**
 * Step Carousel
 * Handles step-by-step content navigation
 */
class StepCarousel {
    constructor(container) {
        this.container = container;
        if (!this.container) return;

        this.steps = this.container.querySelectorAll('.carousel-step');
        this.indicators = this.container.querySelectorAll('.step-indicator');
        this.prevBtn = this.container.querySelector('[data-carousel="prev"]');
        this.nextBtn = this.container.querySelector('[data-carousel="next"]');
        this.currentStep = 0;

        this.init();
    }

    init() {
        this.prevBtn?.addEventListener('click', () => this.prev());
        this.nextBtn?.addEventListener('click', () => this.next());

        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goTo(index));
        });

        this.update();
    }

    prev() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.update();
        }
    }

    next() {
        if (this.currentStep < this.steps.length - 1) {
            this.currentStep++;
            this.update();
        }
    }

    goTo(index) {
        if (index >= 0 && index < this.steps.length) {
            this.currentStep = index;
            this.update();
        }
    }

    update() {
        // Update step visibility
        this.steps.forEach((step, index) => {
            step.classList.toggle('active', index === this.currentStep);
        });

        // Update indicators
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentStep);
            indicator.classList.toggle('completed', index < this.currentStep);
        });

        // Update button states
        if (this.prevBtn) {
            this.prevBtn.disabled = this.currentStep === 0;
        }
        if (this.nextBtn) {
            this.nextBtn.disabled = this.currentStep === this.steps.length - 1;
        }

        // Dispatch event for animation hooks
        this.container.dispatchEvent(new CustomEvent('stepchange', {
            detail: { step: this.currentStep }
        }));
    }
}

/**
 * Toast Notifications
 */
class Toast {
    static container = null;

    static init() {
        if (!Toast.container) {
            Toast.container = document.createElement('div');
            Toast.container.className = 'toast-container';
            document.body.appendChild(Toast.container);
        }
    }

    static show(message, type = 'info', duration = 3000) {
        Toast.init();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
      <span>${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;

        Toast.container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    static success(message) { Toast.show(message, 'success'); }
    static warning(message) { Toast.show(message, 'warning'); }
    static error(message) { Toast.show(message, 'error'); }
}

/**
 * Quiz Component
 */
class Quiz {
    constructor(container) {
        this.container = container;
        if (!this.container) return;

        this.questions = JSON.parse(this.container.dataset.questions || '[]');
        this.currentQuestion = 0;
        this.score = 0;
        this.answered = false;

        this.init();
    }

    init() {
        this.render();
    }

    render() {
        if (this.currentQuestion >= this.questions.length) {
            this.showResults();
            return;
        }

        const q = this.questions[this.currentQuestion];

        this.container.innerHTML = `
      <div class="quiz-header">
        <span class="quiz-progress">Question ${this.currentQuestion + 1} of ${this.questions.length}</span>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${((this.currentQuestion) / this.questions.length) * 100}%"></div>
        </div>
      </div>
      <div class="quiz-question">
        <h4>${q.question}</h4>
        <div class="quiz-options">
          ${q.options.map((opt, i) => `
            <button class="quiz-option" data-index="${i}">
              <span class="option-letter">${String.fromCharCode(65 + i)}</span>
              <span class="option-text">${opt}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="quiz-feedback" style="display: none;"></div>
      <button class="btn btn-primary quiz-next" style="display: none;">Next Question</button>
    `;

        // Bind option clicks
        this.container.querySelectorAll('.quiz-option').forEach(btn => {
            btn.addEventListener('click', () => this.checkAnswer(parseInt(btn.dataset.index)));
        });

        // Bind next button
        this.container.querySelector('.quiz-next')?.addEventListener('click', () => {
            this.currentQuestion++;
            this.answered = false;
            this.render();
        });
    }

    checkAnswer(selectedIndex) {
        if (this.answered) return;
        this.answered = true;

        const q = this.questions[this.currentQuestion];
        const correct = selectedIndex === q.correct;

        if (correct) this.score++;

        // Highlight correct/incorrect
        const options = this.container.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            opt.disabled = true;
            if (i === q.correct) {
                opt.classList.add('correct');
            } else if (i === selectedIndex && !correct) {
                opt.classList.add('incorrect');
            }
        });

        // Show feedback
        const feedback = this.container.querySelector('.quiz-feedback');
        feedback.style.display = 'block';
        feedback.className = `quiz-feedback ${correct ? 'feedback-correct' : 'feedback-incorrect'}`;
        feedback.innerHTML = correct ?
            `<span>✓ Correct!</span> ${q.explanation || ''}` :
            `<span>✗ Incorrect.</span> ${q.explanation || ''}`;

        // Show next button
        this.container.querySelector('.quiz-next').style.display = 'block';
    }

    showResults() {
        const percentage = Math.round((this.score / this.questions.length) * 100);
        let message = '';

        if (percentage >= 80) {
            message = 'Excellent work! 🎉';
        } else if (percentage >= 60) {
            message = 'Good job! Keep practicing.';
        } else {
            message = 'Keep studying and try again!';
        }

        this.container.innerHTML = `
      <div class="quiz-results">
        <h3>${message}</h3>
        <div class="quiz-score">
          <span class="score-value">${this.score}</span>
          <span class="score-total">/ ${this.questions.length}</span>
        </div>
        <p class="score-percentage">${percentage}% correct</p>
        <button class="btn btn-primary" onclick="location.reload()">Try Again</button>
      </div>
    `;
    }
}

/**
 * Tabs Component
 */
class Tabs {
    constructor(container) {
        this.container = container;
        if (!this.container) return;

        this.tabs = this.container.querySelectorAll('[data-tab]');
        this.panels = this.container.querySelectorAll('[data-panel]');

        this.init();
    }

    init() {
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.dataset.tab;
                this.activate(tabId);
            });
        });
    }

    activate(tabId) {
        // Update tabs
        this.tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabId);
        });

        // Update panels
        this.panels.forEach(panel => {
            panel.classList.toggle('active', panel.dataset.panel === tabId);
        });
    }
}

/**
 * Flip Card Handler
 */
class FlipCards {
    constructor() {
        this.init();
    }

    init() {
        // For touch devices, toggle flip on click
        if ('ontouchstart' in window) {
            document.querySelectorAll('.flip-card').forEach(card => {
                card.addEventListener('click', () => {
                    card.classList.toggle('flipped');
                });
            });
        }
    }
}

// Add quiz styles
const quizStyles = document.createElement('style');
quizStyles.textContent = `
  .quiz-header {
    margin-bottom: var(--space-6);
  }
  
  .quiz-progress {
    font-size: var(--text-sm);
    color: var(--gray-500);
    margin-bottom: var(--space-2);
    display: block;
  }
  
  .quiz-question h4 {
    margin-bottom: var(--space-4);
  }
  
  .quiz-options {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  
  .quiz-option {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4);
    background: var(--bg-card);
    border: 2px solid var(--gray-200);
    border-radius: var(--radius-lg);
    cursor: pointer;
    transition: all var(--transition-fast);
    text-align: left;
  }
  
  .quiz-option:hover:not(:disabled) {
    border-color: var(--primary-300);
    background: var(--primary-50);
  }
  
  .quiz-option.correct {
    border-color: var(--success);
    background: var(--success-light);
  }
  
  .quiz-option.incorrect {
    border-color: var(--error);
    background: var(--error-light);
  }
  
  .option-letter {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--gray-100);
    border-radius: var(--radius-full);
    font-weight: var(--font-semibold);
    flex-shrink: 0;
  }
  
  .quiz-feedback {
    margin-top: var(--space-4);
    padding: var(--space-4);
    border-radius: var(--radius-lg);
  }
  
  .feedback-correct {
    background: var(--success-light);
    color: var(--success-dark);
  }
  
  .feedback-incorrect {
    background: var(--error-light);
    color: var(--error-dark);
  }
  
  .quiz-next {
    margin-top: var(--space-4);
  }
  
  .quiz-results {
    text-align: center;
    padding: var(--space-8);
  }
  
  .quiz-score {
    font-size: var(--text-5xl);
    font-weight: var(--font-bold);
    margin: var(--space-4) 0;
  }
  
  .score-value {
    color: var(--primary-500);
  }
  
  .score-percentage {
    color: var(--gray-500);
    margin-bottom: var(--space-6);
  }
  
  .flip-card.flipped .flip-card-inner {
    transform: rotateY(180deg);
  }
  
  @keyframes slideOut {
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(quizStyles);

// Initialize interactions on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    new ModalManager();
    new FlipCards();

    // Initialize UV Calculators
    document.querySelectorAll('.uv-calculator').forEach(calc => {
        new UVCalculator(calc);
    });

    // Initialize Step Carousels
    document.querySelectorAll('.step-carousel').forEach(carousel => {
        new StepCarousel(carousel);
    });

    // Initialize Tabs
    document.querySelectorAll('.tabs-container').forEach(tabs => {
        new Tabs(tabs);
    });

    // Initialize Quizzes
    document.querySelectorAll('.quiz-container').forEach(quiz => {
        new Quiz(quiz);
    });
});

// Export for global use
window.Toast = Toast;
window.UVCalculator = UVCalculator;
window.StepCarousel = StepCarousel;
window.Quiz = Quiz;
