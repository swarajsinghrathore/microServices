const express = require('express');
const multer = require('multer');
const path = require('path');
const { enqueueImport } = require('../controllers/importController');

const router = express.Router();

const uploadDir = path.join(__dirname, '../../uploads');
const storage = multer({
  dest: uploadDir,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});
const upload = storage.single('file');

// POST /api/import/products
router.post('/products', upload, enqueueImport);

module.exports = router;
