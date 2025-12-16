// Media Management Module
const MediaManager = {
  // Initialize media manager
  init: function() {
    this.loadMedia();
    this.initEventListeners();
    this.initDropzone();
  },
  
  // Load media from server
  loadMedia: async function() {
    try {
      const response = await APIService.getMedia();
      this.renderMediaGrid(response.data);
    } catch (error) {
      console.error('Error loading media:', error);
      AdminDashboard.showNotification('Erreur de chargement de la bibliothèque média', 'error');
    }
  },
  
  // Render media grid
  renderMediaGrid: function(mediaItems) {
    const grid = document.getElementById('media-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (mediaItems.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-images" style="font-size: 48px; color: #d1d5db; margin-bottom: 20px;"></i>
          <h3>Aucun média</h3>
          <p>Commencez par uploader des images</p>
        </div>
      `;
      return;
    }
    
    mediaItems.forEach(item => {
      const mediaItem = document.createElement('div');
      mediaItem.className = 'media-item';
      mediaItem.dataset.id = item.id;
      
      const isImage = item.mimetype.startsWith('image/');
      const fileSize = this.formatFileSize(item.size);
      const uploadDate = this.formatDate(item.uploadedAt);
      
      mediaItem.innerHTML = `
        <div class="media-preview-container">
          ${isImage ? 
            `<img src="${item.url}" alt="${item.originalname}" class="media-preview" loading="lazy">` :
            `<div class="file-preview">
              <i class="fas fa-file-alt"></i>
              <span>${this.getFileExtension(item.originalname)}</span>
            </div>`
          }
          <div class="media-overlay">
            <button class="media-select" title="Sélectionner">
              <i class="fas fa-check"></i>
            </button>
            <button class="media-delete" title="Supprimer">
              <i class="fas fa-trash"></i>
            </button>
          </div>
          <div class="media-checkbox">
            <input type="checkbox" class="media-select-checkbox">
          </div>
        </div>
        <div class="media-info">
          <h4 title="${item.originalname}">${this.truncateFilename(item.originalname)}</h4>
          <p>${fileSize} • ${uploadDate}</p>
          <div class="media-actions">
            <button class="btn-copy-url" data-url="${item.url}">
              <i class="fas fa-copy"></i> URL
            </button>
            ${isImage ? `<button class="btn-edit-image" data-id="${item.id}">
              <i class="fas fa-edit"></i> Éditer
            </button>` : ''}
          </div>
        </div>
      `;
      
      grid.appendChild(mediaItem);
    });
    
    // Add click handlers
    this.addMediaItemEventListeners();
  },
  
  // Initialize event listeners
  initEventListeners: function() {
    // Upload button
    const uploadBtn = document.querySelector('.media-upload button');
    if (uploadBtn) {
      uploadBtn.addEventListener('click', () => {
        this.openUploadDialog();
      });
    }
    
    // Bulk actions
    document.addEventListener('click', (e) => {
      if (e.target.closest('.btn-bulk-delete')) {
        this.bulkDelete();
      }
      
      if (e.target.closest('.btn-bulk-select')) {
        this.toggleSelectAll();
      }
      
      if (e.target.closest('.btn-refresh')) {
        this.loadMedia();
      }
    });
    
    // Search media
    const searchInput = document.getElementById('media-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchMedia(e.target.value);
      });
    }
    
    // Filter by type
    const filterSelect = document.getElementById('media-filter');
    if (filterSelect) {
      filterSelect.addEventListener('change', (e) => {
        this.filterMedia(e.target.value);
      });
    }
  },
  
  // Initialize dropzone for drag & drop
  initDropzone: function() {
    const grid = document.getElementById('media-grid');
    if (!grid) return;
    
    grid.addEventListener('dragover', (e) => {
      e.preventDefault();
      grid.classList.add('dragover');
    });
    
    grid.addEventListener('dragleave', () => {
      grid.classList.remove('dragover');
    });
    
    grid.addEventListener('drop', (e) => {
      e.preventDefault();
      grid.classList.remove('dragover');
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        this.handleUpload(files);
      }
    });
  },
  
  // Add event listeners to media items
  addMediaItemEventListeners: function() {
    // Delete buttons
    document.querySelectorAll('.media-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = e.target.closest('.media-item');
        this.deleteMedia(item.dataset.id);
      });
    });
    
    // Select buttons
    document.querySelectorAll('.media-select').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = e.target.closest('.media-item');
        this.selectMedia(item);
      });
    });
    
    // Copy URL buttons
    document.querySelectorAll('.btn-copy-url').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const url = btn.dataset.url;
        this.copyToClipboard(url);
      });
    });
    
    // Edit image buttons
    document.querySelectorAll('.btn-edit-image').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        this.editImage(id);
      });
    });
    
    // Checkbox selection
    document.querySelectorAll('.media-select-checkbox').forEach(checkbox => {
      checkbox.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = e.target.closest('.media-item');
        item.classList.toggle('selected', checkbox.checked);
      });
    });
    
    // Preview on click
    document.querySelectorAll('.media-preview-container').forEach(container => {
      container.addEventListener('click', (e) => {
        if (!e.target.matches('button')) {
          const item = e.target.closest('.media-item');
          this.previewMedia(item.dataset.id);
        }
      });
    });
  },
  
  // Open upload dialog
  openUploadDialog: function() {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = 'image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx';
    
    input.onchange = (e) => {
      this.handleUpload(e.target.files);
    };
    
    input.click();
  },
  
  // Handle file upload
  handleUpload: async function(files) {
    if (!files || files.length === 0) return;
    
    const uploadCount = files.length;
    let uploadedCount = 0;
    let errors = [];
    
    // Show upload progress
    this.showUploadProgress(uploadCount);
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      try {
        await this.uploadSingleFile(file);
        uploadedCount++;
        this.updateUploadProgress(uploadedCount, uploadCount);
      } catch (error) {
        console.error('Error uploading file:', file.name, error);
        errors.push(file.name);
      }
    }
    
    // Hide progress
    this.hideUploadProgress();
    
    // Show results
    if (uploadedCount > 0) {
      AdminDashboard.showNotification(`${uploadedCount} fichier(s) uploadé(s) avec succès`, 'success');
      this.loadMedia(); // Refresh grid
    }
    
    if (errors.length > 0) {
      AdminDashboard.showNotification(`Erreur avec ${errors.length} fichier(s)`, 'error');
    }
  },
  
  // Upload single file
  uploadSingleFile: async function(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${APIService.baseURL}/media/upload`, {
      method: 'POST',
      headers: APIService.getAuthHeader(),
      body: formData
    });
    
    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status}`);
    }
    
    return response.json();
  },
  
  // Show upload progress
  showUploadProgress: function(total) {
    let progressBar = document.getElementById('upload-progress-bar');
    
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.id = 'upload-progress-bar';
      progressBar.className = 'upload-progress';
      progressBar.innerHTML = `
        <div class="progress-container">
          <div class="progress-header">
            <h4>Upload en cours</h4>
            <span class="progress-count">0/${total}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill"></div>
          </div>
          <div class="progress-text">Préparation...</div>
        </div>
      `;
      document.body.appendChild(progressBar);
    }
  },
  
  // Update upload progress
  updateUploadProgress: function(current, total) {
    const progressBar = document.getElementById('upload-progress-bar');
    if (!progressBar) return;
    
    const progressCount = progressBar.querySelector('.progress-count');
    const progressFill = progressBar.querySelector('.progress-fill');
    const progressText = progressBar.querySelector('.progress-text');
    
    const percentage = (current / total) * 100;
    
    progressCount.textContent = `${current}/${total}`;
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `Upload: ${current} sur ${total} fichiers`;
  },
  
  // Hide upload progress
  hideUploadProgress: function() {
    const progressBar = document.getElementById('upload-progress-bar');
    if (progressBar) {
      setTimeout(() => {
        progressBar.remove();
      }, 1000);
    }
  },
  
  // Delete media
  deleteMedia: async function(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce média ?')) {
      return;
    }
    
    try {
      await APIService.deleteMedia(id);
      AdminDashboard.showNotification('Média supprimé avec succès', 'success');
      this.loadMedia(); // Refresh grid
    } catch (error) {
      console.error('Error deleting media:', error);
      AdminDashboard.showNotification('Erreur lors de la suppression', 'error');
    }
  },
  
  // Select media
  selectMedia: function(item) {
    // This would typically be used when selecting media for content
    const mediaId = item.dataset.id;
    const mediaUrl = item.querySelector('img')?.src || 
                    item.querySelector('.file-preview')?.dataset?.url;
    
    // Send message to parent window if in iframe
    if (window.parent !== window) {
      window.parent.postMessage({
        type: 'MEDIA_SELECTED',
        data: { id: mediaId, url: mediaUrl }
      }, '*');
    }
    
    // Visual feedback
    item.classList.add('selected');
    setTimeout(() => {
      item.classList.remove('selected');
    }, 1000);
    
    AdminDashboard.showNotification('Média sélectionné', 'success');
  },
  
  // Copy to clipboard
  copyToClipboard: function(text) {
    navigator.clipboard.writeText(text).then(() => {
      AdminDashboard.showNotification('URL copiée dans le presse-papier', 'success');
    }).catch(err => {
      console.error('Copy failed:', err);
      AdminDashboard.showNotification('Erreur de copie', 'error');
    });
  },
  
  // Edit image
  editImage: async function(id) {
    try {
      const response = await APIService.getMedia();
      const mediaItem = response.data.find(item => item.id === id);
      
      if (!mediaItem) {
        throw new Error('Média non trouvé');
      }
      
      this.openImageEditor(mediaItem);
      
    } catch (error) {
      console.error('Error loading image for editing:', error);
      AdminDashboard.showNotification('Erreur de chargement de l\'image', 'error');
    }
  },
  
  // Open image editor
  openImageEditor: function(mediaItem) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'image-editor-modal';
    
    modal.innerHTML = `
      <div class="modal-content large-modal">
        <div class="modal-header">
          <h2>Éditeur d'image: ${mediaItem.originalname}</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="image-editor-container">
            <div class="editor-tools">
              <div class="tool-group">
                <h4>Rotation</h4>
                <button class="btn-tool" data-action="rotate-left">
                  <i class="fas fa-undo"></i> Gauche
                </button>
                <button class="btn-tool" data-action="rotate-right">
                  <i class="fas fa-redo"></i> Droite
                </button>
              </div>
              
              <div class="tool-group">
                <h4>Recadrage</h4>
                <select id="crop-ratio">
                  <option value="free">Libre</option>
                  <option value="1:1">1:1 (Carré)</option>
                  <option value="4:3">4:3</option>
                  <option value="16:9">16:9</option>
                  <option value="3:2">3:2</option>
                </select>
                <button class="btn-tool" data-action="crop">
                  <i class="fas fa-crop"></i> Recadrer
                </button>
              </div>
              
              <div class="tool-group">
                <h4>Filtres</h4>
                <select id="image-filter">
                  <option value="none">Aucun</option>
                  <option value="grayscale">Noir et blanc</option>
                  <option value="sepia">Sépia</option>
                  <option value="brightness">Luminosité</option>
                  <option value="contrast">Contraste</option>
                </select>
                <input type="range" id="filter-intensity" min="0" max="200" value="100">
              </div>
              
              <div class="tool-group">
                <h4>Redimensionnement</h4>
                <div class="resize-controls">
                  <input type="number" id="resize-width" placeholder="Largeur" value="${mediaItem.width || ''}">
                  <span>×</span>
                  <input type="number" id="resize-height" placeholder="Hauteur" value="${mediaItem.height || ''}">
                  <button class="btn-tool" data-action="resize">
                    <i class="fas fa-expand-alt"></i> Appliquer
                  </button>
                </div>
              </div>
            </div>
            
            <div class="editor-preview">
              <img id="image-preview" src="${mediaItem.url}" alt="${mediaItem.originalname}">
              <canvas id="image-canvas" style="display: none;"></canvas>
            </div>
            
            <div class="editor-actions">
              <button class="btn-secondary" onclick="MediaManager.closeImageEditor()">
                Annuler
              </button>
              <button class="btn-primary" onclick="MediaManager.saveImage('${mediaItem.id}')">
                <i class="fas fa-save"></i> Enregistrer
              </button>
              <button class="btn-warning" onclick="MediaManager.saveImageCopy('${mediaItem.id}')">
                <i class="fas fa-copy"></i> Enregistrer une copie
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    this.initImageEditor(mediaItem);
  },
  
  // Initialize image editor
  initImageEditor: function(mediaItem) {
    const modal = document.getElementById('image-editor-modal');
    
    // Close button
    modal.querySelector('.modal-close').addEventListener('click', () => {
      this.closeImageEditor();
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeImageEditor();
      }
    });
    
    // Tool buttons
    modal.querySelectorAll('.btn-tool').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.target.closest('.btn-tool').dataset.action;
        this.handleImageAction(action);
      });
    });
    
    // Load image dimensions if not available
    const img = document.getElementById('image-preview');
    if (!mediaItem.width || !mediaItem.height) {
      img.onload = () => {
        document.getElementById('resize-width').value = img.naturalWidth;
        document.getElementById('resize-height').value = img.naturalHeight;
      };
    }
  },
  
  // Handle image editor actions
  handleImageAction: function(action) {
    const canvas = document.getElementById('image-canvas');
    const img = document.getElementById('image-preview');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size to image size
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    
    // Draw image on canvas
    ctx.drawImage(img, 0, 0);
    
    switch(action) {
      case 'rotate-left':
        this.rotateImage(canvas, -90);
        break;
      case 'rotate-right':
        this.rotateImage(canvas, 90);
        break;
      case 'crop':
        this.cropImage(canvas);
        break;
      case 'resize':
        this.resizeImage(canvas);
        break;
    }
    
    // Update preview
    img.src = canvas.toDataURL('image/jpeg', 0.9);
  },
  
  // Rotate image
  rotateImage: function(canvas, degrees) {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    if (Math.abs(degrees) === 90) {
      tempCanvas.width = canvas.height;
      tempCanvas.height = canvas.width;
    } else {
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
    }
    
    tempCtx.translate(tempCanvas.width / 2, tempCanvas.height / 2);
    tempCtx.rotate(degrees * Math.PI / 180);
    tempCtx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
    
    // Copy back to original canvas
    canvas.width = tempCanvas.width;
    canvas.height = tempCanvas.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(tempCanvas, 0, 0);
  },
  
  // Crop image
  cropImage: function(canvas) {
    // Implementation would depend on crop selection
    // For simplicity, just crop to center square
    const size = Math.min(canvas.width, canvas.height);
    const x = (canvas.width - size) / 2;
    const y = (canvas.height - size) / 2;
    
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = size;
    tempCanvas.height = size;
    const tempCtx = tempCanvas.getContext('2d');
    
    tempCtx.drawImage(canvas, x, y, size, size, 0, 0, size, size);
    
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(tempCanvas, 0, 0);
  },
  
  // Resize image
  resizeImage: function(canvas) {
    const width = parseInt(document.getElementById('resize-width').value);
    const height = parseInt(document.getElementById('resize-height').value);
    
    if (!width || !height || width <= 0 || height <= 0) {
      AdminDashboard.showNotification('Dimensions invalides', 'error');
      return;
    }
    
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');
    
    tempCtx.drawImage(canvas, 0, 0, width, height);
    
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(tempCanvas, 0, 0);
  },
  
  // Save edited image
  saveImage: async function(mediaId) {
    try {
      const canvas = document.getElementById('image-canvas');
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      
      // Convert data URL to blob
      const blob = await this.dataURLtoBlob(dataUrl);
      
      // Upload as new file
      const formData = new FormData();
      formData.append('file', blob, `edited-${mediaId}.jpg`);
      
      const response = await fetch(`${APIService.baseURL}/media/upload`, {
        method: 'POST',
        headers: APIService.getAuthHeader(),
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      // Delete old file
      await APIService.deleteMedia(mediaId);
      
      AdminDashboard.showNotification('Image éditée et sauvegardée', 'success');
      this.closeImageEditor();
      this.loadMedia(); // Refresh grid
      
    } catch (error) {
      console.error('Error saving image:', error);
      AdminDashboard.showNotification('Erreur lors de la sauvegarde', 'error');
    }
  },
  
  // Save as copy
  saveImageCopy: async function(mediaId) {
    try {
      const canvas = document.getElementById('image-canvas');
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      
      // Convert data URL to blob
      const blob = await this.dataURLtoBlob(dataUrl);
      
      // Upload as new file
      const formData = new FormData();
      formData.append('file', blob, `copy-${Date.now()}.jpg`);
      
      const response = await fetch(`${APIService.baseURL}/media/upload`, {
        method: 'POST',
        headers: APIService.getAuthHeader(),
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      AdminDashboard.showNotification('Copie de l\'image sauvegardée', 'success');
      this.closeImageEditor();
      this.loadMedia(); // Refresh grid
      
    } catch (error) {
      console.error('Error saving image copy:', error);
      AdminDashboard.showNotification('Erreur lors de la sauvegarde', 'error');
    }
  },
  
  // Close image editor
  closeImageEditor: function() {
    const modal = document.getElementById('image-editor-modal');
    if (modal) {
      modal.remove();
    }
  },
  
  // Convert data URL to blob
  dataURLtoBlob: function(dataURL) {
    return new Promise((resolve, reject) => {
      const arr = dataURL.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      
      resolve(new Blob([u8arr], { type: mime }));
    });
  },
  
  // Bulk delete selected media
  bulkDelete: function() {
    const selectedItems = document.querySelectorAll('.media-item.selected');
    if (selectedItems.length === 0) {
      AdminDashboard.showNotification('Aucun média sélectionné', 'warning');
      return;
    }
    
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${selectedItems.length} média(s) ?`)) {
      return;
    }
    
    const deletePromises = Array.from(selectedItems).map(item => {
      return APIService.deleteMedia(item.dataset.id);
    });
    
    Promise.all(deletePromises)
      .then(() => {
        AdminDashboard.showNotification(`${selectedItems.length} média(s) supprimé(s)`, 'success');
        this.loadMedia(); // Refresh grid
      })
      .catch(error => {
        console.error('Error in bulk delete:', error);
        AdminDashboard.showNotification('Erreur lors de la suppression', 'error');
      });
  },
  
  // Toggle select all
  toggleSelectAll: function() {
    const checkboxes = document.querySelectorAll('.media-select-checkbox');
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    
    checkboxes.forEach(cb => {
      cb.checked = !allChecked;
      const item = cb.closest('.media-item');
      item.classList.toggle('selected', !allChecked);
    });
  },
  
  // Search media
  searchMedia: function(query) {
    const items = document.querySelectorAll('.media-item');
    
    items.forEach(item => {
      const filename = item.querySelector('h4').textContent.toLowerCase();
      const matches = filename.includes(query.toLowerCase());
      item.style.display = matches ? '' : 'none';
    });
  },
  
  // Filter media by type
  filterMedia: function(type) {
    const items = document.querySelectorAll('.media-item');
    
    items.forEach(item => {
      if (type === 'all') {
        item.style.display = '';
        return;
      }
      
      const isImage = item.querySelector('img') !== null;
      const show = (type === 'image' && isImage) || (type === 'document' && !isImage);
      item.style.display = show ? '' : 'none';
    });
  },
  
  // Preview media
  previewMedia: async function(id) {
    try {
      const response = await APIService.getMedia();
      const mediaItem = response.data.find(item => item.id === id);
      
      if (!mediaItem) return;
      
      const isImage = mediaItem.mimetype.startsWith('image/');
      
      if (isImage) {
        this.openLightbox(mediaItem);
      } else {
        // For documents, show info modal
        this.openMediaInfo(mediaItem);
      }
      
    } catch (error) {
      console.error('Error previewing media:', error);
    }
  },
  
  // Open lightbox for image preview
  openLightbox: function(mediaItem) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
      <div class="lightbox-content">
        <button class="lightbox-close">&times;</button>
        <button class="lightbox-prev"><i class="fas fa-chevron-left"></i></button>
        <button class="lightbox-next"><i class="fas fa-chevron-right"></i></button>
        <img src="${mediaItem.url}" alt="${mediaItem.originalname}">
        <div class="lightbox-info">
          <h3>${mediaItem.originalname}</h3>
          <p>${this.formatFileSize(mediaItem.size)} • ${this.formatDate(mediaItem.uploadedAt)}</p>
          <div class="lightbox-actions">
            <button class="btn-copy-url" data-url="${mediaItem.url}">
              <i class="fas fa-copy"></i> Copier l'URL
            </button>
            <button class="btn-download" onclick="window.open('${mediaItem.url}', '_blank')">
              <i class="fas fa-download"></i> Télécharger
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(lightbox);
    
    // Close lightbox
    lightbox.querySelector('.lightbox-close').addEventListener('click', () => {
      lightbox.remove();
    });
    
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.remove();
      }
    });
    
    // Copy URL button
    lightbox.querySelector('.btn-copy-url').addEventListener('click', () => {
      this.copyToClipboard(mediaItem.url);
    });
  },
  
  // Open media info modal
  openMediaInfo: function(mediaItem) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2>Informations du média</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="media-details">
            <div class="detail-row">
              <strong>Nom:</strong> ${mediaItem.originalname}
            </div>
            <div class="detail-row">
              <strong>Taille:</strong> ${this.formatFileSize(mediaItem.size)}
            </div>
            <div class="detail-row">
              <strong>Type:</strong> ${mediaItem.mimetype}
            </div>
            <div class="detail-row">
              <strong>Uploadé le:</strong> ${this.formatDate(mediaItem.uploadedAt)}
            </div>
            <div class="detail-row">
              <strong>URL:</strong>
              <input type="text" value="${mediaItem.url}" readonly class="url-display">
              <button class="btn-copy-small" data-url="${mediaItem.url}">
                <i class="fas fa-copy"></i>
              </button>
            </div>
            ${mediaItem.width && mediaItem.height ? `
              <div class="detail-row">
                <strong>Dimensions:</strong> ${mediaItem.width} × ${mediaItem.height} px
              </div>
            ` : ''}
          </div>
          <div class="modal-actions">
            <button class="btn-primary" onclick="window.open('${mediaItem.url}', '_blank')">
              <i class="fas fa-external-link-alt"></i> Ouvrir
            </button>
            <button class="btn-secondary" onclick="MediaManager.deleteMedia('${mediaItem.id}')">
              <i class="fas fa-trash"></i> Supprimer
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close button
    modal.querySelector('.modal-close').addEventListener('click', () => {
      modal.remove();
    });
    
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
    
    // Copy URL button
    modal.querySelector('.btn-copy-small').addEventListener('click', (e) => {
      this.copyToClipboard(e.target.closest('.btn-copy-small').dataset.url);
    });
  },
  
  // Browse images (for SEO or content editors)
  browseImages: function() {
    // Switch to media section
    AdminDashboard.showSection('media');
  },
  
  // Utility functions
  formatFileSize: function(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },
  
  formatDate: function(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  },
  
  truncateFilename: function(filename, maxLength = 20) {
    if (filename.length <= maxLength) return filename;
    const ext = filename.split('.').pop();
    const name = filename.substring(0, maxLength - ext.length - 4);
    return name + '...' + ext;
  },
  
  getFileExtension: function(filename) {
    return filename.split('.').pop().toUpperCase();
  }
};

// Add CSS for media manager
const mediaManagerStyles = `
  .media-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 20px;
    margin-top: 20px;
  }
  
  .media-item {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    transition: all 0.3s;
    border: 2px solid transparent;
  }
  
  .media-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }
  
  .media-item.selected {
    border-color: #2563eb;
  }
  
  .media-preview-container {
    position: relative;
    height: 150px;
    background: #f9fafb;
    overflow: hidden;
  }
  
  .media-preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .file-preview {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #6b7280;
  }
  
  .file-preview i {
    font-size: 48px;
    margin-bottom: 10px;
  }
  
  .media-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    opacity: 0;
    transition: opacity 0.3s;
  }
  
  .media-preview-container:hover .media-overlay {
    opacity: 1;
  }
  
  .media-overlay button {
    width: 40px;
    height: 40px;
    border: none;
    border-radius: 50%;
    background: white;
    color: #374151;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s;
  }
  
  .media-overlay button:hover {
    background: #2563eb;
    color: white;
    transform: scale(1.1);
  }
  
  .media-checkbox {
    position: absolute;
    top: 10px;
    left: 10px;
    opacity: 0;
    transition: opacity 0.3s;
  }
  
  .media-item:hover .media-checkbox {
    opacity: 1;
  }
  
  .media-info {
    padding: 15px;
  }
  
  .media-info h4 {
    margin: 0 0 5px 0;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .media-info p {
    margin: 0 0 10px 0;
    font-size: 12px;
    color: #6b7280;
  }
  
  .media-actions {
    display: flex;
    gap: 8px;
  }
  
  .media-actions button {
    padding: 6px 12px;
    font-size: 12px;
    border: 1px solid #e5e7eb;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
    transition: all 0.3s;
  }
  
  .media-actions button:hover {
    background: #f3f4f6;
  }
  
  .btn-copy-url:hover {
    border-color: #2563eb;
    color: #2563eb;
  }
  
  .btn-edit-image:hover {
    border-color: #10b981;
    color: #10b981;
  }
  
  .empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 60px 20px;
    color: #6b7280;
  }
  
  .empty-state h3 {
    margin: 10px 0;
    color: #374151;
  }
  
  .upload-progress {
    position: fixed;
    top: 20px;
    right: 20px;
    width: 300px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    z-index: 10000;
  }
  
  .progress-container {
    padding: 20px;
  }
  
  .progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  
  .progress-header h4 {
    margin: 0;
    font-size: 16px;
  }
  
  .progress-count {
    font-size: 14px;
    color: #6b7280;
  }
  
  .progress-bar {
    height: 8px;
    background: #e5e7eb;
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 10px;
  }
  
  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #2563eb, #3b82f6);
    width: 0%;
    transition: width 0.3s;
  }
  
  .progress-text {
    font-size: 12px;
    color: #6b7280;
  }
  
  .dragover {
    background: #f0f9ff !important;
    border: 2px dashed #2563eb !important;
  }
  
  .image-editor-container {
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 30px;
  }
  
  .editor-tools {
    display: flex;
    flex-direction: column;
    gap: 30px;
  }
  
  .tool-group h4 {
    margin: 0 0 10px 0;
    font-size: 14px;
    color: #374151;
  }
  
  .btn-tool {
    display: block;
    width: 100%;
    padding: 10px;
    margin-bottom: 8px;
    border: 1px solid #e5e7eb;
    background: white;
    border-radius: 6px;
    cursor: pointer;
    text-align: left;
    transition: all 0.3s;
  }
  
  .btn-tool:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
  }
  
  .editor-preview {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f9fafb;
    border-radius: 8px;
    padding: 20px;
  }
  
  #image-preview {
    max-width: 100%;
    max-height: 500px;
    object-fit: contain;
  }
  
  .editor-actions {
    grid-column: 1 / -1;
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #e5e7eb;
  }
  
  .lightbox {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.9);
    z-index: 10000;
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
    max-height: 70vh;
    object-fit: contain;
  }
  
  .lightbox-close {
    position: absolute;
    top: 20px;
    right: 20px;
    background: none;
    border: none;
    color: white;
    font-size: 30px;
    cursor: pointer;
  }
  
  .lightbox-prev,
  .lightbox-next {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .lightbox-prev {
    left: 20px;
  }
  
  .lightbox-next {
    right: 20px;
  }
  
  .lightbox-info {
    background: white;
    padding: 20px;
    border-radius: 0 0 8px 8px;
  }
  
  .lightbox-info h3 {
    margin: 0 0 10px 0;
  }
  
  .lightbox-actions {
    display: flex;
    gap: 10px;
    margin-top: 15px;
  }
  
  .media-details .detail-row {
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .url-display {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    background: #f9fafb;
    font-size: 14px;
  }
  
  .btn-copy-small {
    padding: 8px 12px;
    border: 1px solid #e5e7eb;
    background: white;
    border-radius: 6px;
    cursor: pointer;
  }
  
  .btn-copy-small:hover {
    background: #f3f4f6;
  }
`;

// Add styles to document
const mediaStyleSheet = document.createElement('style');
mediaStyleSheet.textContent = mediaManagerStyles;
document.head.appendChild(mediaStyleSheet);

// Export for use in other files
window.MediaManager = MediaManager;