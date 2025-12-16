// Admin Dashboard Controller
const AdminDashboard = {
  // Initialize dashboard
  init: function() {
    this.checkAuth();
    this.initCharts();
    this.initNavigation();
    this.loadStats();
    this.initEventListeners();
  },
  
  // Check authentication
  checkAuth: function() {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      window.location.href = '/admin/login.html';
      return;
    }
    
    // Verify token with server
    APIService.verifyToken().then(response => {
      if (!response) {
        this.logout();
      }
    }).catch(() => {
      // For demo purposes, don't auto-logout
      console.log('Using demo mode');
    });
  },
  
  // Initialize navigation
  initNavigation: function() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active class from all items
        navItems.forEach(i => i.classList.remove('active'));
        
        // Add active class to clicked item
        item.classList.add('active');
        
        // Show corresponding section
        const sectionId = item.dataset.section;
        this.showSection(sectionId);
      });
    });
  },
  
  // Show section
  showSection: function(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(`${sectionId}-section`);
    if (targetSection) {
      targetSection.classList.add('active');
      
      // Update page title
      this.updatePageTitle(sectionId);
      
      // Load section data if needed
      this.loadSectionData(sectionId);
    }
  },
  
  // Update page title
  updatePageTitle: function(sectionId) {
    const titles = {
      dashboard: { title: 'Dashboard', subtitle: 'Vue d\'ensemble du site' },
      sections: { title: 'Sections', subtitle: 'Gestion des sections du site' },
      navigation: { title: 'Navigation', subtitle: 'Gestion du menu' },
      content: { title: 'Contenu', subtitle: 'Éditeur de contenu' },
      media: { title: 'Média', subtitle: 'Bibliothèque multimédia' },
      seo: { title: 'SEO', subtitle: 'Optimisation pour les moteurs de recherche' },
      analytics: { title: 'Analytics', subtitle: 'Statistiques du site' },
      users: { title: 'Utilisateurs', subtitle: 'Gestion des comptes' },
      settings: { title: 'Paramètres', subtitle: 'Configuration du site' },
      backup: { title: 'Sauvegarde', subtitle: 'Gestion des sauvegardes' }
    };
    
    const section = titles[sectionId] || titles.dashboard;
    document.getElementById('page-title').textContent = section.title;
    document.getElementById('page-subtitle').textContent = section.subtitle;
  },
  
  // Load section data
  loadSectionData: function(sectionId) {
    switch(sectionId) {
      case 'sections':
        SectionsManager.loadSections();
        break;
      case 'navigation':
        NavigationManager.loadNavigation();
        break;
      case 'content':
        ContentManager.loadContent();
        break;
      case 'media':
        MediaManager.loadMedia();
        break;
      case 'seo':
        SEOManager.loadSEO();
        break;
      case 'analytics':
        AnalyticsManager.loadAnalytics();
        break;
      case 'settings':
        SettingsManager.loadSettings();
        break;
      case 'backup':
        BackupManager.loadBackups();
        break;
    }
  },
  
  // Initialize charts
  initCharts: function() {
    // Traffic Chart
    const trafficCtx = document.getElementById('trafficChart')?.getContext('2d');
    if (trafficCtx) {
      new Chart(trafficCtx, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [{
            label: 'Visites',
            data: [1200, 1900, 3000, 5000, 2000, 3000],
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { display: false }
            },
            x: {
              grid: { display: false }
            }
          }
        }
      });
    }
    
    // Sources Chart
    const sourcesCtx = document.getElementById('sourcesChart')?.getContext('2d');
    if (sourcesCtx) {
      new Chart(sourcesCtx, {
        type: 'doughnut',
        data: {
          labels: ['Direct', 'Social', 'Search', 'Referral'],
          datasets: [{
            data: [40, 20, 30, 10],
            backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6']
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'bottom'
            }
          }
        }
      });
    }
  },
  
  // Load statistics
  loadStats: async function() {
    try {
      const analytics = await APIService.getAnalytics('7days');
      // Update stats cards with real data
      console.log('Analytics loaded:', analytics);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  },
  
  // Initialize event listeners
  initEventListeners: function() {
    // Global search
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        this.openSearch();
      }
    });
    
    // Media upload
    const uploadInput = document.getElementById('media-upload-input');
    if (uploadInput) {
      uploadInput.addEventListener('change', (e) => {
        MediaManager.handleUpload(e.target.files);
      });
    }
    
    // View site button
    const viewSiteBtn = document.querySelector('.btn-view-site');
    if (viewSiteBtn) {
      viewSiteBtn.addEventListener('click', () => {
        window.open('../index.html', '_blank');
      });
    }
  },
  
  // Open search modal
  openSearch: function() {
    // Implement search functionality
    console.log('Search opened');
  },
  
  // Logout
  logout: function() {
    APIService.logout().finally(() => {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/admin/login.html';
    });
  },
  
  // Show notification
  showNotification: function(message, type = 'info') {
    const types = {
      success: { icon: 'check-circle', color: '#10b981' },
      error: { icon: 'times-circle', color: '#ef4444' },
      warning: { icon: 'exclamation-triangle', color: '#f59e0b' },
      info: { icon: 'info-circle', color: '#2563eb' }
    };
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
      <div class="notification-content" style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${types[type].color};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
      ">
        <i class="fas fa-${types[type].icon}"></i>
        <span>${message}</span>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 3000);
    
    // Add CSS for animations
    if (!document.getElementById('notification-styles')) {
      const style = document.createElement('style');
      style.id = 'notification-styles';
      style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }
};

// Export for use in other files
window.AdminDashboard = AdminDashboard;