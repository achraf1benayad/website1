// Main Website JavaScript
const WebsiteMain = {
  // Initialize main website
  init: function() {
    this.loadPageContent();
    this.initEventListeners();
    this.initAnimations();
    this.initVantaBackground();
    this.checkAdminOverlay();
  },
  
  // Load page content dynamically
  loadPageContent: async function() {
    try {
      // Load sections
      await this.loadSections();
      
      // Initialize components
      this.initComponents();
      
      // Update page title from SEO settings
      this.updatePageTitle();
      
    } catch (error) {
      console.error('Error loading page content:', error);
    }
  },
  
  // Load sections from cache or server
  loadSections: async function() {
    const sectionsContainer = document.getElementById('page-sections');
    if (!sectionsContainer) return;
    
    // Check cache first
    const cachedSections = localStorage.getItem('website_sections');
    if (cachedSections) {
      const sections = JSON.parse(cachedSections);
      
      // Clear container
      sectionsContainer.innerHTML = '';
      
      // Add sections in order
      const sectionOrder = Object.keys(sections).sort((a, b) => {
        // Get order from local storage or use default
        const orderA = localStorage.getItem(`section_order_${a}`) || 0;
        const orderB = localStorage.getItem(`section_order_${b}`) || 0;
        return orderA - orderB;
      });
      
      sectionOrder.forEach(sectionId => {
        if (sections[sectionId]) {
          sectionsContainer.innerHTML += sections[sectionId];
        }
      });
      
    } else {
      // Load default sections
      await this.loadDefaultSections();
    }
    
    // Initialize section-specific scripts
    this.initSectionScripts();
  },
  
  // Load default sections
  loadDefaultSections: async function() {
    const sections = [
      'hero',
      'about',
      'services',
      'clients',
      'expertise',
      'news',
      'partners',
      'contact'
    ];
    
    for (const section of sections) {
      try {
        const response = await fetch(`templates/${section}.html`);
        const html = await response.text();
        
        // Add to page
        const container = document.getElementById('page-sections');
        container.innerHTML += html;
        
        // Cache the section
        this.cacheSection(section, html);
        
      } catch (error) {
        console.error(`Error loading section ${section}:`, error);
      }
    }
  },
  
  // Cache section HTML
  cacheSection: function(sectionId, html) {
    const cachedSections = JSON.parse(localStorage.getItem('website_sections') || '{}');
    cachedSections[sectionId] = html;
    localStorage.setItem('website_sections', JSON.stringify(cachedSections));
  },
  
  // Initialize components
  initComponents: function() {
    // Initialize sliders
    this.initSliders();
    
    // Initialize counters
    this.initCounters();
    
    // Initialize lightbox
    this.initLightbox();
    
    // Initialize forms
    this.initForms();
  },
  
  // Initialize event listeners
  initEventListeners: function() {
    // Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        document.querySelector('.nav-links').classList.toggle('active');
        menuToggle.querySelector('i').classList.toggle('fa-bars');
        menuToggle.querySelector('i').classList.toggle('fa-times');
      });
    }
    
    // Smooth scrolling for anchor links
    document.addEventListener('click', (e) => {
      if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          window.scrollTo({
            top: targetElement.offsetTop - 80,
            behavior: 'smooth'
          });
          
          // Close mobile menu if open
          if (window.innerWidth <= 768) {
            document.querySelector('.nav-links').classList.remove('active');
            menuToggle.querySelector('i').classList.remove('fa-times');
            menuToggle.querySelector('i').classList.add('fa-bars');
          }
        }
      }
    });
    
    // Navigation dropdowns
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
      const toggle = dropdown.querySelector('.dropdown-toggle');
      const menu = dropdown.querySelector('.dropdown-menu');
      
      if (window.innerWidth > 768) {
        // Desktop hover
        dropdown.addEventListener('mouseenter', () => {
          menu.style.display = 'block';
          setTimeout(() => {
            menu.style.opacity = '1';
            menu.style.visibility = 'visible';
            menu.style.transform = 'translateY(0)';
          }, 10);
        });
        
        dropdown.addEventListener('mouseleave', () => {
          menu.style.opacity = '0';
          menu.style.visibility = 'hidden';
          menu.style.transform = 'translateY(-10px)';
          setTimeout(() => {
            menu.style.display = 'none';
          }, 300);
        });
      } else {
        // Mobile click
        toggle.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          
          // Close other dropdowns
          dropdowns.forEach(other => {
            if (other !== dropdown) {
              other.querySelector('.dropdown-menu').style.display = 'none';
            }
          });
          
          // Toggle current dropdown
          if (menu.style.display === 'block') {
            menu.style.display = 'none';
          } else {
            menu.style.display = 'block';
            setTimeout(() => {
              menu.style.opacity = '1';
              menu.style.visibility = 'visible';
              menu.style.transform = 'translateY(0)';
            }, 10);
          }
        });
      }
    });
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        dropdowns.forEach(dropdown => {
          dropdown.querySelector('.dropdown-menu').style.display = 'none';
        });
      }
    });
    
    // Contact form submission
    const contactForm = document.querySelector('#contact form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleContactForm(e.target);
      });
    }
    
    // Newsletter subscription
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleNewsletterForm(e.target);
      });
    }
  },
  
  // Initialize animations
  initAnimations: function() {
    // Intersection Observer for scroll animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);
    
    // Observe elements with animation classes
    document.querySelectorAll('.fade-in, .slide-up, .zoom-in').forEach(el => {
      observer.observe(el);
    });
    
    // Stats counter animation
    const statElements = document.querySelectorAll('.stat-number');
    statElements.forEach(stat => {
      observer.observe(stat);
    });
  },
  
  // Initialize Vanta.js background
  initVantaBackground: function() {
    if (typeof VANTA !== 'undefined') {
      VANTA.NET({
        el: "#vanta-bg",
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.00,
        minWidth: 200.00,
        scale: 1.00,
        color: 0x3b82f6,
        backgroundColor: 0xf8fafc,
        points: 16.00,
        maxDistance: 24.00,
        spacing: 16.00,
        showDots: true,
        dotColor: 0x2563eb,
        nodeColor: 0x3b82f6,
        lineColor: 0x3b82f6,
        pointLight: { color: 0x2563eb, intensity: 0.8 },
        lightColor: 0x3b82f6,
        lightIntensity: 1.2,
        scale: 1.2
      });
    }
  },
  
  // Check and show admin overlay
  checkAdminOverlay: function() {
    const token = localStorage.getItem('admin_token');
    if (token) {
      document.getElementById('admin-overlay').style.display = 'block';
    }
  },
  
  // Initialize sliders
  initSliders: function() {
    // Hero slider
    const heroSlider = document.querySelector('.hero-slider');
    if (heroSlider) {
      this.initHeroSlider(heroSlider);
    }
    
    // Testimonial slider
    const testimonialSlider = document.querySelector('.testimonial-slider');
    if (testimonialSlider) {
      this.initTestimonialSlider(testimonialSlider);
    }
    
    // Partner logos slider
    const partnersSlider = document.querySelector('.partners-slider');
    if (partnersSlider) {
      this.initPartnersSlider(partnersSlider);
    }
  },
  
  // Initialize hero slider
  initHeroSlider: function(slider) {
    const slides = slider.querySelectorAll('.slide');
    const dots = slider.querySelectorAll('.slider-dot');
    const prevBtn = slider.querySelector('.prev-slide');
    const nextBtn = slider.querySelector('.next-slide');
    
    let currentSlide = 0;
    let slideInterval;
    
    function showSlide(index) {
      // Hide all slides
      slides.forEach(slide => slide.classList.remove('active'));
      dots.forEach(dot => dot.classList.remove('active'));
      
      // Show current slide
      slides[index].classList.add('active');
      dots[index].classList.add('active');
      
      currentSlide = index;
    }
    
    function nextSlide() {
      let nextIndex = (currentSlide + 1) % slides.length;
      showSlide(nextIndex);
    }
    
    function prevSlide() {
      let prevIndex = (currentSlide - 1 + slides.length) % slides.length;
      showSlide(prevIndex);
    }
    
    // Event listeners
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showSlide(index);
      });
    });
    
    // Auto slide
    function startAutoSlide() {
      slideInterval = setInterval(nextSlide, 5000);
    }
    
    function stopAutoSlide() {
      clearInterval(slideInterval);
    }
    
    // Start auto slide
    startAutoSlide();
    
    // Pause on hover
    slider.addEventListener('mouseenter', stopAutoSlide);
    slider.addEventListener('mouseleave', startAutoSlide);
  },
  
  // Initialize testimonial slider
  initTestimonialSlider: function(slider) {
    // Similar implementation to hero slider
    // ...
  },
  
  // Initialize partners slider
  initPartnersSlider: function(slider) {
    // Similar implementation to hero slider
    // ...
  },
  
  // Initialize counters
  initCounters: function() {
    const counters = document.querySelectorAll('.stat-number');
    
    const observerOptions = {
      threshold: 0.5
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const counter = entry.target;
          const target = parseInt(counter.textContent.replace('+', ''));
          const duration = 2000; // 2 seconds
          const step = target / (duration / 16); // 60fps
          let current = 0;
          
          const updateCounter = () => {
            current += step;
            if (current < target) {
              counter.textContent = Math.floor(current) + (counter.textContent.includes('+') ? '+' : '');
              requestAnimationFrame(updateCounter);
            } else {
              counter.textContent = target + (counter.textContent.includes('+') ? '+' : '');
            }
          };
          
          updateCounter();
          observer.unobserve(counter);
        }
      });
    }, observerOptions);
    
    counters.forEach(counter => {
      observer.observe(counter);
    });
  },
  
  // Initialize lightbox
  initLightbox: function() {
    const lightboxTriggers = document.querySelectorAll('[data-lightbox]');
    
    lightboxTriggers.forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        
        const imageSrc = trigger.getAttribute('href') || trigger.dataset.src;
        const caption = trigger.dataset.caption || '';
        
        this.openLightbox(imageSrc, caption);
      });
    });
  },
  
  // Open lightbox
  openLightbox: function(imageSrc, caption) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
      <div class="lightbox-content">
        <button class="lightbox-close">&times;</button>
        <img src="${imageSrc}" alt="${caption}">
        ${caption ? `<div class="lightbox-caption">${caption}</div>` : ''}
      </div>
    `;
    
    document.body.appendChild(lightbox);
    
    // Close on click
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.remove();
      }
    });
    
    // Close on Escape key
    document.addEventListener('keydown', function closeOnEscape(e) {
      if (e.key === 'Escape') {
        lightbox.remove();
        document.removeEventListener('keydown', closeOnEscape);
      }
    });
  },
  
  // Initialize forms
  initForms: function() {
    // Form validation
    const forms = document.querySelectorAll('form:not(.no-validate)');
    
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        if (!this.validateForm(form)) {
          e.preventDefault();
        }
      });
    });
    
    // Real-time validation
    const inputs = document.querySelectorAll('input[required], textarea[required]');
    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        this.validateInput(input);
      });
    });
  },
  
  // Validate form
  validateForm: function(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
    
    inputs.forEach(input => {
      if (!this.validateInput(input)) {
        isValid = false;
      }
    });
    
    return isValid;
  },
  
  // Validate input
  validateInput: function(input) {
    const value = input.value.trim();
    let isValid = true;
    
    // Clear previous error
    input.classList.remove('error');
    const errorElement = input.nextElementSibling;
    if (errorElement && errorElement.classList.contains('error-message')) {
      errorElement.remove();
    }
    
    // Check required
    if (input.required && !value) {
      isValid = false;
      this.showError(input, 'Ce champ est obligatoire');
    }
    
    // Check email
    else if (input.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        this.showError(input, 'Veuillez entrer une adresse email valide');
      }
    }
    
    // Check phone
    else if (input.type === 'tel' && value) {
      const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
      if (!phoneRegex.test(value.replace(/\s/g, ''))) {
        isValid = false;
        this.showError(input, 'Veuillez entrer un numéro de téléphone valide');
      }
    }
    
    // Check min length
    else if (input.minLength && value.length < input.minLength) {
      isValid = false;
      this.showError(input, `Minimum ${input.minLength} caractères requis`);
    }
    
    // Check max length
    else if (input.maxLength && value.length > input.maxLength) {
      isValid = false;
      this.showError(input, `Maximum ${input.maxLength} caractères autorisés`);
    }
    
    if (isValid) {
      input.classList.add('valid');
    } else {
      input.classList.remove('valid');
    }
    
    return isValid;
  },
  
  // Show error message
  showError: function(input, message) {
    input.classList.add('error');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    errorElement.style.color = '#ef4444';
    errorElement.style.fontSize = '12px';
    errorElement.style.marginTop = '5px';
    
    input.parentNode.insertBefore(errorElement, input.nextSibling);
  },
  
  // Handle contact form submission
  handleContactForm: async function(form) {
    if (!this.validateForm(form)) {
      return;
    }
    
    const formData = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
    
    try {
      // In a real application, you would send this to your server
      // For demo purposes, we'll simulate a successful submission
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Show success message
      this.showFormMessage(form, 'Message envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.', 'success');
      
      // Reset form
      form.reset();
      
      // Remove validation classes
      form.querySelectorAll('.valid, .error').forEach(el => {
        el.classList.remove('valid', 'error');
      });
      
      // Remove error messages
      form.querySelectorAll('.error-message').forEach(el => el.remove());
      
    } catch (error) {
      console.error('Error submitting form:', error);
      this.showFormMessage(form, 'Une erreur est survenue. Veuillez réessayer.', 'error');
    } finally {
      // Restore button
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  },
  
  // Handle newsletter form submission
  handleNewsletterForm: async function(form) {
    if (!this.validateForm(form)) {
      return;
    }
    
    const email = form.querySelector('input[type="email"]').value;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Inscription...';
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message
      this.showFormMessage(form, `Merci ! L'adresse ${email} a été inscrite à notre newsletter.`, 'success');
      
      // Reset form
      form.reset();
      
    } catch (error) {
      this.showFormMessage(form, 'Une erreur est survenue. Veuillez réessayer.', 'error');
    } finally {
      // Restore button
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  },
  
  // Show form message
  showFormMessage: function(form, message, type) {
    // Remove existing messages
    const existingMessage = form.querySelector('.form-message');
    if (existingMessage) {
      existingMessage.remove();
    }
    
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.className = `form-message ${type}`;
    messageElement.innerHTML = `
      <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
      <span>${message}</span>
    `;
    
    // Style the message
    messageElement.style.padding = '15px';
    messageElement.style.marginTop = '15px';
    messageElement.style.borderRadius = '8px';
    messageElement.style.fontSize = '14px';
    messageElement.style.display = 'flex';
    messageElement.style.alignItems = 'center';
    messageElement.style.gap = '10px';
    
    if (type === 'success') {
      messageElement.style.backgroundColor = '#d1fae5';
      messageElement.style.color = '#065f46';
      messageElement.style.border = '1px solid #a7f3d0';
    } else {
      messageElement.style.backgroundColor = '#fee2e2';
      messageElement.style.color = '#991b1b';
      messageElement.style.border = '1px solid #fecaca';
    }
    
    // Add to form
    form.appendChild(messageElement);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (messageElement.parentNode) {
        messageElement.remove();
      }
    }, 5000);
  },
  
  // Initialize section-specific scripts
  initSectionScripts: function() {
    // Map integration for contact section
    const mapSection = document.getElementById('map');
    if (mapSection) {
      this.initMap(mapSection);
    }
    
    // Video player initialization
    const videoPlayers = document.querySelectorAll('.video-player');
    videoPlayers.forEach(player => {
      this.initVideoPlayer(player);
    });
    
    // Accordion initialization
    const accordions = document.querySelectorAll('.accordion');
    accordions.forEach(accordion => {
      this.initAccordion(accordion);
    });
    
    // Tab initialization
    const tabContainers = document.querySelectorAll('.tabs');
    tabContainers.forEach(tabs => {
      this.initTabs(tabs);
    });
  },
  
  // Initialize map
  initMap: function(mapContainer) {
    // Simple map implementation using Leaflet or Google Maps
    // For now, we'll use a placeholder
    mapContainer.innerHTML = `
      <div class="map-placeholder">
        <i class="fas fa-map-marker-alt"></i>
        <p>Carte interactive</p>
        <small>L'emplacement de notre entreprise</small>
      </div>
    `;
    
    // In production, you would initialize a real map here
    // Example with Leaflet:
    /*
    const map = L.map(mapContainer).setView([51.505, -0.09], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    L.marker([51.505, -0.09]).addTo(map)
      .bindPopup('Our location')
      .openPopup();
    */
  },
  
  // Initialize video player
  initVideoPlayer: function(player) {
    const video = player.querySelector('video');
    const playBtn = player.querySelector('.play-btn');
    
    if (video && playBtn) {
      playBtn.addEventListener('click', () => {
        if (video.paused) {
          video.play();
          playBtn.style.opacity = '0';
        } else {
          video.pause();
          playBtn.style.opacity = '1';
        }
      });
      
      video.addEventListener('click', () => {
        if (video.paused) {
          video.play();
          playBtn.style.opacity = '0';
        } else {
          video.pause();
          playBtn.style.opacity = '1';
        }
      });
      
      video.addEventListener('ended', () => {
        playBtn.style.opacity = '1';
      });
    }
  },
  
  // Initialize accordion
  initAccordion: function(accordion) {
    const items = accordion.querySelectorAll('.accordion-item');
    
    items.forEach(item => {
      const header = item.querySelector('.accordion-header');
      const content = item.querySelector('.accordion-content');
      
      if (header && content) {
        header.addEventListener('click', () => {
          // Close other items
          items.forEach(otherItem => {
            if (otherItem !== item && otherItem.classList.contains('active')) {
              otherItem.classList.remove('active');
              otherItem.querySelector('.accordion-content').style.maxHeight = '0';
            }
          });
          
          // Toggle current item
          item.classList.toggle('active');
          
          if (item.classList.contains('active')) {
            content.style.maxHeight = content.scrollHeight + 'px';
          } else {
            content.style.maxHeight = '0';
          }
        });
      }
    });
  },
  
  // Initialize tabs
  initTabs: function(tabs) {
    const tabButtons = tabs.querySelectorAll('.tab-btn');
    const tabPanes = tabs.querySelectorAll('.tab-pane');
    
    tabButtons.forEach(button => {
      button.addEventListener('click', () => {
        const tabId = button.dataset.tab;
        
        // Update active button
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Show corresponding pane
        tabPanes.forEach(pane => {
          pane.classList.remove('active');
          if (pane.id === tabId) {
            pane.classList.add('active');
          }
        });
      });
    });
  },
  
  // Update page title from SEO settings
  updatePageTitle: function() {
    const seoCache = localStorage.getItem('website_seo');
    if (seoCache) {
      const seo = JSON.parse(seoCache);
      if (seo.title) {
        document.title = seo.title;
      }
    }
  },
  
  // Load more news/articles
  loadMoreContent: async function(button) {
    const container = button.closest('.load-more-container');
    const target = container.dataset.target;
    const page = parseInt(container.dataset.page) || 2;
    
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Chargement...';
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In production, you would fetch real data
      const newContent = `
        <div class="news-card glass-card">
          <div class="news-image">
            <img src="https://via.placeholder.com/400x250" alt="Nouvelle actualité">
          </div>
          <div class="news-content">
            <div class="news-date">${new Date().toLocaleDateString('fr-FR')}</div>
            <h3 class="news-title">Nouvelle actualité chargée dynamiquement</h3>
            <p class="news-excerpt">Ce contenu a été chargé via AJAX pour améliorer l'expérience utilisateur.</p>
            <a href="#" class="read-more">Lire la suite <i class="fas fa-arrow-right"></i></a>
          </div>
        </div>
      `;
      
      // Append new content
      const grid = document.querySelector(target);
      if (grid) {
        grid.innerHTML += newContent;
      }
      
      // Update page number
      container.dataset.page = page + 1;
      
      // Hide button if we've loaded enough
      if (page >= 3) { // Example limit
        button.style.display = 'none';
      }
      
    } catch (error) {
      console.error('Error loading more content:', error);
      button.textContent = 'Erreur, réessayer';
    } finally {
      button.disabled = false;
      button.textContent = 'Charger plus';
    }
  },
  
  // Share page
  sharePage: function(platform) {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title);
    const text = encodeURIComponent('Découvrez ce site web intéressant !');
    
    let shareUrl;
    
    switch(platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${title}%20${url}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=${title}&body=${text}%0A%0A${url}`;
        break;
      default:
        return;
    }
    
    window.open(shareUrl, '_blank', 'width=600,height=400');
  },
  
  // Back to top button
  initBackToTop: function() {
    const backToTop = document.createElement('button');
    backToTop.className = 'back-to-top';
    backToTop.innerHTML = '<i class="fas fa-chevron-up"></i>';
    backToTop.style.display = 'none';
    
    document.body.appendChild(backToTop);
    
    // Show/hide based on scroll
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backToTop.style.display = 'block';
      } else {
        backToTop.style.display = 'none';
      }
    });
    
    // Scroll to top on click
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  },
  
  // Cookie consent
  initCookieConsent: function() {
    if (!localStorage.getItem('cookies_accepted')) {
      const consentBanner = document.createElement('div');
      consentBanner.className = 'cookie-consent';
      consentBanner.innerHTML = `
        <div class="cookie-content">
          <p>Ce site utilise des cookies pour améliorer votre expérience. En continuant à naviguer, vous acceptez notre utilisation des cookies.</p>
          <div class="cookie-buttons">
            <button class="btn-accept">Accepter</button>
            <button class="btn-decline">Refuser</button>
            <a href="/privacy" class="btn-learn-more">En savoir plus</a>
          </div>
        </div>
      `;
      
      document.body.appendChild(consentBanner);
      
      // Add event listeners
      consentBanner.querySelector('.btn-accept').addEventListener('click', () => {
        localStorage.setItem('cookies_accepted', 'true');
        consentBanner.remove();
      });
      
      consentBanner.querySelector('.btn-decline').addEventListener('click', () => {
        localStorage.setItem('cookies_accepted', 'false');
        consentBanner.remove();
      });
    }
  },
  
  // Lazy loading images
  initLazyLoading: function() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });
    
    images.forEach(img => imageObserver.observe(img));
  },
  
  // Service worker registration (PWA)
  registerServiceWorker: function() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
          .then(registration => {
            console.log('ServiceWorker registered:', registration);
          })
          .catch(error => {
            console.log('ServiceWorker registration failed:', error);
          });
      });
    }
  },
  
  // Theme switcher (light/dark mode)
  initThemeSwitcher: function() {
    const themeToggle = document.querySelector('.theme-toggle');
    if (!themeToggle) return;
    
    // Check saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      
      // Update icon
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.className = newTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
      }
    });
  }
};

// Add CSS for main website
const mainWebsiteStyles = `
  /* Animation classes */
  .fade-in {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }
  
  .fade-in.animate {
    opacity: 1;
    transform: translateY(0);
  }
  
  .slide-up {
    opacity: 0;
    transform: translateY(40px);
    transition: opacity 0.8s ease, transform 0.8s ease;
  }
  
  .slide-up.animate {
    opacity: 1;
    transform: translateY(0);
  }
  
  .zoom-in {
    opacity: 0;
    transform: scale(0.9);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }
  
  .zoom-in.animate {
    opacity: 1;
    transform: scale(1);
  }
  
  /* Error states */
  .error {
    border-color: #ef4444 !important;
  }
  
  .valid {
    border-color: #10b981 !important;
  }
  
  /* Back to top button */
  .back-to-top {
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 50px;
    height: 50px;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    box-shadow: 0 4px 15px rgba(37, 99, 235, 0.3);
    z-index: 1000;
    transition: all 0.3s;
  }
  
  .back-to-top:hover {
    background: #1d4ed8;
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(37, 99, 235, 0.4);
  }
  
  /* Cookie consent */
  .cookie-consent {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    padding: 20px;
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
    z-index: 1000;
  }
  
  .cookie-content {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
  }
  
  .cookie-content p {
    margin: 0;
    flex: 1;
  }
  
  .cookie-buttons {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  
  .cookie-buttons button,
  .cookie-buttons a {
    padding: 10px 20px;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
  }
  
  .btn-accept {
    background: #2563eb;
    color: white;
    border: none;
  }
  
  .btn-decline {
    background: white;
    color: #374151;
    border: 1px solid #d1d5db;
  }
  
  .btn-learn-more {
    color: #2563eb;
    text-decoration: none;
  }
  
  /* Lightbox */
  .lightbox {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.9);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .lightbox-content {
    position: relative;
    max-width: 90%;
    max-height: 90%;
  }
  
  .lightbox-content img {
    max-width: 100%;
    max-height: 80vh;
    object-fit: contain;
  }
  
  .lightbox-close {
    position: absolute;
    top: -40px;
    right: 0;
    background: none;
    border: none;
    color: white;
    font-size: 30px;
    cursor: pointer;
  }
  
  .lightbox-caption {
    position: absolute;
    bottom: -40px;
    left: 0;
    right: 0;
    color: white;
    text-align: center;
    padding: 10px;
  }
  
  /* Map placeholder */
  .map-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 400px;
    background: #f3f4f6;
    border-radius: 12px;
    color: #6b7280;
  }
  
  .map-placeholder i {
    font-size: 48px;
    margin-bottom: 15px;
  }
  
  /* Video player */
  .video-player {
    position: relative;
  }
  
  .play-btn {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 80px;
    height: 80px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    border: none;
    border-radius: 50%;
    font-size: 30px;
    cursor: pointer;
    transition: opacity 0.3s;
  }
  
  .play-btn:hover {
    background: rgba(0, 0, 0, 0.9);
  }
  
  /* Accordion */
  .accordion-item {
    margin-bottom: 10px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    overflow: hidden;
  }
  
  .accordion-header {
    padding: 20px;
    background: #f9fafb;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  }
  
  .accordion-header:hover {
    background: #f3f4f6;
  }
  
  .accordion-content {
    padding: 0 20px;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;
  }
  
  .accordion-item.active .accordion-content {
    padding: 20px;
    max-height: 1000px;
  }
  
  /* Tabs */
  .tabs-header {
    display: flex;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .tab-btn {
    padding: 15px 30px;
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    cursor: pointer;
    font-weight: 500;
    color: #6b7280;
  }
  
  .tab-btn:hover {
    color: #374151;
  }
  
  .tab-btn.active {
    color: #2563eb;
    border-bottom-color: #2563eb;
  }
  
  .tab-pane {
    display: none;
    padding: 30px 0;
  }
  
  .tab-pane.active {
    display: block;
  }
  
  /* Load more button */
  .load-more-container {
    text-align: center;
    margin-top: 40px;
  }
  
  .btn-load-more {
    padding: 15px 40px;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 50px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
  }
  
  .btn-load-more:hover:not(:disabled) {
    background: #1d4ed8;
    transform: translateY(-2px);
  }
  
  .btn-load-more:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  
  /* Theme switcher */
  .theme-toggle {
    background: none;
    border: none;
    color: currentColor;
    cursor: pointer;
    font-size: 20px;
  }
  
  /* Dark theme */
  [data-theme="dark"] {
    --text-dark: #f3f4f6;
    --text-gray: #d1d5db;
    --light-bg: #1f2937;
    --light-bg-secondary: #374151;
    --card-bg: #374151;
    --border-color: #4b5563;
  }
  
  [data-theme="dark"] .glass-card {
    background: rgba(55, 65, 81, 0.8);
  }
  
  [data-theme="dark"] header {
    background: rgba(31, 41, 55, 0.8);
  }
`;

// Add styles to document
const mainStyleSheet = document.createElement('style');
mainStyleSheet.textContent = mainWebsiteStyles;
document.head.appendChild(mainStyleSheet);

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  WebsiteMain.init();
});

// Export for use in other files
window.WebsiteMain = WebsiteMain;