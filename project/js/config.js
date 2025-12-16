// Website Configuration
const Website = {
  config: {
    name: "SEM - Smart Engineering & Management",
    description: "Solutions innovantes en ingénierie IT et télécoms",
    url: window.location.origin,
    apiUrl: window.location.hostname === 'localhost' 
      ? 'http://localhost:3000/api' 
      : '/api',
    sections: [
      { id: 'hero', name: 'Hero', type: 'hero', order: 1, status: 'active' },
      { id: 'about', name: 'À propos', type: 'about', order: 2, status: 'active' },
      { id: 'services', name: 'Services', type: 'services', order: 3, status: 'active' },
      { id: 'contact', name: 'Contact', type: 'contact', order: 4, status: 'active' }
    ],
    features: {
      adminPanel: true,
      seoManager: true,
      mediaLibrary: true,
      analytics: true,
      backup: true
    },
    social: {
      facebook: '#',
      twitter: '#',
      linkedin: '#',
      instagram: '#'
    }
  },
  
  // Initialize website
  init: function() {
    console.log('Website initialized');
    // This will be overridden by main.js
  },
  
  // Get configuration
  getConfig: function() {
    return this.config;
  },
  
  // Update configuration
  updateConfig: function(newConfig) {
    this.config = { ...this.config, ...newConfig };
    localStorage.setItem('website_config', JSON.stringify(this.config));
  },
  
  // Load configuration from localStorage
  loadConfig: function() {
    const savedConfig = localStorage.getItem('website_config');
    if (savedConfig) {
      this.config = { ...this.config, ...JSON.parse(savedConfig) };
    }
  },
  
  // Get section by ID
  getSection: function(sectionId) {
    return this.config.sections.find(section => section.id === sectionId);
  },
  
  // Add section
  addSection: function(sectionData) {
    this.config.sections.push(sectionData);
    this.saveConfig();
  },
  
  // Update section
  updateSection: function(sectionId, sectionData) {
    const index = this.config.sections.findIndex(s => s.id === sectionId);
    if (index >= 0) {
      this.config.sections[index] = { ...this.config.sections[index], ...sectionData };
      this.saveConfig();
    }
  },
  
  // Remove section
  removeSection: function(sectionId) {
    this.config.sections = this.config.sections.filter(s => s.id !== sectionId);
    this.saveConfig();
  },
  
  // Save configuration to localStorage
  saveConfig: function() {
    localStorage.setItem('website_config', JSON.stringify(this.config));
  }
};

// Load configuration on init
Website.loadConfig();

// Export for use in other files
window.Website = Website;