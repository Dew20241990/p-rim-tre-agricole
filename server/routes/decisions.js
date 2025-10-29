import express from 'express';
import multer from 'multer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';
import { 
  getModifications,
  getModification,
  createModification,
  updateModification,
  deleteModification,
  getCancellations,
  getCancellation,
  createCancellation,
  updateCancellation,
  deleteCancellation,
  searchDecisions,
  getDecisionByNumberAndDate
} from '../controllers/decisions.js';
import {
  validateDecisionModification,
  validateDecisionCancellation
} from '../middleware/validation.js';

const router = express.Router();

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = join(__dirname, '..', '..', 'uploads', 'decisions');
    
    // Create directory if it doesn't exist
    if (!existsSync(uploadPath)) {
      mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const fileExt = file.originalname.split('.').pop();
    cb(null, `decision-${uniqueSuffix}.${fileExt}`);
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

// Decision Modifications Routes
router.get('/modifications', getModifications);
router.get('/modifications/:id', getModification);
router.post('/modifications', upload.single('file'), createModification);
router.put('/modifications/:id', upload.single('file'), updateModification);
router.delete('/modifications/:id', deleteModification);

// Decision Cancellations Routes
router.get('/cancellations', getCancellations);
router.get('/cancellations/:id', getCancellation);
router.post('/cancellations', upload.single('file'), createCancellation);
router.put('/cancellations/:id', upload.single('file'), updateCancellation);
router.delete('/cancellations/:id', deleteCancellation);

// Search Routes
router.get('/search', searchDecisions);
router.get('/find', getDecisionByNumberAndDate);

export default router;