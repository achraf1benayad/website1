// Content Management Module
const ContentManager = {
  // Initialize content manager
  init: function() {
    this.loadContent();
    this.initEventListeners();
    this.initDataTable();
  },
  
  // Load content from server
  loadContent: async function() {
    try {
      const response = await APIService.getContent('all');
      this.renderContentList(response.data);
    } catch (error) {
      console.error('Error loading content:', error);
      AdminDashboard.showNotification('Erreur de chargement du contenu', 'error');
    }
  },
  
  // Render content list
  renderContentList: function(content) {
    const tbody = document.querySelector('#content-table tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    content.forEach(item => {
      const row = document.createElement('tr');
      
      const statusClass = item.status === 'published' ? 'status-published' : 'status-draft';
      const statusText = item.status === 'published' ? 'Publié' : 'Brouillon';
      
      row.innerHTML = `
        <td>
          <div class="content-title">
            <strong>${item.title || 'Sans titre'}</strong>
            ${item.featured ? '<span class="badge-featured">⭐</span>' : ''}
          </div>
          ${item.excerpt ? `<small>${item.excerpt.substring(0, 100)}...</small>` : ''}
        </td>
        <td>
          <span class="content-type">${item.type || 'page'}</span>
        </td>
        <td>
          <span class="status-badge ${statusClass}">${statusText}</span>
        </td>
        <td>
          <div class="date-info">
            <div>${this.formatDate(item.createdAt)}</div>
            ${item.updatedAt !== item.createdAt ? 
              `<small>Modifié: ${this.formatDate(item.updatedAt)}</small>` : ''}
          </div>
        </td>
        <td>
          <div class="content-actions">
            <button class="btn-action btn-edit" data-id="${item.id}" title="Éditer">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-action btn-preview" data-id="${item.id}" title="Prévisualiser">
              <i class="fas fa-eye"></i>
            </button>
            <button class="btn-action btn-delete" data-id="${item.id}" title="Supprimer">
              <i class="fas fa-trash"></i>
            </button>
            <button class="btn-action btn-clone" data-id="${item.id}" title="Dupliquer">
              <i class="fas fa-copy"></i>
            </button>
          </div>
        </td>
      `;
      
      tbody.appendChild(row);
    });
    
    // Initialize DataTable
    if ($.fn.DataTable) {
      $('#content-table').DataTable({
        pageLength: 10,
        language: {
          url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/fr-FR.json'
        },
        order: [[3, 'desc']]
      });
    }
  },
  
  // Initialize event listeners
  initEventListeners: function() {
    // Content type filter
    const filter = document.getElementById('content-type-filter');
    if (filter) {
      filter.addEventListener('change', (e) => {
        this.filterContent(e.target.value);
      });
    }
    
    // Delegate events for action buttons
    document.addEventListener('click', (e) => {
      if (e.target.closest('.btn-edit')) {
        const id = e.target.closest('.btn-edit').dataset.id;
        this.editContent(id);
      }
      
      if (e.target.closest('.btn-preview')) {
        const id = e.target.closest('.btn-preview').dataset.id;
        this.previewContent(id);
      }
      
      if (e.target.closest('.btn-delete')) {
        const id = e.target.closest('.btn-delete').dataset.id;
        this.deleteContent(id);
      }
      
      if (e.target.closest('.btn-clone')) {
        const id = e.target.closest('.btn-clone').dataset.id;
        this.cloneContent(id);
      }
    });
    
    // New content button
    const newContentBtn = document.querySelector('.btn-new-content');
    if (newContentBtn) {
      newContentBtn.addEventListener('click', () => {
        this.createContent();
      });
    }
  },
  
  // Initialize DataTable
  initDataTable: function() {
    if ($.fn.DataTable && $('#content-table').length) {
      $('#content-table').DataTable({
        pageLength: 10,
        responsive: true,
        language: {
          url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/fr-FR.json'
        }
      });
    }
  },
  
  // Filter content by type
  filterContent: function(type) {
    const table = $('#content-table').DataTable();
    if (type === 'all') {
      table.search('').columns().search('').draw();
    } else {
      table.column(1).search(type).draw();
    }
  },
  
  // Edit content
  editContent: async function(id) {
    try {
      // Open content editor in a new modal
      this.openEditorModal(id);
    } catch (error) {
      console.error('Error editing content:', error);
      AdminDashboard.showNotification('Erreur lors de l\'édition', 'error');
    }
  },
  
  // Open editor modal
  openEditorModal: function(contentId = null) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'content-editor-modal';
    
    modal.innerHTML = `
      <div class="modal-content large-modal">
        <div class="modal-header">
          <h2>${contentId ? 'Éditer le contenu' : 'Nouveau contenu'}</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <form id="content-editor-form">
            <input type="hidden" id="edit-content-id" value="${contentId || ''}">
            
            <div class="form-row">
              <div class="form-group">
                <label for="edit-title">Titre *</label>
                <input type="text" id="edit-title" required>
              </div>
              
              <div class="form-group">
                <label for="edit-slug">Slug</label>
                <input type="text" id="edit-slug">
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="edit-type">Type</label>
                <select id="edit-type">
                  <option value="page">Page</option>
                  <option value="post">Article</option>
                  <option value="service">Service</option>
                  <option value="news">Actualité</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="edit-status">Statut</label>
                <select id="edit-status">
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                  <option value="archived">Archivé</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="edit-featured">En vedette</label>
                <input type="checkbox" id="edit-featured">
              </div>
            </div>
            
            <div class="form-group">
              <label for="edit-excerpt">Extrait</label>
              <textarea id="edit-excerpt" rows="3"></textarea>
            </div>
            
            <div class="form-group">
              <label for="edit-content">Contenu</label>
              <div id="editor-container"></div>
              <textarea id="edit-content" style="display: none;"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="edit-featured-image">Image principale</label>
                <div class="image-upload-area" id="featured-image-upload">
                  <div class="upload-placeholder">
                    <i class="fas fa-image"></i>
                    <p>Cliquer pour uploader une image</p>
                  </div>
                  <input type="file" accept="image/*" style="display: none;">
                  <input type="hidden" id="edit-featured-image">
                </div>
              </div>
              
              <div class="form-group">
                <label for="edit-seo-description">Meta Description</label>
                <textarea id="edit-seo-description" rows="2"></textarea>
                <div class="char-count">0/160</div>
              </div>
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn-secondary" onclick="this.closeEditor()">Annuler</button>
              <button type="submit" class="btn-primary">Enregistrer</button>
              ${contentId ? '<button type="button" class="btn-warning" onclick="this.saveDraft()">Enregistrer brouillon</button>' : ''}
            </div>
          </form>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    this.initEditorForm(contentId);
  },
  
  // Initialize editor form
  initEditorForm: async function(contentId) {
    const modal = document.getElementById('content-editor-modal');
    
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
    
    // Load content if editing
    if (contentId) {
      await this.loadContentForEdit(contentId);
    }
    
    // Title to slug auto-generation
    const titleInput = document.getElementById('edit-title');
    const slugInput = document.getElementById('edit-slug');
    
    titleInput.addEventListener('blur', () => {
      if (!slugInput.value) {
        const slug = this.generateSlug(titleInput.value);
        slugInput.value = slug;
      }
    });
    
    // Form submission
    const form = document.getElementById('content-editor-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveContent();
    });
    
    // Character count for meta description
    const seoDescription = document.getElementById('edit-seo-description');
    const charCount = seoDescription.parentElement.querySelector('.char-count');
    
    seoDescription.addEventListener('input', () => {
      const count = seoDescription.value.length;
      charCount.textContent = `${count}/160`;
      charCount.className = `char-count ${count > 160 ? 'over-limit' : ''}`;
    });
    
    // Featured image upload
    const imageUpload = document.getElementById('featured-image-upload');
    imageUpload.addEventListener('click', () => {
      this.openMediaSelector('featured-image');
    });
  },
  
  // Load content for editing
  loadContentForEdit: async function(contentId) {
    try {
      const response = await APIService.getContent('pages', contentId);
      const content = response.data;
      
      // Populate form fields
      document.getElementById('edit-title').value = content.title || '';
      document.getElementById('edit-slug').value = content.slug || '';
      document.getElementById('edit-type').value = content.type || 'page';
      document.getElementById('edit-status').value = content.status || 'draft';
      document.getElementById('edit-featured').checked = content.featured || false;
      document.getElementById('edit-excerpt').value = content.excerpt || '';
      document.getElementById('edit-content').value = content.content || '';
      document.getElementById('edit-featured-image').value = content.featuredImage || '';
      document.getElementById('edit-seo-description').value = content.seoDescription || '';
      
      // Update char count
      const seoDescription = document.getElementById('edit-seo-description');
      const charCount = seoDescription.parentElement.querySelector('.char-count');
      charCount.textContent = `${seoDescription.value.length}/160`;
      
      // Initialize rich text editor
      this.initRichTextEditor(content.content || '');
      
      // Update featured image preview
      if (content.featuredImage) {
        this.updateImagePreview('featured-image-upload', content.featuredImage);
      }
      
    } catch (error) {
      console.error('Error loading content:', error);
      AdminDashboard.showNotification('Erreur de chargement du contenu', 'error');
    }
  },
  
  // Initialize rich text editor
  initRichTextEditor: function(initialContent = '') {
    const editorContainer = document.getElementById('editor-container');
    const textarea = document.getElementById('edit-content');
    
    // Create a simple rich text editor
    editorContainer.innerHTML = `
      <div class="editor-toolbar">
        <button type="button" data-command="bold"><i class="fas fa-bold"></i></button>
        <button type="button" data-command="italic"><i class="fas fa-italic"></i></button>
        <button type="button" data-command="underline"><i class="fas fa-underline"></i></button>
        <button type="button" data-command="insertUnorderedList"><i class="fas fa-list-ul"></i></button>
        <button type="button" data-command="insertOrderedList"><i class="fas fa-list-ol"></i></button>
        <button type="button" data-command="createLink"><i class="fas fa-link"></i></button>
        <button type="button" data-command="unlink"><i class="fas fa-unlink"></i></button>
        <button type="button" data-command="insertImage"><i class="fas fa-image"></i></button>
        <button type="button" data-command="formatBlock" data-value="h2">H2</button>
        <button type="button" data-command="formatBlock" data-value="h3">H3</button>
        <button type="button" data-command="formatBlock" data-value="p">P</button>
      </div>
      <div class="editor-content" contenteditable="true">${initialContent}</div>
    `;
    
    const editorContent = editorContainer.querySelector('.editor-content');
    const toolbar = editorContainer.querySelector('.editor-toolbar');
    
    // Update textarea when editor content changes
    editorContent.addEventListener('input', () => {
      textarea.value = editorContent.innerHTML;
    });
    
    // Toolbar buttons
    toolbar.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      
      e.preventDefault();
      
      const command = button.dataset.command;
      const value = button.dataset.value;
      
      if (command === 'createLink') {
        const url = prompt('Entrez l\'URL:');
        if (url) {
          document.execCommand(command, false, url);
        }
      } else if (command === 'insertImage') {
        this.openMediaSelector('editor-image');
      } else {
        document.execCommand(command, false, value);
      }
      
      // Focus back on editor
      editorContent.focus();
    });
    
    // Initial sync
    textarea.value = editorContent.innerHTML;
  },
  
  // Generate slug from title
  generateSlug: function(title) {
    return title
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim();
  },
  
  // Save content
  saveContent: async function() {
    try {
      const formData = {
        title: document.getElementById('edit-title').value,
        slug: document.getElementById('edit-slug').value,
        type: document.getElementById('edit-type').value,
        status: document.getElementById('edit-status').value,
        featured: document.getElementById('edit-featured').checked,
        excerpt: document.getElementById('edit-excerpt').value,
        content: document.getElementById('edit-content').value,
        featuredImage: document.getElementById('edit-featured-image').value,
        seoDescription: document.getElementById('edit-seo-description').value,
        updatedAt: new Date().toISOString()
      };
      
      const contentId = document.getElementById('edit-content-id').value;
      let response;
      
      if (contentId) {
        response = await APIService.updateContent('pages', contentId, formData);
      } else {
        formData.createdAt = new Date().toISOString();
        response = await APIService.createContent(formData);
      }
      
      AdminDashboard.showNotification('Contenu enregistré avec succès', 'success');
      this.closeEditor();
      this.loadContent(); // Refresh list
      
    } catch (error) {
      console.error('Error saving content:', error);
      AdminDashboard.showNotification('Erreur lors de l\'enregistrement', 'error');
    }
  },
  
  // Save as draft
  saveDraft: async function() {
    document.getElementById('edit-status').value = 'draft';
    await this.saveContent();
  },
  
  // Preview content
  previewContent: async function(id) {
    try {
      const response = await APIService.getContent('pages', id);
      const content = response.data;
      
      // Open preview in new window
      const previewWindow = window.open('', '_blank');
      previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Prévisualisation: ${content.title}</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .preview-header { border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
            .preview-header h1 { color: #2563eb; }
            .preview-meta { color: #666; font-size: 14px; }
            .preview-content { line-height: 1.6; }
            .preview-featured-image { max-width: 100%; height: auto; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="preview-header">
            <h1>${content.title || 'Sans titre'}</h1>
            ${content.featuredImage ? 
              `<img src="${content.featuredImage}" alt="${content.title}" class="preview-featured-image">` : ''}
            <div class="preview-meta">
              <strong>Type:</strong> ${content.type || 'page'} |
              <strong>Statut:</strong> ${content.status || 'draft'} |
              <strong>Dernière modification:</strong> ${this.formatDate(content.updatedAt)}
            </div>
          </div>
          <div class="preview-content">
            ${content.content || '<p>Aucun contenu</p>'}
          </div>
          ${content.excerpt ? `
            <div class="preview-excerpt">
              <h3>Extrait:</h3>
              <p>${content.excerpt}</p>
            </div>
          ` : ''}
        </body>
        </html>
      `);
      previewWindow.document.close();
      
    } catch (error) {
      console.error('Error previewing content:', error);
      AdminDashboard.showNotification('Erreur de prévisualisation', 'error');
    }
  },
  
  // Delete content
  deleteContent: async function(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce contenu ?')) {
      return;
    }
    
    try {
      await APIService.deleteContent('pages', id);
      AdminDashboard.showNotification('Contenu supprimé avec succès', 'success');
      this.loadContent(); // Refresh list
    } catch (error) {
      console.error('Error deleting content:', error);
      AdminDashboard.showNotification('Erreur lors de la suppression', 'error');
    }
  },
  
  // Clone content
  cloneContent: async function(id) {
    try {
      const response = await APIService.getContent('pages', id);
      const content = response.data;
      
      // Create a copy with new ID and "Copy of" prefix
      const clonedContent = {
        ...content,
        id: Date.now().toString(),
        title: `Copie de ${content.title}`,
        slug: `${content.slug}-copie`,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      delete clonedContent._id; // Remove MongoDB _id if exists
      
      await APIService.createContent(clonedContent);
      AdminDashboard.showNotification('Contenu dupliqué avec succès', 'success');
      this.loadContent(); // Refresh list
      
    } catch (error) {
      console.error('Error cloning content:', error);
      AdminDashboard.showNotification('Erreur lors de la duplication', 'error');
    }
  },
  
  // Create new content
  createContent: function() {
    this.openEditorModal();
  },
  
  // Open media selector
  openMediaSelector: function(target) {
    // Simple implementation - open file dialog
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      try {
        const response = await APIService.uploadImage(file);
        
        if (target === 'featured-image') {
          document.getElementById('edit-featured-image').value = response.data.url;
          this.updateImagePreview('featured-image-upload', response.data.url);
        } else if (target === 'editor-image') {
          this.insertImageToEditor(response.data.url);
        }
        
      } catch (error) {
        console.error('Error uploading image:', error);
        AdminDashboard.showNotification('Erreur d\'upload d\'image', 'error');
      }
    };
    
    input.click();
  },
  
  // Update image preview
  updateImagePreview: function(containerId, imageUrl) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
      <div class="image-preview">
        <img src="${imageUrl}" alt="Preview">
        <button type="button" class="remove-image" onclick="ContentManager.removeImage('${containerId}')">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
  },
  
  // Remove image
  removeImage: function(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
      <div class="upload-placeholder">
        <i class="fas fa-image"></i>
        <p>Cliquer pour uploader une image</p>
      </div>
      <input type="file" accept="image/*" style="display: none;">
      <input type="hidden" id="edit-featured-image" value="">
    `;
    
    // Re-add event listener
    container.addEventListener('click', () => {
      this.openMediaSelector('featured-image');
    });
  },
  
  // Insert image to editor
  insertImageToEditor: function(imageUrl) {
    const editor = document.querySelector('#editor-container .editor-content');
    const img = document.createElement('img');
    img.src = imageUrl;
    img.style.maxWidth = '100%';
    img.style.height = 'auto';
    
    document.execCommand('insertHTML', false, img.outerHTML);
  },
  
  // Close editor
  closeEditor: function() {
    const modal = document.getElementById('content-editor-modal');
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
};

// Add CSS for content editor
const contentEditorStyles = `
  .status-badge {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
  }
  
  .status-published {
    background: #d1fae5;
    color: #065f46;
  }
  
  .status-draft {
    background: #fef3c7;
    color: #92400e;
  }
  
  .status-archived {
    background: #e5e7eb;
    color: #374151;
  }
  
  .badge-featured {
    margin-left: 8px;
    color: #f59e0b;
  }
  
  .content-actions {
    display: flex;
    gap: 8px;
  }
  
  .btn-action {
    width: 32px;
    height: 32px;
    border: 1px solid #e5e7eb;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s;
  }
  
  .btn-action:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
  }
  
  .btn-edit:hover {
    color: #2563eb;
    border-color: #2563eb;
  }
  
  .btn-preview:hover {
    color: #10b981;
    border-color: #10b981;
  }
  
  .btn-delete:hover {
    color: #ef4444;
    border-color: #ef4444;
  }
  
  .btn-clone:hover {
    color: #8b5cf6;
    border-color: #8b5cf6;
  }
  
  .content-title {
    display: flex;
    align-items: center;
  }
  
  .content-type {
    background: #e0f2fe;
    color: #0369a1;
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
  }
  
  .date-info {
    font-size: 14px;
  }
  
  .date-info small {
    color: #6b7280;
    font-size: 12px;
  }
  
  .large-modal {
    width: 90%;
    max-width: 1200px;
    max-height: 90vh;
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .modal-close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #6b7280;
  }
  
  .modal-close:hover {
    color: #374151;
  }
  
  .form-row {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;
  }
  
  .form-row .form-group {
    flex: 1;
  }
  
  .form-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #e5e7eb;
  }
  
  .btn-warning {
    background: #f59e0b;
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
  }
  
  .btn-warning:hover {
    background: #d97706;
  }
  
  .editor-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    padding: 10px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-bottom: none;
    border-radius: 8px 8px 0 0;
  }
  
  .editor-toolbar button {
    padding: 8px 12px;
    border: 1px solid #d1d5db;
    background: white;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  
  .editor-toolbar button:hover {
    background: #f3f4f6;
  }
  
  .editor-content {
    min-height: 300px;
    padding: 20px;
    border: 1px solid #e5e7eb;
    border-radius: 0 0 8px 8px;
    outline: none;
  }
  
  .editor-content:focus {
    border-color: #2563eb;
  }
  
  .image-upload-area {
    border: 2px dashed #d1d5db;
    border-radius: 8px;
    padding: 40px 20px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;
  }
  
  .image-upload-area:hover {
    border-color: #2563eb;
    background: #f0f9ff;
  }
  
  .upload-placeholder {
    color: #6b7280;
  }
  
  .upload-placeholder i {
    font-size: 48px;
    margin-bottom: 10px;
  }
  
  .image-preview {
    position: relative;
  }
  
  .image-preview img {
    max-width: 100%;
    max-height: 200px;
    border-radius: 8px;
  }
  
  .remove-image {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 30px;
    height: 30px;
    background: rgba(239, 68, 68, 0.9);
    color: white;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .remove-image:hover {
    background: #dc2626;
  }
  
  .char-count.over-limit {
    color: #ef4444;
  }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = contentEditorStyles;
document.head.appendChild(styleSheet);

// Export for use in other files
window.ContentManager = ContentManager;