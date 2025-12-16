const fs = require('fs');
const path = require('path');

console.log('Setting up SEM Website...\n');

// Create directories
const directories = [
  'css',
  'js', 
  'admin',
  'templates',
  'assets/images',
  'assets/uploads',
  'data'
];

directories.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Created: ${dir}`);
  }
});

// Create data files
const dataFiles = {
  'sections.json': `[
  {
    "id": "hero",
    "name": "Section Hero",
    "type": "hero",
    "order": 1,
    "status": "active",
    "visible": true,
    "content": {
      "title": "Smart Engineering & Management",
      "subtitle": "Solutions innovantes en ingénierie IT et télécoms",
      "ctaText": "Découvrir nos solutions",
      "ctaLink": "#services"
    }
  }
]`,

  'navigation.json': `[
  {
    "id": "nav-home",
    "text": "Accueil",
    "href": "#home",
    "icon": "fas fa-home",
    "order": 1,
    "enabled": true
  },
  {
    "id": "nav-about",
    "text": "À propos",
    "href": "#about",
    "icon": "fas fa-info-circle",
    "order": 2,
    "enabled": true
  }
]`,

  'content.json': `[
  {
    "id": "home-page",
    "title": "Accueil",
    "type": "page",
    "status": "published",
    "content": "<h1>Bienvenue chez SEM</h1><p>Votre partenaire en solutions IT innovantes.</p>",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  }
]`,

  'media.json': `[
  {
    "id": "media-1",
    "originalname": "logo.png",
    "filename": "logo.png",
    "url": "/assets/images/logo.png",
    "mimetype": "image/png",
    "size": 10240,
    "uploadedAt": "2024-01-15T10:00:00.000Z"
  }
]`,

  'seo.json': `{
  "global": {
    "title": "SEM - Smart Engineering & Management",
    "description": "Solutions innovantes en ingénierie IT et télécoms",
    "keywords": "IT, télécoms, ingénierie",
    "author": "SEM"
  },
  "pages": []
}`,

  'users.json': `[
  {
    "id": 1,
    "name": "Administrateur",
    "email": "admin@sem.com",
    "role": "admin",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
]`,

  'settings.json': `{
  "siteName": "SEM",
  "siteUrl": "http://localhost:3000",
  "contactEmail": "contact@sem.com"
}`
};

Object.entries(dataFiles).forEach(([filename, content]) => {
  const filePath = path.join(__dirname, 'data', filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content);
    console.log(`📄 Created: data/${filename}`);
  }
});

// Create a simple hero template
const heroTemplate = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Hero Section</title>
    <link rel="stylesheet" href="../css/styles.css">
</head>
<body>
    <section id="hero" class="hero-section">
        <div class="hero-content">
            <h1 data-content-id="hero-title">Smart Engineering & Management</h1>
            <p data-content-id="hero-subtitle">Solutions innovantes en ingénierie IT et télécoms</p>
            <a href="#services" class="btn btn-primary" data-content-id="hero-cta">Découvrir nos solutions</a>
        </div>
    </section>
</body>
</html>`;

const templatePath = path.join(__dirname, 'templates', 'hero.html');
if (!fs.existsSync(templatePath)) {
  fs.writeFileSync(templatePath, heroTemplate);
  console.log('📄 Created: templates/hero.html');
}

// Create placeholder logo
const logoPath = path.join(__dirname, 'assets', 'images', 'logo.png');
if (!fs.existsSync(logoPath)) {
  // Create a simple text logo
  const logo = `
    <svg width="200" height="60" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="60" fill="#2563eb" rx="8"/>
      <text x="100" y="35" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="white" text-anchor="middle">SEM</text>
    </svg>
  `;
  fs.writeFileSync(logoPath, logo);
  console.log('🖼️ Created: assets/images/logo.png (placeholder)');
}

console.log('\n✅ Setup completed successfully!');
console.log('\nNext steps:');
console.log('1. Run: npm install');
console.log('2. Run: npm start');
console.log('3. Open: http://localhost:3000');
console.log('4. Admin: http://localhost:3000/admin/dashboard.html');
console.log('\nDefault login credentials:');
console.log('📧 Email: admin@sem.com');
console.log('🔑 Password: any password works in demo mode');