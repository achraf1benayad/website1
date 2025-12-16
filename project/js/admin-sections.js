// Sections Management Module
const SectionsManager = {
  // Initialize sections manager
  init: function() {
    this.loadSections();
    this.initEventListeners();
    this.initTemplates();
  },
  
  // Load sections from server
  loadSections: async function() {
    try {
      const response = await APIService.getSections();
      this.renderSectionsList(response.data);
    } catch (error) {
      console.error('Error loading sections:', error);
      AdminDashboard.showNotification('Erreur de chargement des sections', 'error');
    }
  },
  
  // Render sections list
  renderSectionsList: function(sections) {
    const list = document.getElementById('sections-list');
    if (!list) return;
    
    list.innerHTML = '';
    
    if (!sections || sections.length === 0) {
      sections = Website.config.sections;
    }
    
    sections.sort((a, b) => (a.order || 0) - (b.order || 0));
    
    sections.forEach(section => {
      const sectionElement = this.createSectionElement(section);
      list.appendChild(sectionElement);
    });
  },
  
  // Create section element
  createSectionElement: function(section) {
    const div = document.createElement('div');
    div.className = 'section-item';
    div.dataset.id = section.id;
    
    const isActive = section.status !== 'disabled';
    const isVisible = section.visible !== false;
    
    div.innerHTML = `
      <div class="section-info">
        <div class="section-header">
          <h4>${section.name}</h4>
          <div class="section-meta">
            <span class="section-id">ID: ${section.id}</span>
            <span class="section-type">Type: ${section.type}</span>
          </div>
        </div>
        <p class="section-description">${section.description || 'Aucune description'}</p>
        <div class="section-stats">
          <span class="stat">
            <i class="fas fa-${isActive ? 'check-circle' : 'times-circle'}"></i>
            ${isActive ? 'Active' : 'Désactivée'}
          </span>
          <span class="stat">
            <i class="fas fa-${isVisible ? 'eye' : 'eye-slash'}"></i>
            ${isVisible ? 'Visible' : 'Cachée'}
          </span>
          <span class="stat">
            <i class="fas fa-sort-numeric-up"></i>
            Ordre: ${section.order || 1}
          </span>
          ${section.updatedAt ? `
            <span class="stat">
              <i class="fas fa-clock"></i>
              Modifiée: ${this.formatDate(section.updatedAt)}
            </span>
          ` : ''}
        </div>
      </div>
      <div class="section-actions">
        <button class="btn-action btn-toggle-active" title="${isActive ? 'Désactiver' : 'Activer'}">
          <i class="fas fa-${isActive ? 'toggle-on' : 'toggle-off'}"></i>
        </button>
        <button class="btn-action btn-toggle-visible" title="${isVisible ? 'Cacher' : 'Afficher'}">
          <i class="fas fa-${isVisible ? 'eye' : 'eye-slash'}"></i>
        </button>
        <button class="btn-action btn-edit-section" title="Éditer">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn-action btn-move-up" title="Déplacer vers le haut">
          <i class="fas fa-arrow-up"></i>
        </button>
        <button class="btn-action btn-move-down" title="Déplacer vers le bas">
          <i class="fas fa-arrow-down"></i>
        </button>
        <button class="btn-action btn-delete-section" title="Supprimer">
          <i class="fas fa-trash"></i>
        </button>
        <button class="btn-action btn-preview-section" title="Prévisualiser">
          <i class="fas fa-eye"></i>
        </button>
      </div>
    `;
    
    return div;
  },
  
  // Initialize event listeners
  initEventListeners: function() {
    // Add section button
    const addBtn = document.querySelector('.btn-add-section');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        this.openAddSectionModal();
      });
    }
    
    // Delegate events for section actions
    document.addEventListener('click', (e) => {
      const sectionItem = e.target.closest('.section-item');
      if (!sectionItem) return;
      
      const sectionId = sectionItem.dataset.id;
      
      if (e.target.closest('.btn-toggle-active')) {
        this.toggleActive(sectionId);
      }
      
      if (e.target.closest('.btn-toggle-visible')) {
        this.toggleVisible(sectionId);
      }
      
      if (e.target.closest('.btn-edit-section')) {
        this.editSection(sectionId);
      }
      
      if (e.target.closest('.btn-move-up')) {
        this.moveSection(sectionId, 'up');
      }
      
      if (e.target.closest('.btn-move-down')) {
        this.moveSection(sectionId, 'down');
      }
      
      if (e.target.closest('.btn-delete-section')) {
        this.deleteSection(sectionId);
      }
      
      if (e.target.closest('.btn-preview-section')) {
        this.previewSection(sectionId);
      }
    });
    
    // Save order button
    const saveOrderBtn = document.querySelector('.btn-save-sections-order');
    if (saveOrderBtn) {
      saveOrderBtn.addEventListener('click', () => {
        this.saveOrder();
      });
    }
  },
  
  // Initialize templates
  initTemplates: function() {
    this.templates = {
      hero: {
        name: 'Section Hero',
        type: 'hero',
        description: 'Section principale avec titre, sous-titre et call-to-action',
        defaultContent: {
          title: 'Votre titre principal',
          subtitle: 'Votre sous-titre descriptif',
          ctaText: 'Action principale',
          ctaLink: '#',
          backgroundImage: ''
        }
      },
      about: {
        name: 'Section À propos',
        type: 'about',
        description: 'Présentation de l\'entreprise avec statistiques',
        defaultContent: {
          title: 'À propos de nous',
          description: 'Description de votre entreprise...',
          stats: [
            { number: '15+', label: 'Années d\'expérience' },
            { number: '200+', label: 'Clients satisfaits' },
            { number: '50+', label: 'Experts techniques' },
            { number: '100%', label: 'Engagement qualité' }
          ]
        }
      },
      services: {
        name: 'Section Services',
        type: 'services',
        description: 'Présentation des services avec icônes',
        defaultContent: {
          title: 'Nos Services',
          services: [
            {
              icon: 'fas fa-network-wired',
              title: 'Infrastructure IT',
              description: 'Description du service...'
            },
            {
              icon: 'fas fa-shield-alt',
              title: 'Cybersécurité',
              description: 'Description du service...'
            }
          ]
        }
      },
      contact: {
        name: 'Section Contact',
        type: 'contact',
        description: 'Formulaire de contact et informations',
        defaultContent: {
          title: 'Contactez-nous',
          formTitle: 'Envoyez-nous un message',
          info: [
            { icon: 'fas fa-map-marker-alt', title: 'Adresse', content: 'Votre adresse' },
            { icon: 'fas fa-phone', title: 'Téléphone', content: '+212 XXX XXX XXX' },
            { icon: 'fas fa-envelope', title: 'Email', content: 'contact@votreentreprise.com' }
          ]
        }
      }
    };
  },
  
  // Toggle section active state
  toggleActive: async function(sectionId) {
    try {
      const response = await APIService.getSection(sectionId);
      const section = response.data;
      
      const newStatus = section.status === 'active' ? 'disabled' : 'active';
      
      await APIService.updateSection(sectionId, {
        ...section,
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      
      AdminDashboard.showNotification(`Section ${newStatus === 'active' ? 'activée' : 'désactivée'}`, 'success');
      this.loadSections(); // Refresh list
      
    } catch (error) {
      console.error('Error toggling section:', error);
      AdminDashboard.showNotification('Erreur lors de la modification', 'error');
    }
  },
  
  // Toggle section visibility
  toggleVisible: async function(sectionId) {
    try {
      const response = await APIService.getSection(sectionId);
      const section = response.data;
      
      const newVisibility = section.visible === false ? true : false;
      
      await APIService.updateSection(sectionId, {
        ...section,
        visible: newVisibility,
        updatedAt: new Date().toISOString()
      });
      
      AdminDashboard.showNotification(`Section ${newVisibility ? 'visible' : 'cachée'}`, 'success');
      this.loadSections(); // Refresh list
      
    } catch (error) {
      console.error('Error toggling visibility:', error);
      AdminDashboard.showNotification('Erreur lors de la modification', 'error');
    }
  },
  
  // Edit section
  editSection: async function(sectionId) {
    try {
      const response = await APIService.getSection(sectionId);
      const section = response.data;
      
      this.openSectionEditor(section);
      
    } catch (error) {
      console.error('Error loading section:', error);
      AdminDashboard.showNotification('Erreur de chargement de la section', 'error');
    }
  },
  
  // Move section up or down
  moveSection: async function(sectionId, direction) {
    try {
      const response = await APIService.getSections();
      let sections = response.data;
      
      const currentIndex = sections.findIndex(s => s.id === sectionId);
      if (currentIndex === -1) return;
      
      const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      
      if (newIndex >= 0 && newIndex < sections.length) {
        // Swap sections
        [sections[currentIndex], sections[newIndex]] = [sections[newIndex], sections[currentIndex]];
        
        // Update order values
        sections.forEach((section, index) => {
          section.order = index + 1;
        });
        
        await APIService.reorderSections(sections.map(s => ({ id: s.id, order: s.order })));
        
        AdminDashboard.showNotification('Ordre mis à jour', 'success');
        this.loadSections(); // Refresh list
        
      }
    } catch (error) {
      console.error('Error moving section:', error);
      AdminDashboard.showNotification('Erreur lors du déplacement', 'error');
    }
  },
  
  // Delete section
  deleteSection: async function(sectionId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette section ?')) {
      return;
    }
    
    try {
      await APIService.deleteSection(sectionId);
      AdminDashboard.showNotification('Section supprimée', 'success');
      this.loadSections(); // Refresh list
    } catch (error) {
      console.error('Error deleting section:', error);
      AdminDashboard.showNotification('Erreur lors de la suppression', 'error');
    }
  },
  
  // Preview section
  previewSection: function(sectionId) {
    // Open preview in new window or iframe
    const previewWindow = window.open('', '_blank');
    previewWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prévisualisation: Section ${sectionId}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .preview-container { max-width: 1200px; margin: 0 auto; }
          .preview-header { 
            background: #2563eb; 
            color: white; 
            padding: 20px; 
            border-radius: 8px; 
            margin-bottom: 30px; 
          }
        </style>
      </head>
      <body>
        <div class="preview-container">
          <div class="preview-header">
            <h1>Prévisualisation de la section: ${sectionId}</h1>
            <p>Cette section sera affichée sur votre site web</p>
          </div>
          <div id="section-content">
            Chargement...
          </div>
        </div>
        <script>
          // Load section content
          const sectionId = '${sectionId}';
          const cachedSections = localStorage.getItem('website_sections');
          if (cachedSections) {
            const sections = JSON.parse(cachedSections);
            if (sections[sectionId]) {
              document.getElementById('section-content').innerHTML = sections[sectionId];
            }
          }
        </script>
      </body>
      </html>
    `);
    previewWindow.document.close();
  },
  
  // Open add section modal
  openAddSectionModal: function() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'add-section-modal';
    
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2>Ajouter une nouvelle section</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <form id="new-section-form">
            <div class="form-group">
              <label for="section-template">Modèle de section</label>
              <select id="section-template" required>
                <option value="">Choisir un modèle...</option>
                ${Object.entries(this.templates).map(([key, template]) => `
                  <option value="${key}">${template.name}</option>
                `).join('')}
                <option value="custom">Section personnalisée</option>
              </select>
            </div>
            
            <div id="template-preview" style="display: none;">
              <h4>Aperçu du modèle</h4>
              <div class="template-info">
                <p id="template-description"></p>
                <div class="template-screenshot" id="template-screenshot"></div>
              </div>
            </div>
            
            <div id="custom-fields" style="display: none;">
              <div class="form-group">
                <label for="section-name">Nom de la section *</label>
                <input type="text" id="section-name" required>
              </div>
              
              <div class="form-group">
                <label for="section-id">ID de la section *</label>
                <input type="text" id="section-id" required pattern="[a-z0-9\\-]+">
                <small class="help-text">Utilisez des minuscules, chiffres et tirets (ex: notre-equipe)</small>
              </div>
              
              <div class="form-group">
                <label for="section-type">Type de section</label>
                <select id="section-type">
                  <option value="custom">Personnalisée</option>
                  <option value="content">Contenu</option>
                  <option value="features">Fonctionnalités</option>
                  <option value="testimonials">Témoignages</option>
                  <option value="team">Équipe</option>
                  <option value="pricing">Tarifs</option>
                </select>
              </div>
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn-secondary" onclick="SectionsManager.closeModal()">
                Annuler
              </button>
              <button type="submit" class="btn-primary">
                Créer la section
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    this.initAddSectionForm();
  },
  
  // Initialize add section form
  initAddSectionForm: function() {
    const modal = document.getElementById('add-section-modal');
    
    // Close button
    modal.querySelector('.modal-close').addEventListener('click', () => {
      this.closeModal();
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal();
      }
    });
    
    // Template selection
    const templateSelect = document.getElementById('section-template');
    const previewDiv = document.getElementById('template-preview');
    const customFields = document.getElementById('custom-fields');
    
    templateSelect.addEventListener('change', (e) => {
      const templateKey = e.target.value;
      
      if (templateKey === 'custom') {
        previewDiv.style.display = 'none';
        customFields.style.display = 'block';
      } else if (templateKey && this.templates[templateKey]) {
        const template = this.templates[templateKey];
        
        document.getElementById('template-description').textContent = template.description;
        
        // Show template preview
        const screenshot = document.getElementById('template-screenshot');
        screenshot.innerHTML = `
          <div class="template-preview">
            <h5>${template.name}</h5>
            <p>Contenu par défaut:</p>
            <pre>${JSON.stringify(template.defaultContent, null, 2)}</pre>
          </div>
        `;
        
        previewDiv.style.display = 'block';
        customFields.style.display = 'none';
      } else {
        previewDiv.style.display = 'none';
        customFields.style.display = 'none';
      }
    });
    
    // Auto-generate ID from name
    const nameInput = document.getElementById('section-name');
    const idInput = document.getElementById('section-id');
    
    if (nameInput && idInput) {
      nameInput.addEventListener('blur', () => {
        if (!idInput.value) {
          const id = nameInput.value
            .toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim();
          idInput.value = id;
        }
      });
    }
    
    // Form submission
    const form = document.getElementById('new-section-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.createSection();
    });
  },
  
  // Create new section
  createSection: async function() {
    try {
      const templateKey = document.getElementById('section-template').value;
      
      if (!templateKey) {
        AdminDashboard.showNotification('Veuillez sélectionner un modèle', 'error');
        return;
      }
      
      let sectionData;
      
      if (templateKey === 'custom') {
        // Custom section
        sectionData = {
          id: document.getElementById('section-id').value,
          name: document.getElementById('section-name').value,
          type: document.getElementById('section-type').value,
          description: 'Section personnalisée',
          status: 'active',
          visible: true,
          order: this.getNextOrder(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      } else {
        // Template-based section
        const template = this.templates[templateKey];
        sectionData = {
          id: templateKey,
          name: template.name,
          type: template.type,
          description: template.description,
          content: template.defaultContent,
          status: 'active',
          visible: true,
          order: this.getNextOrder(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      }
      
      await APIService.createSection(sectionData);
      
      AdminDashboard.showNotification('Section créée avec succès', 'success');
      this.closeModal();
      this.loadSections(); // Refresh list
      
      // If not custom, also create the HTML template
      if (templateKey !== 'custom') {
        await this.createSectionTemplate(sectionData);
      }
      
    } catch (error) {
      console.error('Error creating section:', error);
      AdminDashboard.showNotification('Erreur lors de la création', 'error');
    }
  },
  
  // Create section template HTML
  createSectionTemplate: async function(sectionData) {
    try {
      // Generate HTML based on template type
      let html = '';
      
      switch(sectionData.type) {
        case 'hero':
          html = this.generateHeroTemplate(sectionData);
          break;
        case 'about':
          html = this.generateAboutTemplate(sectionData);
          break;
        case 'services':
          html = this.generateServicesTemplate(sectionData);
          break;
        case 'contact':
          html = this.generateContactTemplate(sectionData);
          break;
        default:
          html = this.generateGenericTemplate(sectionData);
      }
      
      // Save to server
      await APIService.updateContent('sections', sectionData.id, {
        html: html,
        data: sectionData.content
      });
      
      // Update cache
      const cachedSections = JSON.parse(localStorage.getItem('website_sections') || '{}');
      cachedSections[sectionData.id] = html;
      localStorage.setItem('website_sections', JSON.stringify(cachedSections));
      
    } catch (error) {
      console.error('Error creating template:', error);
    }
  },
  
  // Generate hero template HTML
  generateHeroTemplate: function(sectionData) {
    const content = sectionData.content || {};
    return `
      <section id="${sectionData.id}" class="hero-section" data-editable="${sectionData.id}">
        <div class="hero-content">
          <h1 class="hero-title" data-content-id="${sectionData.id}-title">
            ${content.title || 'Votre titre principal'}
          </h1>
          <p class="hero-subtitle" data-content-id="${sectionData.id}-subtitle">
            ${content.subtitle || 'Votre sous-titre descriptif'}
          </p>
          <div class="hero-actions">
            <a href="${content.ctaLink || '#'}" class="btn btn-primary" data-content-id="${sectionData.id}-cta">
              ${content.ctaText || 'Action principale'}
            </a>
          </div>
        </div>
      </section>
      
      <style>
        .hero-section {
          padding: 120px 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
        }
        .hero-title {
          font-size: 3.5rem;
          margin-bottom: 20px;
        }
        .hero-subtitle {
          font-size: 1.5rem;
          margin-bottom: 40px;
          opacity: 0.9;
        }
        .btn-primary {
          padding: 15px 40px;
          background: white;
          color: #667eea;
          border-radius: 50px;
          text-decoration: none;
          font-weight: 600;
        }
      </style>
    `;
  },
  
  // Generate about template HTML
  generateAboutTemplate: function(sectionData) {
    const content = sectionData.content || {};
    const stats = content.stats || [];
    
    const statsHtml = stats.map(stat => `
      <div class="stat-item glass-card">
        <div class="stat-number">${stat.number || '0'}</div>
        <div class="stat-label">${stat.label || 'Label'}</div>
      </div>
    `).join('');
    
    return `
      <section id="${sectionData.id}" class="about-section" data-editable="${sectionData.id}">
        <div class="section-container">
          <div class="section-title">
            <h2 data-content-id="${sectionData.id}-title">${content.title || 'À propos de nous'}</h2>
          </div>
          <div class="about-content" data-content-id="${sectionData.id}-description">
            <p>${content.description || 'Description de votre entreprise...'}</p>
          </div>
          ${statsHtml ? `
            <div class="about-stats">
              ${statsHtml}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  },
  
  // Generate services template HTML
  generateServicesTemplate: function(sectionData) {
    const content = sectionData.content || {};
    const services = content.services || [];
    
    const servicesHtml = services.map(service => `
      <div class="service-card glass-card" data-editable="${sectionData.id}-service-${service.title}">
        <div class="service-icon">
          <i class="${service.icon || 'fas fa-cog'}"></i>
        </div>
        <h3>${service.title || 'Service'}</h3>
        <p>${service.description || 'Description du service...'}</p>
      </div>
    `).join('');
    
    return `
      <section id="${sectionData.id}" class="services-section" data-editable="${sectionData.id}">
        <div class="section-container">
          <div class="section-title">
            <h2 data-content-id="${sectionData.id}-title">${content.title || 'Nos Services'}</h2>
          </div>
          <div class="service-cards">
            ${servicesHtml}
          </div>
        </div>
      </section>
    `;
  },
  
  // Generate contact template HTML
  generateContactTemplate: function(sectionData) {
    const content = sectionData.content || {};
    const info = content.info || [];
    
    const infoHtml = info.map(item => `
      <div class="contact-item glass-card">
        <i class="${item.icon || 'fas fa-info-circle'}"></i>
        <h3>${item.title || 'Info'}</h3>
        <p>${item.content || 'Contenu'}</p>
      </div>
    `).join('');
    
    return `
      <section id="${sectionData.id}" class="contact-section" data-editable="${sectionData.id}">
        <div class="section-container">
          <div class="section-title">
            <h2 data-content-id="${sectionData.id}-title">${content.title || 'Contactez-nous'}</h2>
          </div>
          <div class="contact-info">
            ${infoHtml}
          </div>
          <div class="contact-form glass-card">
            <h3>${content.formTitle || 'Envoyez-nous un message'}</h3>
            <form>
              <div class="form-group">
                <input type="text" placeholder="Votre nom" required>
              </div>
              <div class="form-group">
                <input type="email" placeholder="Votre email" required>
              </div>
              <div class="form-group">
                <textarea placeholder="Votre message" rows="5" required></textarea>
              </div>
              <button type="submit" class="btn-primary">Envoyer</button>
            </form>
          </div>
        </div>
      </section>
    `;
  },
  
  // Generate generic template HTML
  generateGenericTemplate: function(sectionData) {
    return `
      <section id="${sectionData.id}" class="generic-section" data-editable="${sectionData.id}">
        <div class="section-container">
          <div class="section-title">
            <h2 data-content-id="${sectionData.id}-title">${sectionData.name}</h2>
          </div>
          <div class="section-content" data-content-id="${sectionData.id}-content">
            <p>Contenu de la section ${sectionData.name}. Éditez ce contenu via le panneau d'administration.</p>
          </div>
        </div>
      </section>
      
      <style>
        .generic-section {
          padding: 80px 20px;
          background: #f8fafc;
        }
        .generic-section .section-content {
          max-width: 800px;
          margin: 0 auto;
          text-align: center;
        }
      </style>
    `;
  },
  
  // Open section editor
  openSectionEditor: function(section) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'section-editor-modal';
    
    modal.innerHTML = `
      <div class="modal-content large-modal">
        <div class="modal-header">
          <h2>Éditer la section: ${section.name}</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="section-editor-tabs">
            <div class="tabs-header">
              <button class="tab-btn active" data-tab="content">Contenu</button>
              <button class="tab-btn" data-tab="settings">Paramètres</button>
              <button class="tab-btn" data-tab="style">Style</button>
              <button class="tab-btn" data-tab="advanced">Avancé</button>
            </div>
            
            <div class="tabs-content">
              <div class="tab-pane active" id="content-tab">
                <form id="section-content-form">
                  <div class="form-group">
                    <label for="section-editor-title">Titre</label>
                    <input type="text" id="section-editor-title" value="${section.content?.title || ''}">
                  </div>
                  
                  <div class="form-group">
                    <label for="section-editor-content">Contenu</label>
                    <textarea id="section-editor-content" rows="10">${JSON.stringify(section.content || {}, null, 2)}</textarea>
                    <small class="help-text">Format JSON valide requis</small>
                  </div>
                </form>
              </div>
              
              <div class="tab-pane" id="settings-tab">
                <form id="section-settings-form">
                  <div class="form-group">
                    <label for="section-editor-name">Nom</label>
                    <input type="text" id="section-editor-name" value="${section.name}">
                  </div>
                  
                  <div class="form-row">
                    <div class="form-group">
                      <label for="section-editor-status">Statut</label>
                      <select id="section-editor-status">
                        <option value="active" ${section.status === 'active' ? 'selected' : ''}>Active</option>
                        <option value="disabled" ${section.status === 'disabled' ? 'selected' : ''}>Désactivée</option>
                      </select>
                    </div>
                    
                    <div class="form-group">
                      <label for="section-editor-visible">Visible</label>
                      <select id="section-editor-visible">
                        <option value="true" ${section.visible !== false ? 'selected' : ''}>Oui</option>
                        <option value="false" ${section.visible === false ? 'selected' : ''}>Non</option>
                      </select>
                    </div>
                    
                    <div class="form-group">
                      <label for="section-editor-order">Ordre</label>
                      <input type="number" id="section-editor-order" value="${section.order || 1}" min="1">
                    </div>
                  </div>
                </form>
              </div>
              
              <div class="tab-pane" id="style-tab">
                <form id="section-style-form">
                  <div class="form-group">
                    <label for="section-background">Couleur de fond</label>
                    <input type="color" id="section-background" value="${section.style?.background || '#ffffff'}">
                  </div>
                  
                  <div class="form-group">
                    <label for="section-text-color">Couleur du texte</label>
                    <input type="color" id="section-text-color" value="${section.style?.textColor || '#333333'}">
                  </div>
                  
                  <div class="form-group">
                    <label for="section-padding">Padding (px)</label>
                    <input type="text" id="section-padding" value="${section.style?.padding || '80px 20px'}">
                  </div>
                </form>
              </div>
              
              <div class="tab-pane" id="advanced-tab">
                <form id="section-advanced-form">
                  <div class="form-group">
                    <label for="section-classes">Classes CSS</label>
                    <input type="text" id="section-classes" value="${section.classes || ''}">
                  </div>
                  
                  <div class="form-group">
                    <label for="section-attributes">Attributs data</label>
                    <textarea id="section-attributes" rows="5">${JSON.stringify(section.dataAttributes || {}, null, 2)}</textarea>
                  </div>
                  
                  <div class="form-group">
                    <label for="section-scripts">Scripts personnalisés</label>
                    <textarea id="section-scripts" rows="5" placeholder="JavaScript personnalisé pour cette section"></textarea>
                  </div>
                </form>
              </div>
            </div>
          </div>
          
          <div class="section-editor-actions">
            <button class="btn-secondary" onclick="SectionsManager.closeEditor()">
              Annuler
            </button>
            <button class="btn-primary" onclick="SectionsManager.saveSection('${section.id}')">
              Enregistrer
            </button>
            <button class="btn-warning" onclick="SectionsManager.exportSection('${section.id}')">
              <i class="fas fa-download"></i> Exporter
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    this.initSectionEditor(section);
  },
  
  // Initialize section editor
  initSectionEditor: function(section) {
    const modal = document.getElementById('section-editor-modal');
    
    // Close button
    modal.querySelector('.modal-close').addEventListener('click', () => {
      this.closeEditor();
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeEditor();
      }
    });
    
    // Tab switching
    modal.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.target.dataset.tab;
        
        // Update active tab
        modal.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        // Show corresponding pane
        modal.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
        modal.querySelector(`#${tab}-tab`).classList.add('active');
      });
    });
    
    // JSON validation for content
    const contentTextarea = document.getElementById('section-editor-content');
    if (contentTextarea) {
      contentTextarea.addEventListener('input', () => {
        try {
          JSON.parse(contentTextarea.value);
          contentTextarea.style.borderColor = '#10b981';
        } catch (e) {
          contentTextarea.style.borderColor = '#ef4444';
        }
      });
    }
  },
  
  // Save section
  saveSection: async function(sectionId) {
    try {
      const modal = document.getElementById('section-editor-modal');
      
      // Collect data from all forms
      const content = document.getElementById('section-editor-content').value;
      const name = document.getElementById('section-editor-name').value;
      const status = document.getElementById('section-editor-status').value;
      const visible = document.getElementById('section-editor-visible').value === 'true';
      const order = parseInt(document.getElementById('section-editor-order').value);
      
      // Parse JSON content
      let parsedContent;
      try {
        parsedContent = JSON.parse(content);
      } catch (e) {
        AdminDashboard.showNotification('Format JSON invalide dans le contenu', 'error');
        return;
      }
      
      const updateData = {
        name: name,
        content: parsedContent,
        status: status,
        visible: visible,
        order: order,
        updatedAt: new Date().toISOString()
      };
      
      await APIService.updateSection(sectionId, updateData);
      
      AdminDashboard.showNotification('Section mise à jour', 'success');
      this.closeEditor();
      this.loadSections(); // Refresh list
      
      // Regenerate HTML template
      await this.updateSectionTemplate(sectionId, updateData);
      
    } catch (error) {
      console.error('Error saving section:', error);
      AdminDashboard.showNotification('Erreur lors de la mise à jour', 'error');
    }
  },
  
  // Update section template
  updateSectionTemplate: async function(sectionId, sectionData) {
    try {
      // Get current section data
      const response = await APIService.getSection(sectionId);
      const section = { ...response.data, ...sectionData };
      
      // Regenerate HTML based on type
      let html;
      switch(section.type) {
        case 'hero':
          html = this.generateHeroTemplate(section);
          break;
        case 'about':
          html = this.generateAboutTemplate(section);
          break;
        case 'services':
          html = this.generateServicesTemplate(section);
          break;
        case 'contact':
          html = this.generateContactTemplate(section);
          break;
        default:
          html = this.generateGenericTemplate(section);
      }
      
      // Update content
      await APIService.updateContent('sections', sectionId, {
        html: html,
        data: section.content
      });
      
      // Update cache
      const cachedSections = JSON.parse(localStorage.getItem('website_sections') || '{}');
      cachedSections[sectionId] = html;
      localStorage.setItem('website_sections', JSON.stringify(cachedSections));
      
    } catch (error) {
      console.error('Error updating template:', error);
    }
  },
  
  // Export section
  exportSection: function(sectionId) {
    // Get section data
    const sectionItem = document.querySelector(`.section-item[data-id="${sectionId}"]`);
    if (!sectionItem) return;
    
    const sectionData = {
      id: sectionId,
      name: sectionItem.querySelector('h4').textContent,
      type: sectionItem.querySelector('.section-type').textContent.replace('Type: ', ''),
      status: sectionItem.querySelector('.fa-check-circle') ? 'active' : 'disabled',
      visible: !sectionItem.querySelector('.fa-eye-slash'),
      order: parseInt(sectionItem.querySelector('.fa-sort-numeric-up').parentElement.textContent.replace('Ordre: ', ''))
    };
    
    // Create download link
    const dataStr = JSON.stringify(sectionData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `section-${sectionId}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    AdminDashboard.showNotification('Section exportée', 'success');
  },
  
  // Save order of all sections
  saveOrder: async function() {
    try {
      const sections = Array.from(document.querySelectorAll('.section-item'));
      const orderData = sections.map((item, index) => ({
        id: item.dataset.id,
        order: index + 1
      }));
      
      await APIService.reorderSections(orderData);
      AdminDashboard.showNotification('Ordre des sections sauvegardé', 'success');
      
    } catch (error) {
      console.error('Error saving order:', error);
      AdminDashboard.showNotification('Erreur lors de la sauvegarde de l\'ordre', 'error');
    }
  },
  
  // Get next available order
  getNextOrder: function() {
    const items = document.querySelectorAll('.section-item');
    return items.length + 1;
  },
  
  // Close modal
  closeModal: function() {
    const modal = document.getElementById('add-section-modal');
    if (modal) {
      modal.remove();
    }
  },
  
  // Close editor
  closeEditor: function() {
    const modal = document.getElementById('section-editor-modal');
    if (modal) {
      modal.remove();
    }
  },
  
  // Format date
  formatDate: function(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }
};

// Add CSS for sections manager
const sectionsManagerStyles = `
  .sections-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .section-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    border-left: 4px solid #2563eb;
    transition: all 0.3s;
  }
  
  .section-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }
  
  .section-item.disabled {
    opacity: 0.6;
    border-left-color: #9ca3af;
  }
  
  .section-item.hidden {
    border-left-color: #f59e0b;
  }
  
  .section-info {
    flex: 1;
  }
  
  .section-header {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 10px;
  }
  
  .section-header h4 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }
  
  .section-meta {
    display: flex;
    gap: 10px;
    font-size: 12px;
    color: #6b7280;
  }
  
  .section-description {
    margin: 0 0 15px 0;
    color: #4b5563;
    font-size: 14px;
  }
  
  .section-stats {
    display: flex;
    gap: 20px;
  }
  
  .section-stats .stat {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    color: #6b7280;
  }
  
  .section-stats .stat i {
    font-size: 14px;
  }
  
  .section-stats .stat .fa-check-circle {
    color: #10b981;
  }
  
  .section-stats .stat .fa-times-circle {
    color: #ef4444;
  }
  
  .section-stats .stat .fa-eye {
    color: #3b82f6;
  }
  
  .section-stats .stat .fa-eye-slash {
    color: #f59e0b;
  }
  
  .section-stats .stat .fa-sort-numeric-up {
    color: #8b5cf6;
  }
  
  .section-stats .stat .fa-clock {
    color: #6b7280;
  }
  
  .section-actions {
    display: flex;
    gap: 8px;
  }
  
  .section-actions .btn-action {
    width: 36px;
    height: 36px;
    border: 1px solid #e5e7eb;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s;
  }
  
  .section-actions .btn-action:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
  }
  
  .btn-toggle-active:hover {
    color: #10b981;
    border-color: #10b981 !important;
  }
  
  .btn-toggle-visible:hover {
    color: #3b82f6;
    border-color: #3b82f6 !important;
  }
  
  .btn-edit-section:hover {
    color: #2563eb;
    border-color: #2563eb !important;
  }
  
  .btn-move-up:hover,
  .btn-move-down:hover {
    color: #8b5cf6;
    border-color: #8b5cf6 !important;
  }
  
  .btn-delete-section:hover {
    color: #ef4444;
    border-color: #ef4444 !important;
  }
  
  .btn-preview-section:hover {
    color: #f59e0b;
    border-color: #f59e0b !important;
  }
  
  .section-editor-tabs {
    margin-bottom: 30px;
  }
  
  .tabs-header {
    display: flex;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 20px;
  }
  
  .tab-btn {
    padding: 12px 24px;
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    cursor: pointer;
    font-weight: 500;
    color: #6b7280;
    transition: all 0.3s;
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
  }
  
  .tab-pane.active {
    display: block;
  }
  
  .section-editor-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #e5e7eb;
  }
  
  .template-preview {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 15px;
    margin-top: 10px;
  }
  
  .template-preview h5 {
    margin: 0 0 10px 0;
    color: #374151;
  }
  
  .template-preview pre {
    background: white;
    padding: 10px;
    border-radius: 6px;
    font-size: 12px;
    overflow: auto;
    max-height: 200px;
  }
`;

// Add styles to document
const sectionsStyleSheet = document.createElement('style');
sectionsStyleSheet.textContent = sectionsManagerStyles;
document.head.appendChild(sectionsStyleSheet);

// Export for use in other files
window.SectionsManager = SectionsManager;