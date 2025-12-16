const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'assets/uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Helper function to load JSON data safely
function loadJSONFile(filename, defaultData = []) {
  const filePath = path.join(__dirname, 'data', filename);
  
  // Create data directory if it doesn't exist
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  // Create file with default data if it doesn't exist
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
    console.log(`Created ${filename} with default data`);
  }
  
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return defaultData;
  }
}

// Helper function to save JSON data
function saveJSONFile(filename, data) {
  const filePath = path.join(__dirname, 'data', filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error(`Error saving ${filename}:`, error);
    return false;
  }
}

// Load initial database
let db = {
  sections: loadJSONFile('sections.json', []),
  navigation: loadJSONFile('navigation.json', []),
  content: loadJSONFile('content.json', []),
  media: loadJSONFile('media.json', []),
  seo: loadJSONFile('seo.json', { global: {}, pages: [] }),
  users: loadJSONFile('users.json', []),
  settings: loadJSONFile('settings.json', {})
};

// Save to file function
function saveDB() {
  saveJSONFile('sections.json', db.sections);
  saveJSONFile('navigation.json', db.navigation);
  saveJSONFile('content.json', db.content);
  saveJSONFile('media.json', db.media);
  saveJSONFile('seo.json', db.seo);
  saveJSONFile('users.json', db.users);
  saveJSONFile('settings.json', db.settings);
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  // For demo purposes, accept any token or no token
  // In production, implement proper JWT verification
  if (token || process.env.NODE_ENV === 'development') {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// API Routes
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ valid: true });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // In production, verify against database
  // For demo, accept any credentials
  const user = {
    id: 1,
    name: 'Administrateur',
    email: email || 'admin@sem.com',
    role: 'admin',
    createdAt: new Date().toISOString()
  };
  
  res.json({
    token: 'demo-token-' + Date.now(),
    user
  });
});

// Sections API
app.get('/api/sections', authenticateToken, (req, res) => {
  res.json({ data: db.sections });
});

app.get('/api/sections/:id', authenticateToken, (req, res) => {
  const section = db.sections.find(s => s.id === req.params.id);
  if (section) {
    res.json({ data: section });
  } else {
    res.status(404).json({ error: 'Section not found' });
  }
});

app.post('/api/sections', authenticateToken, (req, res) => {
  const section = { 
    ...req.body, 
    id: req.body.id || `section-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.sections.push(section);
  saveDB();
  res.json({ data: section });
});

app.put('/api/sections/:id', authenticateToken, (req, res) => {
  const index = db.sections.findIndex(s => s.id === req.params.id);
  if (index >= 0) {
    db.sections[index] = { 
      ...db.sections[index], 
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    saveDB();
    res.json({ data: db.sections[index] });
  } else {
    res.status(404).json({ error: 'Section not found' });
  }
});

app.delete('/api/sections/:id', authenticateToken, (req, res) => {
  db.sections = db.sections.filter(s => s.id !== req.params.id);
  saveDB();
  res.json({ success: true });
});

app.put('/api/sections/reorder', authenticateToken, (req, res) => {
  const orderData = req.body.order || [];
  orderData.forEach(({ id, order }) => {
    const section = db.sections.find(s => s.id === id);
    if (section) {
      section.order = order;
    }
  });
  saveDB();
  res.json({ success: true });
});

// Navigation API
app.get('/api/navigation', authenticateToken, (req, res) => {
  res.json({ data: db.navigation });
});

app.put('/api/navigation', authenticateToken, (req, res) => {
  db.navigation = req.body || [];
  saveDB();
  res.json({ data: db.navigation });
});

// Content API
app.get('/api/content', authenticateToken, (req, res) => {
  const type = req.query.type || 'all';
  const content = type === 'all' 
    ? db.content 
    : db.content.filter(c => c.type === type);
  res.json({ data: content });
});

app.get('/api/content/:type/:id', authenticateToken, (req, res) => {
  const content = db.content.find(c => c.id === req.params.id);
  if (content) {
    res.json({ data: content });
  } else {
    res.status(404).json({ error: 'Content not found' });
  }
});

app.post('/api/content', authenticateToken, (req, res) => {
  const content = { 
    ...req.body, 
    id: req.body.id || `content-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.content.push(content);
  saveDB();
  res.json({ data: content });
});

app.put('/api/content/:type/:id', authenticateToken, (req, res) => {
  const index = db.content.findIndex(c => c.id === req.params.id);
  if (index >= 0) {
    db.content[index] = { 
      ...db.content[index], 
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    saveDB();
    res.json({ data: db.content[index] });
  } else {
    res.status(404).json({ error: 'Content not found' });
  }
});

app.delete('/api/content/:type/:id', authenticateToken, (req, res) => {
  db.content = db.content.filter(c => c.id !== req.params.id);
  saveDB();
  res.json({ success: true });
});

// Media API
app.get('/api/media', authenticateToken, (req, res) => {
  res.json({ data: db.media });
});

app.post('/api/media/upload', upload.single('file'), authenticateToken, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const file = req.file;
    const mediaItem = {
      id: `media-${Date.now()}`,
      originalname: file.originalname,
      filename: file.filename,
      url: `/assets/uploads/${file.filename}`,
      mimetype: file.mimetype,
      size: file.size,
      uploadedAt: new Date().toISOString()
    };
    
    db.media.push(mediaItem);
    saveDB();
    
    res.json({ data: mediaItem });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

app.delete('/api/media/:id', authenticateToken, (req, res) => {
  const media = db.media.find(m => m.id === req.params.id);
  if (media && media.url) {
    try {
      // Delete file from server if it's in uploads directory
      if (media.url.includes('uploads/')) {
        const filePath = path.join(__dirname, media.url);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }
  
  db.media = db.media.filter(m => m.id !== req.params.id);
  saveDB();
  res.json({ success: true });
});

// SEO API
app.get('/api/seo', authenticateToken, (req, res) => {
  res.json({ data: db.seo });
});

app.put('/api/seo', authenticateToken, (req, res) => {
  db.seo = { ...db.seo, ...req.body };
  saveDB();
  res.json({ data: db.seo });
});

// Analytics API (mock data)
app.get('/api/analytics', authenticateToken, (req, res) => {
  const period = req.query.period || '7days';
  const analytics = {
    visits: Math.floor(Math.random() * 10000) + 5000,
    pageviews: Math.floor(Math.random() * 50000) + 25000,
    bounceRate: Math.floor(Math.random() * 50 + 20),
    avgSession: Math.floor(Math.random() * 300 + 120),
    topPages: [
      { page: '/', views: 1250 },
      { page: '/services', views: 890 },
      { page: '/about', views: 650 }
    ],
    sources: [
      { source: 'Direct', percentage: 40 },
      { source: 'Organic', percentage: 30 },
      { source: 'Social', percentage: 20 },
      { source: 'Referral', percentage: 10 }
    ],
    period: period
  };
  
  res.json({ data: analytics });
});

// Users API
app.get('/api/users', authenticateToken, (req, res) => {
  res.json({ data: db.users });
});

// Backup API (mock data)
app.get('/api/backups', authenticateToken, (req, res) => {
  const backups = [
    { id: 'backup-1', date: '2024-01-15', size: '2.5MB', type: 'full' },
    { id: 'backup-2', date: '2024-01-14', size: '2.4MB', type: 'incremental' }
  ];
  res.json({ data: backups });
});

app.post('/api/backup', authenticateToken, (req, res) => {
  const backup = {
    id: `backup-${Date.now()}`,
    date: new Date().toISOString(),
    size: '2.5MB',
    type: 'full'
  };
  res.json({ data: backup });
});

// Serve main website
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Serve admin dashboard
app.get('/admin/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin/dashboard.html'));
});

// Serve static files
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/templates', express.static(path.join(__dirname, 'templates')));

// Create default directories
const directories = ['assets/uploads', 'templates'];
directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Create a simple hero template for testing
if (!fs.existsSync('templates/hero.html')) {
  fs.writeFileSync('templates/hero.html', `
<section id="hero" class="hero-section">
  <div class="hero-content">
    <h1>Smart Engineering & Management</h1>
    <p>Solutions innovantes en ingénierie IT et télécoms</p>
    <a href="#services" class="btn btn-primary">Découvrir nos solutions</a>
  </div>
</section>
  `);
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║         SEM Website Server               ║
║         Now running on port ${PORT}       ║
╠══════════════════════════════════════════╣
║ 🌐 Website:   http://localhost:${PORT}     ║
║ 🛠️  Admin:     http://localhost:${PORT}/admin/dashboard.html ║
║ 📁 API:       http://localhost:${PORT}/api ║
╚══════════════════════════════════════════╝
  `);
});