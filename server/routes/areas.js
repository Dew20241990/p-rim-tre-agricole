import express from 'express';
import multer from 'multer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';
import { 
  getAreas,
  getArea,
  createArea,
  updateArea,
  deleteArea
} from '../controllers/areas.js';
import { validateArea } from '../middleware/validation.js';

const router = express.Router();

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath;
    
    // Determine subdirectory based on file type
    if (file.fieldname === 'kmlFile') {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'areas', 'kml');
    } else {
      uploadPath = join(__dirname, '..', '..', 'uploads', 'areas');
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
    
    // Prefix filename based on file type
    let prefix = 'area';
    if (file.fieldname === 'kmlFile') {
      prefix = 'kml';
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
    if (file.fieldname === 'kmlFile') {
      // For KML files
      if (file.mimetype === 'application/vnd.google-earth.kml+xml' || 
          file.mimetype === 'application/vnd.google-earth.kmz' ||
          file.originalname.endsWith('.kml') || 
          file.originalname.endsWith('.kmz') ||
          file.mimetype === 'application/octet-stream') {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only KML and KMZ files are allowed for KML uploads.'));
      }
    } else {
      // For other files (images, etc.)
      if (file.mimetype === 'application/pdf' || 
          file.mimetype === 'image/jpeg' || 
          file.mimetype === 'image/png') {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only PDF, JPEG and PNG files are allowed.'));
      }
    }
  }
});

// Routes
router.get('/', getAreas);
router.get('/:id', getArea);
router.post('/', upload.fields([
  { name: 'areaFile', maxCount: 1 },
  { name: 'kmlFile', maxCount: 1 }
]), createArea);
router.put('/:id', upload.fields([
  { name: 'areaFile', maxCount: 1 },
  { name: 'kmlFile', maxCount: 1 }
]), updateArea);
router.delete('/:id', deleteArea);

export default router;