/**
 * Navigation Module
 * Handles header scroll effects, mobile drawer, and dropdowns
 */

class Navigation {
  constructor() {
    this.header = document.querySelector('.header');
    this.menuToggle = document.querySelector('.menu-toggle');
    this.mobileDrawer = document.querySelector('.mobile-drawer');
    this.dropdowns = document.querySelectorAll('.dropdown');
    
    this.init();
  }
  
  init() {
    this.bindScrollEffect();
    this.bindMobileMenu();
    this.bindDropdowns();
    this.setActiveNavLink();
  }
  
  // Add/remove scrolled class on header
  bindScrollEffect() {
    if (!this.header) return;
    
    const handleScroll = () => {
      if (window.scrollY > 20) {
        this.header.classList.add('scrolled');
      } else {
        this.header.classList.remove('scrolled');
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Check initial state
  }
  
  // Mobile hamburger menu toggle
  bindMobileMenu() {
    if (!this.menuToggle || !this.mobileDrawer) return;
    
    this.menuToggle.addEventListener('click', () => {
      this.menuToggle.classList.toggle('active');
      this.mobileDrawer.classList.toggle('active');
      document.body.classList.toggle('menu-open');
    });
    
    // Close menu when clicking on a link
    const mobileLinks = this.mobileDrawer.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        this.menuToggle.classList.remove('active');
        this.mobileDrawer.classList.remove('active');
        document.body.classList.remove('menu-open');
      });
    });
  }
  
  // Dropdown menus (for desktop)
  bindDropdowns() {
    this.dropdowns.forEach(dropdown => {
      const trigger = dropdown.querySelector('.dropdown-trigger');
      const menu = dropdown.querySelector('.dropdown-menu');
      
      if (!trigger || !menu) return;
      
      // Keyboard accessibility
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          menu.classList.toggle('active');
        }
      });
    });
  }
  
  // Set active nav link based on current page
  setActiveNavLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && currentPath.includes(href) && href !== '/') {
        link.classList.add('active');
      } else if (href === '/' && currentPath === '/') {
        link.classList.add('active');
      }
    });
  }
}

/**
 * Smooth Scroll
 * Handles smooth scrolling for anchor links
 */
class SmoothScroll {
  constructor() {
    this.init();
  }
  
  init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;
        
        const target = document.querySelector(targetId);
        if (!target) return;
        
        e.preventDefault();
        
        const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      });
    });
  }
}

/**
 * Breadcrumb Generator
 * Generates breadcrumbs based on URL path
 */
class Breadcrumbs {
  constructor(container) {
    this.container = container;
    if (this.container) {
      this.generate();
    }
  }
  
  generate() {
    const path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);
    
    let html = '<a href="/" class="nav-link">Home</a>';
    let currentPath = '';
    
    parts.forEach((part, index) => {
      currentPath += '/' + part;
      const name = this.formatName(part);
      
      html += '<span class="breadcrumb-separator">/</span>';
      
      if (index === parts.length - 1) {
        html += `<span class="breadcrumb-current">${name}</span>`;
      } else {
        html += `<a href="${currentPath}" class="nav-link">${name}</a>`;
      }
    });
    
    this.container.innerHTML = html;
  }
  
  formatName(slug) {
    return slug
      .replace(/-/g, ' ')
      .replace(/\.html$/, '')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}

// Initialize navigation on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  new Navigation();
  new SmoothScroll();
  
  const breadcrumbContainer = document.querySelector('.breadcrumbs');
  if (breadcrumbContainer) {
    new Breadcrumbs(breadcrumbContainer);
  }
});
