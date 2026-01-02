/**
 * Animations Module
 * Vanilla CSS/JS animations for the platform
 */

/**
 * Intersection Observer for reveal animations
 */
class ScrollReveal {
    constructor(options = {}) {
        this.options = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px',
            ...options
        };

        this.init();
    }

    init() {
        const elements = document.querySelectorAll('[data-reveal]');
        if (!elements.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.dataset.revealDelay || 0;
                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, delay);
                    observer.unobserve(entry.target);
                }
            });
        }, this.options);

        elements.forEach(el => observer.observe(el));
    }
}

/**
 * DNA Helix Animation
 * Creates an animated double helix using CSS transforms
 */
class DNAHelix {
    constructor(container) {
        this.container = container;
        if (!this.container) return;

        this.nucleotides = 20;
        this.colors = {
            A: '#22C55E', // Green - Adenine
            T: '#EF4444', // Red - Thymine  
            C: '#3B6EF6', // Blue - Cytosine
            G: '#F59E0B'  // Yellow - Guanine
        };
        this.pairs = [
            ['A', 'T'],
            ['T', 'A'],
            ['C', 'G'],
            ['G', 'C']
        ];

        this.render();
    }

    render() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 200 500');
        svg.setAttribute('class', 'dna-helix');

        let html = `
      <defs>
        <linearGradient id="backbone-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#3B6EF6;stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:#14B8A6;stop-opacity:0.8" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <g class="helix-group">
    `;

        for (let i = 0; i < this.nucleotides; i++) {
            const y = 30 + i * 22;
            const phase = (i * Math.PI) / 4;
            const pair = this.pairs[i % this.pairs.length];

            // Calculate x positions for the wave
            const x1 = 100 + Math.sin(phase) * 60;
            const x2 = 100 - Math.sin(phase) * 60;

            // Determine which strand is in front based on phase
            const opacity1 = (Math.cos(phase) + 1) / 2 * 0.5 + 0.5;
            const opacity2 = (Math.cos(phase + Math.PI) + 1) / 2 * 0.5 + 0.5;

            // Draw base pair connector
            html += `
        <line 
          x1="${x1}" y1="${y}" 
          x2="${x2}" y2="${y}" 
          stroke="url(#backbone-gradient)" 
          stroke-width="2" 
          opacity="${Math.min(opacity1, opacity2) * 0.6}"
          class="base-pair"
          style="animation-delay: ${i * 0.1}s"
        />
      `;

            // Draw nucleotides
            html += `
        <circle 
          cx="${x1}" cy="${y}" r="8" 
          fill="${this.colors[pair[0]]}" 
          opacity="${opacity1}"
          filter="url(#glow)"
          class="nucleotide nucleotide-left"
          style="animation-delay: ${i * 0.1}s"
        />
        <circle 
          cx="${x2}" cy="${y}" r="8" 
          fill="${this.colors[pair[1]]}" 
          opacity="${opacity2}"
          filter="url(#glow)"
          class="nucleotide nucleotide-right"
          style="animation-delay: ${i * 0.1 + 0.05}s"
        />
      `;
        }

        html += '</g>';
        svg.innerHTML = html;

        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
      .dna-helix {
        width: 100%;
        height: 100%;
      }
      
      .helix-group {
        animation: rotateHelix 8s linear infinite;
        transform-origin: center center;
      }
      
      .nucleotide {
        animation: pulse 2s ease-in-out infinite;
      }
      
      .base-pair {
        animation: fadeInOut 2s ease-in-out infinite;
      }
      
      @keyframes rotateHelix {
        from {
          transform: translateY(0);
        }
        to {
          transform: translateY(-44px);
        }
      }
      
      @keyframes pulse {
        0%, 100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.1);
        }
      }
      
      @keyframes fadeInOut {
        0%, 100% {
          opacity: 0.3;
        }
        50% {
          opacity: 0.6;
        }
      }
    `;

        this.container.appendChild(style);
        this.container.appendChild(svg);
    }
}

/**
 * Counter Animation
 * Animates numbers counting up
 */
class CounterAnimation {
    constructor() {
        this.counters = document.querySelectorAll('[data-counter]');
        if (!this.counters.length) return;

        this.init();
    }

    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        this.counters.forEach(counter => observer.observe(counter));
    }

    animateCounter(element) {
        const target = parseInt(element.dataset.counter, 10);
        const duration = parseInt(element.dataset.duration, 10) || 2000;
        const suffix = element.dataset.suffix || '';
        const startTime = performance.now();

        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function (ease out quad)
            const easeOut = 1 - Math.pow(1 - progress, 2);
            const current = Math.floor(easeOut * target);

            element.textContent = current + suffix;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target + suffix;
            }
        };

        requestAnimationFrame(updateCounter);
    }
}

/**
 * Typing Animation
 * Creates a typewriter effect
 */
class TypingAnimation {
    constructor(element, options = {}) {
        this.element = element;
        if (!this.element) return;

        this.options = {
            speed: 50,
            delay: 0,
            cursor: true,
            ...options
        };

        this.text = this.element.textContent;
        this.element.textContent = '';
        this.element.style.visibility = 'visible';

        if (this.options.cursor) {
            this.element.classList.add('typing-cursor');
        }

        setTimeout(() => this.type(), this.options.delay);
    }

    type() {
        let i = 0;
        const interval = setInterval(() => {
            if (i < this.text.length) {
                this.element.textContent += this.text.charAt(i);
                i++;
            } else {
                clearInterval(interval);
                if (this.options.cursor) {
                    this.element.classList.add('typing-done');
                }
            }
        }, this.options.speed);
    }
}

/**
 * Parallax Effect
 * Simple parallax scrolling for background elements
 */
class Parallax {
    constructor() {
        this.elements = document.querySelectorAll('[data-parallax]');
        if (!this.elements.length) return;

        this.init();
    }

    init() {
        window.addEventListener('scroll', () => {
            requestAnimationFrame(() => this.update());
        }, { passive: true });
    }

    update() {
        const scrollY = window.scrollY;

        this.elements.forEach(el => {
            const speed = parseFloat(el.dataset.parallax) || 0.5;
            const offset = scrollY * speed;
            el.style.transform = `translateY(${offset}px)`;
        });
    }
}

/**
 * Stagger Animation
 * Animates children elements with staggered delays
 */
function staggerReveal(containerSelector, childSelector, baseDelay = 100) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const children = container.querySelectorAll(childSelector);

    children.forEach((child, index) => {
        child.style.transitionDelay = `${index * baseDelay}ms`;
        child.setAttribute('data-reveal', '');
    });
}

// Initialize animations on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    new ScrollReveal();
    new CounterAnimation();
    new Parallax();

    // Initialize DNA helix if container exists
    const dnaContainer = document.querySelector('.dna-container');
    if (dnaContainer) {
        new DNAHelix(dnaContainer);
    }

    // Add reveal animation CSS
    const style = document.createElement('style');
    style.textContent = `
    [data-reveal] {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    [data-reveal].revealed {
      opacity: 1;
      transform: translateY(0);
    }
    
    [data-reveal="fade"] {
      transform: none;
    }
    
    [data-reveal="scale"] {
      transform: scale(0.9);
    }
    
    [data-reveal="scale"].revealed {
      transform: scale(1);
    }
    
    [data-reveal="slide-left"] {
      transform: translateX(-30px);
    }
    
    [data-reveal="slide-left"].revealed {
      transform: translateX(0);
    }
    
    [data-reveal="slide-right"] {
      transform: translateX(30px);
    }
    
    [data-reveal="slide-right"].revealed {
      transform: translateX(0);
    }
    
    .typing-cursor::after {
      content: '|';
      animation: blink 1s infinite;
    }
    
    .typing-cursor.typing-done::after {
      animation: none;
      opacity: 0;
    }
    
    @keyframes blink {
      0%, 50% { opacity: 1; }
      51%, 100% { opacity: 0; }
    }
  `;
    document.head.appendChild(style);
});

// Export for use in other modules
window.DNAHelix = DNAHelix;
window.TypingAnimation = TypingAnimation;
window.staggerReveal = staggerReveal;
