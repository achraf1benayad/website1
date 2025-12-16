// Navigation Management Module
const NavigationManager = {
  // Initialize navigation manager
  init: function() {
    this.loadNavigation();
    this.initEventListeners();
    this.initSortable();
  },
  
  // Load navigation from server
  loadNavigation: async function() {
    try {
      const response = await APIService.getNavigation();
      this.renderNavigationTree(response.data);
    } catch (error) {
      console.error('Error loading navigation:', error);
      AdminDashboard.showNotification('Erreur de chargement de la navigation', 'error');
    }
  },
  
  // Render navigation tree
  renderNavigationTree: function(navigation) {
    const tree = document.getElementById('navigation-tree');
    const form = document.getElementById('navigation-form');
    
    if (!tree || !form) return;
    
    tree.innerHTML = '';
    
    if (!navigation || navigation.length === 0) {
      navigation = [
        { id: 'home', text: 'Accueil', href: '#home', order: 1 },
        { id: 'about', text: 'À propos', href: '#about', order: 2 },
        { id: 'services', text: 'Services', href: '#services', order: 3 },
        { id: 'contact', text: 'Contact', href: '#contact', order: 4 }
      ];
    }
    
    // Sort by order
    navigation.sort((a, b) => a.order - b.order);
    
    // Render tree
    const ul = document.createElement('ul');
    ul.className = 'nav-tree';
    
    navigation.forEach(item => {
      const li = this.createNavItemElement(item);
      ul.appendChild(li);
    });
    
    tree.appendChild(ul);
    
    // Show empty form initially
    this.showItemForm();
  },
  
  // Create navigation item element
  createNavItemElement: function(item) {
    const li = document.createElement('li');
    li.dataset.id = item.id;
    li.className = 'nav-tree-item';
    
    li.innerHTML = `
      <div class="nav-item-header">
        <span class="nav-item-handle">
          <i class="fas fa-bars"></i>
        </span>
        <div class="nav-item-content">
          <strong>${item.text}</strong>
          <small>${item.href}</small>
        </div>
        <div class="nav-item-actions">
          <button class="btn-action btn-edit-nav" title="Éditer">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-action btn-delete-nav" title="Supprimer">
            <i class="fas fa-trash"></i>
          </button>
          <button class="btn-action btn-add-child" title="Ajouter un sous-menu">
            <i class="fas fa-plus-circle"></i>
          </button>
        </div>
      </div>
      ${item.children && item.children.length > 0 ? `
        <ul class="nav-tree-children">
          ${item.children.map(child => this.createNavItemElement(child).outerHTML).join('')}
        </ul>
      ` : ''}
    `;
    
    return li;
  },
  
  // Initialize event listeners
  initEventListeners: function() {
    // Add menu item button
    const addBtn = document.querySelector('.btn-add-menu-item');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        this.showItemForm();
      });
    }
    
    // Form submission
    const form = document.getElementById('navigation-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveItem();
      });
    }
    
    // Delegate events for navigation tree
    document.addEventListener('click', (e) => {
      if (e.target.closest('.btn-edit-nav')) {
        const item = e.target.closest('.nav-tree-item');
        this.editItem(item.dataset.id);
      }
      
      if (e.target.closest('.btn-delete-nav')) {
        const item = e.target.closest('.nav-tree-item');
        this.deleteItem(item.dataset.id);
      }
      
      if (e.target.closest('.btn-add-child')) {
        const item = e.target.closest('.nav-tree-item');
        this.addChildItem(item.dataset.id);
      }
      
      if (e.target.closest('.nav-item-content')) {
        const item = e.target.closest('.nav-tree-item');
        this.editItem(item.dataset.id);
      }
    });
    
    // Save order button
    const saveOrderBtn = document.querySelector('.btn-save-order');
    if (saveOrderBtn) {
      saveOrderBtn.addEventListener('click', () => {
        this.saveOrder();
      });
    }
  },
  
  // Initialize sortable for drag & drop
  initSortable: function() {
    const tree = document.getElementById('navigation-tree');
    if (!tree) return;
    
    // Simple drag & drop implementation
    const items = tree.querySelectorAll('.nav-tree-item');
    let draggedItem = null;
    
    items.forEach(item => {
      const handle = item.querySelector('.nav-item-handle');
      
      handle.setAttribute('draggable', 'true');
      
      handle.addEventListener('dragstart', (e) => {
        draggedItem = item;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', '');
        item.classList.add('dragging');
      });
      
      handle.addEventListener('dragend', () => {
        item.classList.remove('dragging');
        draggedItem = null;
      });
    });
    
    tree.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      
      const afterElement = this.getDragAfterElement(tree, e.clientY);
      const draggable = document.querySelector('.dragging');
      
      if (afterElement == null) {
        tree.appendChild(draggable);
      } else {
        tree.insertBefore(draggable, afterElement);
      }
    });
  },
  
  // Helper for drag & drop positioning
  getDragAfterElement: function(container, y) {
    const draggableElements = [...container.querySelectorAll('.nav-tree-item:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  },
  
  // Show form for editing/adding item
  showItemForm: function(itemId = null) {
    const form = document.getElementById('navigation-form');
    if (!form) return;
    
    form.innerHTML = '';
    
    const isEditing = itemId !== null;
    const item = itemId ? this.findItem(itemId) : null;
    
    form.innerHTML = `
      <h3>${isEditing ? 'Éditer l\'item' : 'Ajouter un item'}</h3>
      <form id="nav-item-form">
        <input type="hidden" id="nav-item-id" value="${itemId || ''}">
        <input type="hidden" id="nav-parent-id" value="${item?.parentId || ''}">
        
        <div class="form-group">
          <label for="nav-text">Texte *</label>
          <input type="text" id="nav-text" value="${item?.text || ''}" required>
        </div>
        
        <div class="form-group">
          <label for="nav-href">Lien (URL) *</label>
          <input type="text" id="nav-href" value="${item?.href || ''}" required>
          <small class="help-text">Peut être une ancre (#section) ou une URL complète</small>
        </div>
        
        <div class="form-group">
          <label for="nav-icon">Icône FontAwesome</label>
          <div class="icon-input">
            <input type="text" id="nav-icon" value="${item?.icon || ''}" placeholder="fas fa-home">
            <button type="button" class="btn-icon-picker" onclick="NavigationManager.openIconPicker()">
              <i class="fas fa-icons"></i> Choisir
            </button>
          </div>
          <small class="help-text">Exemple: fas fa-home, fas fa-user, etc.</small>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="nav-target">Cible</label>
            <select id="nav-target">
              <option value="_self" ${item?.target === '_self' ? 'selected' : ''}>Même fenêtre</option>
              <option value="_blank" ${item?.target === '_blank' ? 'selected' : ''}>Nouvel onglet</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="nav-visibility">Visibilité</label>
            <select id="nav-visibility">
              <option value="always" ${!item?.visibility || item.visibility === 'always' ? 'selected' : ''}>Toujours</option>
              <option value="logged-in" ${item?.visibility === 'logged-in' ? 'selected' : ''}>Connecté seulement</option>
              <option value="logged-out" ${item?.visibility === 'logged-out' ? 'selected' : ''}>Déconnecté seulement</option>
            </select>
          </div>
        </div>
        
        <div class="form-group">
          <label for="nav-classes">Classes CSS</label>
          <input type="text" id="nav-classes" value="${item?.classes || ''}" placeholder="btn btn-primary">
        </div>
        
        <div class="form-group">
          <label>
            <input type="checkbox" id="nav-enabled" ${item?.enabled === false ? '' : 'checked'}>
            Activé
          </label>
        </div>
        
        <div class="form-actions">
          <button type="button" class="btn-secondary" onclick="NavigationManager.cancelEdit()">
            Annuler
          </button>
          <button type="submit" class="btn-primary">
            ${isEditing ? 'Mettre à jour' : 'Ajouter'}
          </button>
          ${isEditing ? `
            <button type="button" class="btn-warning" onclick="NavigationManager.duplicateItem('${itemId}')">
              <i class="fas fa-copy"></i> Dupliquer
            </button>
          ` : ''}
        </div>
      </form>
    `;
    
    // Add form submit handler
    const navForm = document.getElementById('nav-item-form');
    if (navForm) {
      navForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveItem();
      });
    }
  },
  
  // Find item by ID
  findItem: function(itemId) {
    const items = document.querySelectorAll('.nav-tree-item');
    for (let item of items) {
      if (item.dataset.id === itemId) {
        // Extract data from the item element
        const text = item.querySelector('strong').textContent;
        const href = item.querySelector('small').textContent;
        
        return {
          id: itemId,
          text: text,
          href: href,
          // These would need to be stored in data attributes
          icon: item.dataset.icon || '',
          target: item.dataset.target || '_self',
          classes: item.dataset.classes || '',
          enabled: item.dataset.enabled !== 'false'
        };
      }
    }
    return null;
  },
  
  // Save navigation item
  saveItem: async function() {
    try {
      const formData = {
        id: document.getElementById('nav-item-id').value || `nav-${Date.now()}`,
        parentId: document.getElementById('nav-parent-id').value || null,
        text: document.getElementById('nav-text').value,
        href: document.getElementById('nav-href').value,
        icon: document.getElementById('nav-icon').value,
        target: document.getElementById('nav-target').value,
        visibility: document.getElementById('nav-visibility').value,
        classes: document.getElementById('nav-classes').value,
        enabled: document.getElementById('nav-enabled').checked,
        order: this.getNextOrder(),
        updatedAt: new Date().toISOString()
      };
      
      if (!formData.id.startsWith('nav-')) {
        formData.id = `nav-${formData.id}`;
      }
      
      // Get current navigation
      const currentNav = await APIService.getNavigation();
      let navigation = currentNav.data || [];
      
      if (formData.parentId) {
        // Find parent and add child
        navigation = this.addChildToParent(navigation, formData.parentId, formData);
      } else {
        // Add to root level
        const existingIndex = navigation.findIndex(item => item.id === formData.id);
        
        if (existingIndex >= 0) {
          // Update existing
          navigation[existingIndex] = { ...navigation[existingIndex], ...formData };
        } else {
          // Add new
          navigation.push(formData);
        }
      }
      
      // Save to server
      await APIService.updateNavigation(navigation);
      
      // Update local cache
      localStorage.setItem('website_navigation', JSON.stringify(navigation));
      
      AdminDashboard.showNotification('Navigation sauvegardée', 'success');
      
      // Refresh display
      this.renderNavigationTree(navigation);
      this.showItemForm();
      
    } catch (error) {
      console.error('Error saving navigation:', error);
      AdminDashboard.showNotification('Erreur lors de la sauvegarde', 'error');
    }
  },
  
  // Add child to parent in navigation tree
  addChildToParent: function(navigation, parentId, childItem) {
    function traverse(items) {
      for (let item of items) {
        if (item.id === parentId) {
          if (!item.children) {
            item.children = [];
          }
          item.children.push(childItem);
          return true;
        }
        if (item.children && traverse(item.children)) {
          return true;
        }
      }
      return false;
    }
    
    traverse(navigation);
    return navigation;
  },
  
  // Edit navigation item
  editItem: function(itemId) {
    this.showItemForm(itemId);
  },
  
  // Add child item
  addChildItem: function(parentId) {
    const form = document.getElementById('navigation-form');
    if (!form) return;
    
    form.innerHTML = '';
    form.innerHTML = `
      <h3>Ajouter un sous-menu</h3>
      <form id="nav-child-form">
        <input type="hidden" id="nav-parent-id" value="${parentId}">
        
        <div class="form-group">
          <label for="child-text">Texte *</label>
          <input type="text" id="child-text" required>
        </div>
        
        <div class="form-group">
          <label for="child-href">Lien *</label>
          <input type="text" id="child-href" required>
        </div>
        
        <div class="form-actions">
          <button type="button" class="btn-secondary" onclick="NavigationManager.cancelEdit()">
            Annuler
          </button>
          <button type="submit" class="btn-primary">Ajouter</button>
        </div>
      </form>
    `;
    
    const childForm = document.getElementById('nav-child-form');
    if (childForm) {
      childForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const childData = {
          id: `nav-child-${Date.now()}`,
          parentId: parentId,
          text: document.getElementById('child-text').value,
          href: document.getElementById('child-href').value,
          order: this.getNextOrder(),
          updatedAt: new Date().toISOString()
        };
        
        try {
          const currentNav = await APIService.getNavigation();
          let navigation = currentNav.data || [];
          
          navigation = this.addChildToParent(navigation, parentId, childData);
          
          await APIService.updateNavigation(navigation);
          localStorage.setItem('website_navigation', JSON.stringify(navigation));
          
          AdminDashboard.showNotification('Sous-menu ajouté', 'success');
          this.renderNavigationTree(navigation);
          this.showItemForm();
          
        } catch (error) {
          console.error('Error adding child:', error);
          AdminDashboard.showNotification('Erreur lors de l\'ajout', 'error');
        }
      });
    }
  },
  
  // Delete navigation item
  deleteItem: async function(itemId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet item de navigation ?')) {
      return;
    }
    
    try {
      const currentNav = await APIService.getNavigation();
      let navigation = currentNav.data || [];
      
      // Remove item and its children
      navigation = this.removeItemFromTree(navigation, itemId);
      
      await APIService.updateNavigation(navigation);
      localStorage.setItem('website_navigation', JSON.stringify(navigation));
      
      AdminDashboard.showNotification('Item supprimé', 'success');
      this.renderNavigationTree(navigation);
      this.showItemForm();
      
    } catch (error) {
      console.error('Error deleting item:', error);
      AdminDashboard.showNotification('Erreur lors de la suppression', 'error');
    }
  },
  
  // Remove item from navigation tree
  removeItemFromTree: function(items, itemId) {
    return items.filter(item => {
      if (item.id === itemId) {
        return false; // Remove this item
      }
      if (item.children) {
        item.children = this.removeItemFromTree(item.children, itemId);
      }
      return true;
    });
  },
  
  // Duplicate item
  duplicateItem: async function(itemId) {
    try {
      const currentNav = await APIService.getNavigation();
      const navigation = currentNav.data || [];
      
      const original = this.findItemInTree(navigation, itemId);
      if (!original) return;
      
      const duplicate = {
        ...original,
        id: `nav-${Date.now()}`,
        text: `Copie de ${original.text}`,
        order: this.getNextOrder(),
        updatedAt: new Date().toISOString()
      };
      
      // Remove children for simplicity
      delete duplicate.children;
      
      navigation.push(duplicate);
      
      await APIService.updateNavigation(navigation);
      localStorage.setItem('website_navigation', JSON.stringify(navigation));
      
      AdminDashboard.showNotification('Item dupliqué', 'success');
      this.renderNavigationTree(navigation);
      this.showItemForm(duplicate.id);
      
    } catch (error) {
      console.error('Error duplicating item:', error);
      AdminDashboard.showNotification('Erreur lors de la duplication', 'error');
    }
  },
  
  // Find item in tree
  findItemInTree: function(items, itemId) {
    for (let item of items) {
      if (item.id === itemId) {
        return item;
      }
      if (item.children) {
        const found = this.findItemInTree(item.children, itemId);
        if (found) return found;
      }
    }
    return null;
  },
  
  // Save order after drag & drop
  saveOrder: async function() {
    try {
      const tree = document.getElementById('navigation-tree');
      const items = tree.querySelectorAll('.nav-tree-item');
      
      let order = 1;
      const navigation = [];
      
      items.forEach(item => {
        const itemId = item.dataset.id;
        const existingItem = this.findItem(itemId);
        
        if (existingItem) {
          navigation.push({
            ...existingItem,
            order: order++,
            children: this.getChildrenOrder(item)
          });
        }
      });
      
      await APIService.updateNavigation(navigation);
      localStorage.setItem('website_navigation', JSON.stringify(navigation));
      
      AdminDashboard.showNotification('Ordre sauvegardé', 'success');
      
    } catch (error) {
      console.error('Error saving order:', error);
      AdminDashboard.showNotification('Erreur lors de la sauvegarde de l\'ordre', 'error');
    }
  },
  
  // Get children order
  getChildrenOrder: function(parentElement) {
    const childrenContainer = parentElement.querySelector('.nav-tree-children');
    if (!childrenContainer) return [];
    
    const children = childrenContainer.querySelectorAll('.nav-tree-item');
    let childOrder = 1;
    const childrenArray = [];
    
    children.forEach(child => {
      const childId = child.dataset.id;
      const childItem = this.findItem(childId);
      
      if (childItem) {
        childrenArray.push({
          ...childItem,
          order: childOrder++,
          children: this.getChildrenOrder(child)
        });
      }
    });
    
    return childrenArray;
  },
  
  // Get next available order number
  getNextOrder: function() {
    const items = document.querySelectorAll('.nav-tree-item');
    return items.length + 1;
  },
  
  // Cancel edit
  cancelEdit: function() {
    this.showItemForm();
  },
  
  // Open icon picker
  openIconPicker: function() {
    // Simple icon picker implementation
    const icons = [
      'fas fa-home', 'fas fa-info-circle', 'fas fa-briefcase', 'fas fa-users',
      'fas fa-envelope', 'fas fa-phone', 'fas fa-map-marker-alt', 'fas fa-globe',
      'fas fa-cog', 'fas fa-wrench', 'fas fa-chart-line', 'fas fa-shield-alt',
      'fas fa-cloud', 'fas fa-mobile-alt', 'fas fa-network-wired', 'fas fa-lock',
      'fas fa-database', 'fas fa-server', 'fas fa-code', 'fas fa-desktop'
    ];
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'icon-picker-modal';
    
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2>Choisir une icône</h2>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <div class="icon-grid">
            ${icons.map(icon => `
              <div class="icon-item" data-icon="${icon}">
                <i class="${icon}"></i>
                <small>${icon.replace('fas fa-', '')}</small>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close button
    modal.querySelector('.modal-close').addEventListener('click', () => {
      modal.remove();
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
    
    // Icon selection
    modal.querySelectorAll('.icon-item').forEach(iconItem => {
      iconItem.addEventListener('click', () => {
        const icon = iconItem.dataset.icon;
        document.getElementById('nav-icon').value = icon;
        modal.remove();
      });
    });
  }
};

// Add CSS for navigation manager
const navigationManagerStyles = `
  .navigation-editor {
    display: grid;
    grid-template-columns: 400px 1fr;
    gap: 30px;
    margin-top: 20px;
  }
  
  .nav-tree {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    max-height: 600px;
    overflow-y: auto;
  }
  
  .nav-tree-item {
    margin-bottom: 10px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    overflow: hidden;
  }
  
  .nav-tree-item.dragging {
    opacity: 0.5;
    background: #f0f9ff;
  }
  
  .nav-item-header {
    display: flex;
    align-items: center;
    padding: 15px;
    background: #f9fafb;
    cursor: move;
  }
  
  .nav-item-handle {
    padding: 5px;
    margin-right: 10px;
    color: #9ca3af;
    cursor: grab;
  }
  
  .nav-item-handle:active {
    cursor: grabbing;
  }
  
  .nav-item-content {
    flex: 1;
  }
  
  .nav-item-content strong {
    display: block;
    font-size: 14px;
    margin-bottom: 2px;
  }
  
  .nav-item-content small {
    font-size: 12px;
    color: #6b7280;
  }
  
  .nav-item-actions {
    display: flex;
    gap: 5px;
  }
  
  .nav-tree-children {
    margin-left: 40px;
    margin-top: 10px;
    padding-left: 10px;
    border-left: 2px dashed #e5e7eb;
  }
  
  .nav-tree-children .nav-tree-item {
    margin-bottom: 8px;
  }
  
  .navigation-form {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }
  
  .icon-input {
    display: flex;
    gap: 10px;
  }
  
  .icon-input input {
    flex: 1;
  }
  
  .btn-icon-picker {
    white-space: nowrap;
  }
  
  .help-text {
    display: block;
    margin-top: 5px;
    font-size: 12px;
    color: #6b7280;
  }
  
  .icon-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 15px;
    margin-top: 20px;
  }
  
  .icon-item {
    padding: 15px;
    text-align: center;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s;
  }
  
  .icon-item:hover {
    background: #f0f9ff;
    border-color: #2563eb;
  }
  
  .icon-item i {
    font-size: 24px;
    margin-bottom: 8px;
    color: #374151;
  }
  
  .icon-item small {
    display: block;
    font-size: 11px;
    color: #6b7280;
  }
  
  .navigation-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }
  
  .btn-save-order {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    background: #10b981;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
  }
  
  .btn-save-order:hover {
    background: #059669;
    transform: translateY(-2px);
  }
`;

// Add styles to document
const navigationStyleSheet = document.createElement('style');
navigationStyleSheet.textContent = navigationManagerStyles;
document.head.appendChild(navigationStyleSheet);

// Export for use in other files
window.NavigationManager = NavigationManager;