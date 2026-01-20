class LanguageManager {
  constructor() {
    this.currentLang = localStorage.getItem('kashmir-lang') || 'en';
    this.translations = {};
    this.init();
  }

  async init() {
    await this.loadLanguage(this.currentLang);
    this.setupEventListeners();
    this.setupScrollAnimations();
  }

  async loadLanguage(lang) {
    try {
      const response = await fetch(`lang/${lang}.json`);
      this.translations = await response.json();
      this.updateContent();
      this.updateLanguageButton();
    } catch (error) {
      console.error('Error loading language file:', error);
    }
  }

  updateContent() {
    const elements = document.querySelectorAll('[data-i18n]');
    
    elements.forEach(element => {
      const key = element.getAttribute('data-i18n');
      const value = this.getNestedValue(this.translations, key);
      
      if (value) {
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
          element.placeholder = value;
        } else {
          element.textContent = value;
        }
      }
    });
  }

  getNestedValue(obj, path) {
    const keys = path.split('.');
    return keys.reduce((acc, key) => acc && acc[key], obj);
  }

  updateLanguageButton() {
    const button = document.getElementById('langSwitch');
    if (button) {
      button.textContent = this.currentLang === 'en' ? 'EN / DE' : 'DE / EN';
    }
  }

  async switchLanguage() {
    const body = document.body;

    body.classList.add('lang-fade', 'fade-out');

    await new Promise(resolve => setTimeout(resolve, 400));

    this.currentLang = this.currentLang === 'en' ? 'de' : 'en';
    localStorage.setItem('kashmir-lang', this.currentLang);
    await this.loadLanguage(this.currentLang);

    body.classList.remove('fade-out');
    body.classList.add('fade-in');

    await new Promise(resolve => setTimeout(resolve, 400));

    body.classList.remove('lang-fade', 'fade-in');
  }

  setupEventListeners() {
    const langButton = document.getElementById('langSwitch');
    if (langButton) {
      langButton.addEventListener('click', () => this.switchLanguage());
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    
    console.log('Form submitted:', Object.fromEntries(formData));
    
    const successMessage = document.getElementById('formSuccess');
    if (successMessage) {
      successMessage.style.display = 'block';
      successMessage.textContent = this.translations.contact.success;
    }
    
    form.reset();
  }

  setupScrollAnimations() {
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.06)';
      } else {
        navbar.style.boxShadow = 'none';
      }
    });

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    const scrollRevealOptions = {
      root: null,
      rootMargin: '0px -10px 0px -10px',
      threshold: 0.05
    };

    const scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, scrollRevealOptions);

    const scrollElements = document.querySelectorAll('.scroll-reveal');
    scrollElements.forEach(el => scrollObserver.observe(el));

    const imageFocusClose = document.querySelector('.image-focus-close');
    if (imageFocusClose) {
      imageFocusClose.addEventListener('click', () => this.closeImageFocus());
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeImageFocus();
      }
    });

    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('image-focus-overlay')) {
        this.closeImageFocus();
      }
    });
  }

  closeImageFocus() {
    const overlay = document.querySelector('.image-focus-overlay');
    if (overlay) {
      overlay.classList.remove('visible');
      document.body.style.overflow = '';
    }
  }
}

const langManager = new LanguageManager();
