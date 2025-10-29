import express from 'express';
import multer from 'multer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';
import { 
  getBeneficiaries,
  getBeneficiary,
  createBeneficiary,
  updateBeneficiary,
  deleteBeneficiary,
  searchByDecision,
  searchByNationalId,
  advancedSearch
} from '../controllers/beneficiaries.js';
import { validateBeneficiary } from '../middleware/validation.js';

const router = express.Router();

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath;
    
    // Determine subdirectory based on file type
    if (file.fieldname === 'decisionFile') {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'decisions');
    } else if (file.fieldname === 'meetingRecordFile') {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'meetings');
    } else {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'beneficiaries');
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
    cb(null, `${file.fieldname}-${uniqueSuffix}.${fileExt}`);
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

// Routes
router.get('/', getBeneficiaries);
router.get('/search', advancedSearch);
router.get('/search/decision', searchByDecision);
router.get('/search/national-id', searchByNationalId);
router.get('/:id', getBeneficiary);

// Create beneficiary route with custom middleware to handle spouse JSON parsing
router.post('/', 
  upload.fields([
    { name: 'decisionFile', maxCount: 1 },
    { name: 'meetingRecordFile', maxCount: 1 }
  ]), 
  (req, res, next) => {
    // Parse spouse JSON if it exists
    if (req.body.spouse && typeof req.body.spouse === 'string') {
      try {
        // Validate that it's valid JSON
        JSON.parse(req.body.spouse);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: 'Invalid spouse data format'
        });
      }
    }
    next();
  },
  createBeneficiary
);

// Update beneficiary route with custom middleware to handle spouse JSON parsing
router.put('/:id', 
  upload.fields([
    { name: 'decisionFile', maxCount: 1 },
    { name: 'meetingRecordFile', maxCount: 1 }
  ]), 
  (req, res, next) => {
    // Parse spouse JSON if it exists
    if (req.body.spouse && typeof req.body.spouse === 'string') {
      try {
        // Validate that it's valid JSON
        JSON.parse(req.body.spouse);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: 'Invalid spouse data format'
        });
      }
    }
    next();
  },
  updateBeneficiary
);

router.delete('/:id', deleteBeneficiary);

export default router;