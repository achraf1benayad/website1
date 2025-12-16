// API Service for Admin Dashboard
const APIService = {
  baseURL: window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : '/api',
  
  // Get authentication header
  getAuthHeader: function() {
    const token = localStorage.getItem('admin_token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  },
  
  // Verify token
  verifyToken: async function() {
    try {
      const response = await fetch(`${this.baseURL}/auth/verify`, {
        headers: this.getAuthHeader()
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  },
  
  // Login
  login: async function(email, password) {
    const response = await fetch(`${this.baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    
    const data = await response.json();
    localStorage.setItem('admin_token', data.token);
    localStorage.setItem('admin_user', JSON.stringify(data.user));
    return data;
  },
  
  // Logout
  logout: async function() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
  },
  
  // Get sections
  getSections: async function() {
    const response = await fetch(`${this.baseURL}/sections`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Get single section
  getSection: async function(id) {
    const response = await fetch(`${this.baseURL}/sections/${id}`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Create section
  createSection: async function(sectionData) {
    const response = await fetch(`${this.baseURL}/sections`, {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify(sectionData)
    });
    return response.json();
  },
  
  // Update section
  updateSection: async function(id, sectionData) {
    const response = await fetch(`${this.baseURL}/sections/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeader(),
      body: JSON.stringify(sectionData)
    });
    return response.json();
  },
  
  // Delete section
  deleteSection: async function(id) {
    const response = await fetch(`${this.baseURL}/sections/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Reorder sections
  reorderSections: async function(orderData) {
    const response = await fetch(`${this.baseURL}/sections/reorder`, {
      method: 'PUT',
      headers: this.getAuthHeader(),
      body: JSON.stringify({ order: orderData })
    });
    return response.json();
  },
  
  // Get navigation
  getNavigation: async function() {
    const response = await fetch(`${this.baseURL}/navigation`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Update navigation
  updateNavigation: async function(navigationData) {
    const response = await fetch(`${this.baseURL}/navigation`, {
      method: 'PUT',
      headers: this.getAuthHeader(),
      body: JSON.stringify(navigationData)
    });
    return response.json();
  },
  
  // Get content
  getContent: async function(type = 'all', id = null) {
    const url = id 
      ? `${this.baseURL}/content/${type}/${id}`
      : `${this.baseURL}/content/${type}`;
    
    const response = await fetch(url, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Create content
  createContent: async function(contentData) {
    const response = await fetch(`${this.baseURL}/content`, {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify(contentData)
    });
    return response.json();
  },
  
  // Update content
  updateContent: async function(type, id, contentData) {
    const response = await fetch(`${this.baseURL}/content/${type}/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeader(),
      body: JSON.stringify(contentData)
    });
    return response.json();
  },
  
  // Delete content
  deleteContent: async function(type, id) {
    const response = await fetch(`${this.baseURL}/content/${type}/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Get media
  getMedia: async function() {
    const response = await fetch(`${this.baseURL}/media`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Upload image
  uploadImage: async function(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${this.baseURL}/media/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
      },
      body: formData
    });
    return response.json();
  },
  
  // Delete media
  deleteMedia: async function(id) {
    const response = await fetch(`${this.baseURL}/media/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Get SEO settings
  getSEO: async function() {
    const response = await fetch(`${this.baseURL}/seo`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Update SEO settings
  updateSEO: async function(seoData) {
    const response = await fetch(`${this.baseURL}/seo`, {
      method: 'PUT',
      headers: this.getAuthHeader(),
      body: JSON.stringify(seoData)
    });
    return response.json();
  },
  
  // Get analytics
  getAnalytics: async function(period = '7days') {
    const response = await fetch(`${this.baseURL}/analytics?period=${period}`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Get users
  getUsers: async function() {
    const response = await fetch(`${this.baseURL}/users`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Create backup
  createBackup: async function() {
    const response = await fetch(`${this.baseURL}/backup`, {
      method: 'POST',
      headers: this.getAuthHeader()
    });
    return response.json();
  },
  
  // Get backups
  getBackups: async function() {
    const response = await fetch(`${this.baseURL}/backups`, {
      headers: this.getAuthHeader()
    });
    return response.json();
  }
};

// Export for use in other files
window.APIService = APIService;