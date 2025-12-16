// Content Editor System
const ContentEditor = {
  // CKEditor instance
  editor: null,
  
  // Current editing element
  currentElement: null,
  
  // Initialize editor
  init: function() {
    // Initialize CKEditor if available
    if (typeof ClassicEditor !== 'undefined') {
      this.initCKEditor();
    }
    
    // Initialize modal events
    this.initModalEvents();
    
    // Initialize image upload
    this.initImageUpload();
  },
  
  // Initialize CKEditor
  initCKEditor: async function() {
    try {
      ClassicEditor
        .create(document.querySelector('#content-body'), {
          toolbar: {
            items: [
              'heading', '|',
              'bold', 'italic', 'underline', 'strikethrough', '|',
              'link', 'bulletedList', 'numberedList', '|',
              'outdent', 'indent', '|',
              'blockQuote', 'insertTable', 'mediaEmbed', '|',
              'undo', 'redo'
            ]
          },
          language: 'fr',
          licenseKey: '',
        })
        .then(editor => {
          this.editor = editor;
          console.log('CKEditor initialized');
        })
        .catch(error => {
          console.error('CKEditor initialization failed:', error);
        });
    } catch (error) {
      console.error('CKEditor not available:', error);
    }
  },
  
  // Initialize modal events
  initModalEvents: function() {
    // Close modal when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.style.display = 'none';
        }
      });
    });
    
    // SEO form submission
    const seoForm = document.getElementById('seo-form');
    if (seoForm) {
      seoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveSEO();
      });
    }
    
    // Content form submission
    const contentForm = document.getElementById('content-form');
    if (contentForm) {
      contentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveContent();
      });
    }
  },
  
  // Initialize image upload
  initImageUpload: function() {
    const imageUpload = document.getElementById('image-upload');
    if (imageUpload) {
      imageUpload.addEventListener('change', (e) => {
        this.handleImageUpload(e.target.files[0]);
      });
    }
  },
  
  // Open editor for element
  open: function(element) {
    this.currentElement = element;
    const elementId = element.getAttribute('data-editable');
    
    // Get current content
    const currentContent = element.innerHTML;
    const currentTitle = element.getAttribute('data-title') || '';
    const currentImage = element.getAttribute('data-image') || '';
    
    // Populate form
    document.getElementById('content-id').value = elementId;
    document.getElementById('content-title').value = currentTitle;
    document.getElementById('content-image').value = currentImage;
    
    // Set content in editor
    if (this.editor) {
      this.editor.setData(currentContent);
    } else {
      document.getElementById('content-body').value = currentContent;
    }
    
    // Show modal
    document.getElementById('content-modal').style.display = 'block';
  },
  
  // Save content
  saveContent: async function() {
    const elementId = document.getElementById('content-id').value;
    const title = document.getElementById('content-title').value;
    const image = document.getElementById('content-image').value;
    
    // Get content from editor or textarea
    let content;
    if (this.editor) {
      content = this.editor.getData();
    } else {
      content = document.getElementById('content-body').value;
    }
    
    try {
      // Save to server
      await APIService.updateContent('sections', elementId, {
        title,
        content,
        image,
        updatedAt: new Date().toISOString()
      });
      
      // Update element on page
      if (this.currentElement) {
        this.currentElement.innerHTML = content;
        if (title) this.currentElement.setAttribute('data-title', title);
        if (image) this.currentElement.setAttribute('data-image', image);
      }
      
      // Update cache
      this.updateCache(elementId, content);
      
      // Show success message
      AdminDashboard.showNotification('Contenu enregistré avec succès', 'success');
      
      // Close modal
      document.getElementById('content-modal').style.display = 'none';
      
    } catch (error) {
      console.error('Error saving content:', error);
      AdminDashboard.showNotification('Erreur lors de l\'enregistrement', 'error');
    }
  },
  
  // Update cache
  updateCache: function(elementId, content) {
    // Update localStorage cache
    const cachedSections = JSON.parse(localStorage.getItem('website_sections') || '{}');
    const parser = new DOMParser();
    const doc = parser.parseFromString(cachedSections[elementId] || '', 'text/html');
    
    // Find and update the element in cached HTML
    const element = doc.querySelector(`[data-editable="${elementId}"]`);
    if (element) {
      element.innerHTML = content;
      cachedSections[elementId] = doc.body.innerHTML;
      localStorage.setItem('website_sections', JSON.stringify(cachedSections));
    }
  },
  
  // Save SEO settings
  saveSEO: async function() {
    const description = document.getElementById('meta-description').value;
    const keywords = document.getElementById('meta-keywords-input').value;
    const ogImage = document.getElementById('og-image').value;
    
    try {
      await APIService.updateSEO({
        description,
        keywords,
        ogImage,
        updatedAt: new Date().toISOString()
      });
      
      // Update page meta tags
      document.querySelector('meta[name="description"]').setAttribute('content', description);
      document.getElementById('meta-keywords').setAttribute('content', keywords);
      
      // Update cache
      const seoCache = {
        description,
        keywords,
        ogImage,
        title: Website.cache.seo.title,
        author: Website.cache.seo.author,
        robots: Website.cache.seo.robots
      };
      localStorage.setItem('website_seo', JSON.stringify(seoCache));
      
      AdminDashboard.showNotification('Paramètres SEO enregistrés', 'success');
      document.getElementById('seo-modal').style.display = 'none';
      
    } catch (error) {
      console.error('Error saving SEO:', error);
      AdminDashboard.showNotification('Erreur lors de l\'enregistrement SEO', 'error');
    }
  },
  
  // Handle image upload
  handleImageUpload: async function(file) {
    if (!file) return;
    
    try {
      const result = await APIService.uploadImage(file);
      
      if (result.success) {
        // Update image URL in form
        document.getElementById('content-image').value = result.url;
        
        // Show preview
        const preview = document.createElement('img');
        preview.src = result.url;
        preview.className = 'image-upload-preview';
        
        const container = document.querySelector('.image-upload-container');
        if (container) {
          const existingPreview = container.querySelector('.image-upload-preview');
          if (existingPreview) {
            existingPreview.remove();
          }
          container.appendChild(preview);
        }
        
        AdminDashboard.showNotification('Image uploadée avec succès', 'success');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      AdminDashboard.showNotification('Erreur lors de l\'upload de l\'image', 'error');
    }
  },
  
  // Open SEO editor
  openSEOEditor: function() {
    // Populate form with current SEO
    document.getElementById('meta-description').value = 
      Website.cache.seo?.description || '';
    document.getElementById('meta-keywords-input').value = 
      Website.cache.seo?.keywords || '';
    document.getElementById('og-image').value = 
      Website.cache.seo?.ogImage || '';
    
    // Show modal
    document.getElementById('seo-modal').style.display = 'block';
  }
};

// Global functions for inline editing
function toggleEditMode() {
  Website.toggleEditMode();
}

function showSEOEditor() {
  ContentEditor.openSEOEditor();
}

// Export for use in other files
window.ContentEditor = ContentEditor;
window.toggleEditMode = toggleEditMode;
window.showSEOEditor = showSEOEditor;