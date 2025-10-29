import express from 'express';
import multer from 'multer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';
import { 
  getResolutiveConditionRemovals,
  getResolutiveConditionRemoval,
  createResolutiveConditionRemoval,
  updateResolutiveConditionRemoval,
  deleteResolutiveConditionRemoval,
  searchEligibleBeneficiaries
} from '../controllers/agriculture.js';

const router = express.Router();

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = join(__dirname, '..', '..', 'uploads', 'agriculture', 'resolutive');
    
    // Create directory if it doesn't exist
    if (!existsSync(uploadPath)) {
      mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const fileExt = file.originalname.split('.').pop();
    cb(null, `resolutive-${uniqueSuffix}.${fileExt}`);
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

// Resolutive Condition Removal Routes
router.get('/resolutive-condition', getResolutiveConditionRemovals);
router.get('/resolutive-condition/eligible', searchEligibleBeneficiaries);
router.get('/resolutive-condition/:id', getResolutiveConditionRemoval);
router.post('/resolutive-condition', upload.single('file'), createResolutiveConditionRemoval);
router.put('/resolutive-condition/:id', upload.single('file'), updateResolutiveConditionRemoval);
router.delete('/resolutive-condition/:id', deleteResolutiveConditionRemoval);

export default router;