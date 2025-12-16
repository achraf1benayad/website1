// SEO Management Module
const SEOManager = {
  // Initialize SEO manager
  init: function() {
    this.loadSEO();
    this.initEventListeners();
    this.initTabs();
  },
  
  // Load SEO settings
  loadSEO: async function() {
    try {
      const response = await APIService.getSEO();
      this.renderSEOSettings(response.data);
    } catch (error) {
      console.error('Error loading SEO:', error);
      AdminDashboard.showNotification('Erreur de chargement des paramètres SEO', 'error');
    }
  },
  
  // Render SEO settings
  renderSEOSettings: function(seoData) {
    if (!seoData) return;
    
    // Global SEO
    if (seoData.global) {
      document.getElementById('site-title').value = seoData.global.title || '';
      document.getElementById('site-description').value = seoData.global.description || '';
      document.getElementById('site-keywords').value = seoData.global.keywords || '';
      document.getElementById('site-author').value = seoData.global.author || '';
      
      // Update preview
      this.updateSEOPreview(seoData.global);
    }
    
    // Pages SEO
    if (seoData.pages && seoData.pages.length > 0) {
      this.renderPagesSEO(seoData.pages);
    }
  },
  
  // Initialize event listeners
  initEventListeners: function() {
    // Global SEO form
    const globalForm = document.getElementById('seo-global-form');
    if (globalForm) {
      globalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveGlobalSEO();
      });
    }
    
    // Character count for description
    const descriptionInput = document.getElementById('site-description');
    const charCount = descriptionInput.parentElement.querySelector('.char-count');
    
    descriptionInput.addEventListener('input', () => {
      const count = descriptionInput.value.length;
      charCount.textContent = `${count}/160`;
      charCount.className = `char-count ${count > 160 ? 'over-limit' : ''}`;
      
      // Update preview in real-time
      this.updateSEOPreview({
        title: document.getElementById('site-title').value,
        description: descriptionInput.value
      });
    });
    
    // Title input updates preview
    document.getElementById('site-title').addEventListener('input', () => {
      this.updateSEOPreview({
        title: document.getElementById('site-title').value,
        description: document.getElementById('site-description').value
      });
    });
  },
  
  // Initialize tabs
  initTabs: function() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        // Update active tab
        tabButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Show corresponding pane
        document.querySelectorAll('.tab-pane').forEach(pane => {
          pane.classList.remove('active');
        });
        document.getElementById(`${tab}-tab`).classList.add('active');
      });
    });
  },
  
  // Update SEO preview
  updateSEOPreview: function(seoData) {
    const titleEl = document.getElementById('seo-preview-title');
    const descriptionEl = document.getElementById('seo-preview-description');
    const urlEl = document.getElementById('seo-preview-url');
    
    if (titleEl && seoData.title) {
      titleEl.textContent = seoData.title;
    }
    
    if (descriptionEl && seoData.description) {
      descriptionEl.textContent = seoData.description.length > 160 
        ? seoData.description.substring(0, 160) + '...'
        : seoData.description;
    }
    
    if (urlEl) {
      urlEl.textContent = window.location.origin;
    }
  },
  
  // Save global SEO
  saveGlobalSEO: async function() {
    try {
      const seoData = {
        title: document.getElementById('site-title').value,
        description: document.getElementById('site-description').value,
        keywords: document.getElementById('site-keywords').value,
        author: document.getElementById('site-author').value,
        updatedAt: new Date().toISOString()
      };
      
      // Get existing SEO data
      const existing = await APIService.getSEO();
      const updatedSEO = {
        ...existing.data,
        global: seoData
      };
      
      await APIService.updateSEO(updatedSEO);
      
      // Update cache
      localStorage.setItem('website_seo', JSON.stringify(updatedSEO));
      
      // Update live website meta tags
      this.updateLiveMetaTags(seoData);
      
      AdminDashboard.showNotification('Paramètres SEO enregistrés', 'success');
      
    } catch (error) {
      console.error('Error saving SEO:', error);
      AdminDashboard.showNotification('Erreur lors de l\'enregistrement SEO', 'error');
    }
  },
  
  // Update live website meta tags
  updateLiveMetaTags: function(seoData) {
    // Update main website if open
    const mainWebsite = window.opener || window.parent;
    if (mainWebsite && mainWebsite.document) {
      try {
        // Update meta tags
        if (seoData.title) {
          mainWebsite.document.title = seoData.title;
          const metaTitle = mainWebsite.document.querySelector('meta[property="og:title"]');
          if (metaTitle) metaTitle.setAttribute('content', seoData.title);
        }
        
        if (seoData.description) {
          const metaDesc = mainWebsite.document.querySelector('meta[name="description"]');
          if (metaDesc) metaDesc.setAttribute('content', seoData.description);
          
          const ogDesc = mainWebsite.document.querySelector('meta[property="og:description"]');
          if (ogDesc) ogDesc.setAttribute('content', seoData.description);
        }
        
        if (seoData.keywords) {
          const metaKeywords = mainWebsite.document.querySelector('meta[name="keywords"]');
          if (metaKeywords) metaKeywords.setAttribute('content', seoData.keywords);
        }
        
        if (seoData.author) {
          const metaAuthor = mainWebsite.document.querySelector('meta[name="author"]');
          if (metaAuthor) metaAuthor.setAttribute('content', seoData.author);
        }
        
      } catch (error) {
        console.log('Cannot update live website meta tags');
      }
    }
  },
  
  // Render pages SEO
  renderPagesSEO: function(pages) {
    const table = document.getElementById('seo-pages-table');
    if (!table) return;
    
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    pages.forEach(page => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>
          <strong>${page.name}</strong>
          <br><small>${page.path}</small>
        </td>
        <td>${page.title || 'Non défini'}</td>
        <td>${page.description ? page.description.substring(0, 100) + '...' : 'Non défini'}</td>
        <td>
          <button class="btn-action btn-edit-seo" data-page="${page.id}">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-action btn-preview-seo" data-page="${page.id}">
            <i class="fas fa-eye"></i>
          </button>
        </td>
      `;
      tbody.appendChild(row);
    });
    
    // Add event listeners for edit buttons
    document.querySelectorAll('.btn-edit-seo').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pageId = e.target.closest('.btn-edit-seo').dataset.page;
        this.editPageSEO(pageId);
      });
    });
  },
  
  // Edit page SEO
  editPageSEO: async function(pageId) {
    try {
      const response = await APIService.getSEO();
      const pages = response.data?.pages || [];
      const page = pages.find(p => p.id === pageId);
      
      if (!page) {
        AdminDashboard.showNotification('Page non trouvée', 'error');
        return;
      }
      
      this.openPageSEOEditor(page);
      
    } catch (error) {
      console.error('Error loading page SEO:', error);
      AdminDashboard.showNotification('Erreur de chargement', 'error');
    }
  },
  
  // Open page SEO editor
  openPageSEOEditor: function(page) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'page-seo-modal';
    
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2>SEO: ${page.name}</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <form id="page-seo-form">
            <input type="hidden" id="page-seo-id" value="${page.id}">
            
            <div class="form-group">
              <label for="page-seo-title">Titre SEO</label>
              <input type="text" id="page-seo-title" value="${page.title || ''}">
              <small class="help-text">50-60 caractères recommandés</small>
              <div class="char-count">${page.title?.length || 0}/60</div>
            </div>
            
            <div class="form-group">
              <label for="page-seo-description">Meta Description</label>
              <textarea id="page-seo-description" rows="3">${page.description || ''}</textarea>
              <small class="help-text">150-160 caractères recommandés</small>
              <div class="char-count">${page.description?.length || 0}/160</div>
            </div>
            
            <div class="form-group">
              <label for="page-seo-keywords">Mots-clés spécifiques</label>
              <input type="text" id="page-seo-keywords" value="${page.keywords || ''}">
            </div>
            
            <div class="form-group">
              <label for="page-seo-canonical">URL Canonique</label>
              <input type="url" id="page-seo-canonical" value="${page.canonical || ''}">
            </div>
            
            <div class="form-group">
              <label for="page-seo-robots">Directives Robots</label>
              <select id="page-seo-robots">
                <option value="index,follow" ${page.robots === 'index,follow' ? 'selected' : ''}>index, follow</option>
                <option value="noindex,follow" ${page.robots === 'noindex,follow' ? 'selected' : ''}>noindex, follow</option>
                <option value="index,nofollow" ${page.robots === 'index,nofollow' ? 'selected' : ''}>index, nofollow</option>
                <option value="noindex,nofollow" ${page.robots === 'noindex,nofollow' ? 'selected' : ''}>noindex, nofollow</option>
              </select>
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn-secondary" onclick="SEOManager.closePageSEOEditor()">
                Annuler
              </button>
              <button type="submit" class="btn-primary">
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    this.initPageSEOEditor(page);
  },
  
  // Initialize page SEO editor
  initPageSEOEditor: function(page) {
    const modal = document.getElementById('page-seo-modal');
    
    // Close button
    modal.querySelector('.modal-close').addEventListener('click', () => {
      this.closePageSEOEditor();
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closePageSEOEditor();
      }
    });
    
    // Character counts
    const titleInput = document.getElementById('page-seo-title');
    const descInput = document.getElementById('page-seo-description');
    
    titleInput.addEventListener('input', () => {
      const count = titleInput.value.length;
      titleInput.parentElement.querySelector('.char-count').textContent = `${count}/60`;
    });
    
    descInput.addEventListener('input', () => {
      const count = descInput.value.length;
      descInput.parentElement.querySelector('.char-count').textContent = `${count}/160`;
    });
    
    // Form submission
    const form = document.getElementById('page-seo-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.savePageSEO(page.id);
    });
  },
  
  // Save page SEO
  savePageSEO: async function(pageId) {
    try {
      const pageSEOData = {
        title: document.getElementById('page-seo-title').value,
        description: document.getElementById('page-seo-description').value,
        keywords: document.getElementById('page-seo-keywords').value,
        canonical: document.getElementById('page-seo-canonical').value,
        robots: document.getElementById('page-seo-robots').value,
        updatedAt: new Date().toISOString()
      };
      
      // Get existing SEO data
      const existing = await APIService.getSEO();
      const pages = existing.data?.pages || [];
      
      // Update or add page SEO
      const pageIndex = pages.findIndex(p => p.id === pageId);
      if (pageIndex >= 0) {
        pages[pageIndex] = { ...pages[pageIndex], ...pageSEOData };
      } else {
        pages.push({ id: pageId, ...pageSEOData });
      }
      
      const updatedSEO = {
        ...existing.data,
        pages: pages
      };
      
      await APIService.updateSEO(updatedSEO);
      
      // Update cache
      localStorage.setItem('website_seo', JSON.stringify(updatedSEO));
      
      AdminDashboard.showNotification('SEO de la page enregistré', 'success');
      this.closePageSEOEditor();
      this.loadSEO(); // Refresh list
      
    } catch (error) {
      console.error('Error saving page SEO:', error);
      AdminDashboard.showNotification('Erreur lors de l\'enregistrement', 'error');
    }
  },
  
  // Close page SEO editor
  closePageSEOEditor: function() {
    const modal = document.getElementById('page-seo-modal');
    if (modal) {
      modal.remove();
    }
  },
  
  // Generate sitemap
  generateSitemap: async function() {
    try {
      AdminDashboard.showNotification('Génération du sitemap en cours...', 'info');
      
      const response = await fetch(`${APIService.baseURL}/seo/sitemap`, {
        method: 'POST',
        headers: APIService.getAuthHeader()
      });
      
      if (response.ok) {
        AdminDashboard.showNotification('Sitemap généré avec succès', 'success');
      } else {
        throw new Error('Sitemap generation failed');
      }
    } catch (error) {
      console.error('Error generating sitemap:', error);
      AdminDashboard.showNotification('Erreur lors de la génération du sitemap', 'error');
    }
  },
  
  // Update robots.txt
  updateRobotsTxt: async function(content) {
    try {
      await APIService.updateSEO({
        robots: content,
        updatedAt: new Date().toISOString()
      });
      
      AdminDashboard.showNotification('robots.txt mis à jour', 'success');
    } catch (error) {
      console.error('Error updating robots.txt:', error);
      AdminDashboard.showNotification('Erreur lors de la mise à jour', 'error');
    }
  },
  
  // SEO Analysis
  analyzeSEO: async function() {
    try {
      AdminDashboard.showNotification('Analyse SEO en cours...', 'info');
      
      // Get current page data
      const seoData = await APIService.getSEO();
      const analysis = this.performSEOAnalysis(seoData.data);
      
      this.showSEOAnalysis(analysis);
      
    } catch (error) {
      console.error('Error analyzing SEO:', error);
      AdminDashboard.showNotification('Erreur lors de l\'analyse SEO', 'error');
    }
  },
  
  // Perform SEO analysis
  performSEOAnalysis: function(seoData) {
    const issues = [];
    const recommendations = [];
    const score = 100;
    
    // Check title
    const title = seoData.global?.title || '';
    if (!title) {
      issues.push('Le titre du site est manquant');
    } else if (title.length < 30 || title.length > 60) {
      recommendations.push(`Le titre (${title.length} caractères) devrait être entre 30-60 caractères`);
    }
    
    // Check description
    const description = seoData.global?.description || '';
    if (!description) {
      issues.push('La meta description est manquante');
    } else if (description.length < 120 || description.length > 160) {
      recommendations.push(`La description (${description.length} caractères) devrait être entre 120-160 caractères`);
    }
    
    // Check keywords
    const keywords = seoData.global?.keywords || '';
    if (!keywords) {
      recommendations.push('Ajoutez des mots-clés pour améliorer le référencement');
    }
    
    // Check pages
    if (!seoData.pages || seoData.pages.length === 0) {
      recommendations.push('Configurez le SEO pour chaque page importante');
    }
    
    return {
      score: Math.max(0, score - issues.length * 10),
      issues,
      recommendations,
      seoData
    };
  },
  
  // Show SEO analysis results
  showSEOAnalysis: function(analysis) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'seo-analysis-modal';
    
    modal.innerHTML = `
      <div class="modal-content large-modal">
        <div class="modal-header">
          <h2>Analyse SEO - Score: ${analysis.score}/100</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="analysis-score">
            <div class="score-circle" style="
              width: 120px;
              height: 120px;
              border-radius: 50%;
              background: conic-gradient(
                ${analysis.score >= 80 ? '#10b981' : analysis.score >= 60 ? '#f59e0b' : '#ef4444'} 
                ${analysis.score * 3.6}deg, 
                #e5e7eb 0deg
              );
              display: flex;
              align-items: center;
              justify-content: center;
              margin: 0 auto 30px;
            ">
              <div style="
                width: 100px;
                height: 100px;
                background: white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 32px;
                font-weight: 700;
              ">
                ${analysis.score}
              </div>
            </div>
          </div>
          
          ${analysis.issues.length > 0 ? `
            <div class="analysis-section">
              <h3><i class="fas fa-exclamation-triangle text-danger"></i> Problèmes critiques (${analysis.issues.length})</h3>
              <ul class="analysis-list">
                ${analysis.issues.map(issue => `<li>${issue}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          
          ${analysis.recommendations.length > 0 ? `
            <div class="analysis-section">
              <h3><i class="fas fa-lightbulb text-warning"></i> Recommandations (${analysis.recommendations.length})</h3>
              <ul class="analysis-list">
                ${analysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          
          <div class="analysis-actions">
            <button class="btn btn-primary" onclick="SEOManager.closeAnalysis()">
              Fermer
            </button>
            <button class="btn btn-success" onclick="SEOManager.applySEOResolutions()">
              <i class="fas fa-magic"></i> Appliquer les corrections
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close button
    modal.querySelector('.modal-close').addEventListener('click', () => {
      this.closeAnalysis();
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeAnalysis();
      }
    });
  },
  
  // Apply SEO resolutions
  applySEOResolutions: function() {
    // Auto-fix common SEO issues
    const title = document.getElementById('site-title').value;
    const description = document.getElementById('site-description').value;
    
    let fixesApplied = [];
    
    // Auto-fix title if empty
    if (!title) {
      document.getElementById('site-title').value = 'SEM - Smart Engineering & Management';
      fixesApplied.push('Titre ajouté');
    }
    
    // Auto-fix description if empty
    if (!description) {
      document.getElementById('site-description').value = 'Solutions innovantes en ingénierie IT et télécoms. Expert en cybersécurité, cloud et transformation digitale.';
      fixesApplied.push('Description ajoutée');
    }
    
    if (fixesApplied.length > 0) {
      AdminDashboard.showNotification(`Corrections appliquées: ${fixesApplied.join(', ')}`, 'success');
      this.saveGlobalSEO();
    }
    
    this.closeAnalysis();
  },
  
  // Close analysis
  closeAnalysis: function() {
    const modal = document.getElementById('seo-analysis-modal');
    if (modal) {
      modal.remove();
    }
  }
};

// Add CSS for SEO manager
const seoManagerStyles = `
  .seo-tabs {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }
  
  .tabs-header {
    display: flex;
    border-bottom: 1px solid var(--admin-border);
    background: var(--admin-bg);
  }
  
  .tab-btn {
    padding: 15px 25px;
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    cursor: pointer;
    font-weight: 500;
    color: var(--admin-gray);
    transition: all 0.3s;
  }
  
  .tab-btn:hover {
    color: var(--admin-dark);
  }
  
  .tab-btn.active {
    color: var(--admin-primary);
    border-bottom-color: var(--admin-primary);
    background: white;
  }
  
  .tab-pane {
    display: none;
    padding: 25px;
  }
  
  .tab-pane.active {
    display: block;
  }
  
  .char-count {
    text-align: right;
    font-size: 12px;
    color: var(--admin-gray);
    margin-top: 5px;
  }
  
  .char-count.over-limit {
    color: var(--admin-danger);
  }
  
  .analysis-section {
    margin-bottom: 25px;
    padding-bottom: 25px;
    border-bottom: 1px solid var(--admin-border);
  }
  
  .analysis-section:last-child {
    border-bottom: none;
  }
  
  .analysis-section h3 {
    margin: 0 0 15px;
    font-size: 16px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .analysis-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .analysis-list li {
    padding: 10px 15px;
    background: var(--admin-bg);
    margin-bottom: 8px;
    border-radius: 6px;
    border-left: 3px solid var(--admin-gray);
  }
  
  .analysis-list li:last-child {
    margin-bottom: 0;
  }
  
  .analysis-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid var(--admin-border);
  }
  
  .text-danger {
    color: var(--admin-danger) !important;
  }
  
  .text-warning {
    color: var(--admin-warning) !important;
  }
  
  .large-modal {
    max-width: 600px;
  }
`;

// Add styles to document
const seoStyleSheet = document.createElement('style');
seoStyleSheet.textContent = seoManagerStyles;
document.head.appendChild(seoStyleSheet);

// Export for use in other files
window.SEOManager = SEOManager;