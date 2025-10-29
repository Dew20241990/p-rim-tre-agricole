import express from 'express';
import multer from 'multer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';
import { 
  // Land Registry Controllers
  getLandRegistryRecords,
  getLandRegistryRecord,
  createLandRegistryRecord,
  updateLandRegistryRecord,
  deleteLandRegistryRecord,
  searchLandRegistry,
  
  // Resolutive Contract Controllers
  getResolutiveContracts,
  getResolutiveContract,
  createResolutiveContract,
  updateResolutiveContract,
  deleteResolutiveContract,
  searchResolutiveContract
} from '../controllers/properties.js';

import { 
  validateLandRegistry,
  validateResolutiveContract 
} from '../middleware/validation.js';

const router = express.Router();

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath;
    
    // Determine subdirectory based on route
    if (req.originalUrl.includes('/registry')) {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'properties', 'registry');
    } else if (req.originalUrl.includes('/resolutive')) {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'properties', 'resolutive');
    } else {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'properties');
    }
    
    // Create directory if it doesn't exist
    if (!existsSync(uploadPath)) {
      mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const fileExt = file.originalname.split('.').pop();
    
    // Prefix filename based on route
    let prefix = 'property';
    if (req.originalUrl.includes('/registry')) {
      prefix = 'registry';
    } else if (req.originalUrl.includes('/resolutive')) {
      prefix = 'resolutive';
    }
    
    cb(null, `${prefix}-${uniqueSuffix}.${fileExt}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || 
        file.mimetype === 'image/jpeg' || 
        file.mimetype === 'image/png') {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPEG and PNG files are allowed.'));
    }
  }
});

// Land Registry Routes
router.get('/registry', getLandRegistryRecords);
router.get('/registry/search', searchLandRegistry);
router.get('/registry/:id', getLandRegistryRecord);
router.post('/registry', upload.single('file'), validateLandRegistry, createLandRegistryRecord);
router.put('/registry/:id', upload.single('file'), validateLandRegistry, updateLandRegistryRecord);
router.delete('/registry/:id', deleteLandRegistryRecord);

// Resolutive Contract Routes
router.get('/resolutive', getResolutiveContracts);
router.get('/resolutive/search', searchResolutiveContract);
router.get('/resolutive/:id', getResolutiveContract);
router.post('/resolutive', upload.single('file'), validateResolutiveContract, createResolutiveContract);
router.put('/resolutive/:id', upload.single('file'), validateResolutiveContract, updateResolutiveContract);
router.delete('/resolutive/:id', deleteResolutiveContract);

export default router;