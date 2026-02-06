/*
  Minimal upload server to store images into ./uploads
  Usage:
    npm install
    npm start
  Then open http://localhost:3000/admin/ajout.html
*/
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 3000;
const app = express();

// ensure uploads folder exists
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e6);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${unique}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

app.use(require('cors')());
app.use(express.json());
// serve static site (so you can open /admin/ajout.html)
app.use('/', express.static(path.join(__dirname)));

// --- file upload endpoint (existing) ---
app.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'no file' });
  const url = `/uploads/${req.file.filename}`;
  res.json({ success: true, url });
});

// --- simple products persistence API (products.json) ---
const PRODUCTS_FILE = path.join(__dirname, 'products.json');

function readProductsFromDisk() {
  try {
    if (!fs.existsSync(PRODUCTS_FILE)) return [];
    const raw = fs.readFileSync(PRODUCTS_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    console.error('readProductsFromDisk error', err);
    return [];
  }
}

function writeProductsToDisk(products) {
  // atomic write
  const tmp = PRODUCTS_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(products, null, 2), 'utf8');
  fs.renameSync(tmp, PRODUCTS_FILE);
}

// public: serve products.json so clients can fetch it directly
app.get('/products.json', (req, res) => {
  return res.json(readProductsFromDisk());
});

// API: accept either an array (replace all) or a single product (upsert)
app.post('/api/products', express.json(), (req, res) => {
  try {
    const body = req.body;
    if (!body) return res.status(400).json({ error: 'no body' });

    let disk = readProductsFromDisk();

    if (Array.isArray(body)) {
      // replace
      disk = body;
      writeProductsToDisk(disk);
      return res.json({ success: true, saved: disk.length });
    }

    // single product upsert
    const p = body;
    if (!p.id || !p.title) return res.status(400).json({ error: 'invalid product' });
    const idx = disk.findIndex(x => x.id === p.id);
    if (idx === -1) disk.unshift(p); else disk[idx] = p;
    writeProductsToDisk(disk);
    return res.json({ success: true, product: p });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

app.listen(PORT, '0.0.0.0', () => console.log(`Upload server running — http://localhost:${PORT}/`));