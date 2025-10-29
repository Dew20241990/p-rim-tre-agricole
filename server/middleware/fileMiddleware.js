import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../index.js';

// Create uploads directory if it doesn't exist
const createUploadDir = (dirPath) => {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      logger.info(`Created directory: ${dirPath}`);
    }
  } catch (err) {
    logger.error(`Error creating directory ${dirPath}:`, err);
  }
};

// Base upload directory
const uploadsBaseDir = path.join(process.cwd(), 'uploads');
createUploadDir(uploadsBaseDir);

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = uploadsBaseDir;
    
    // Determine subdirectory based on route and file type
    if (req.originalUrl.includes('/areas')) {
      if (file.fieldname === 'kmlFile') {
        uploadPath = path.join(uploadsBaseDir, 'areas', 'kml');
      } else {
        uploadPath = path.join(uploadsBaseDir, 'areas');
      }
    } else if (req.originalUrl.includes('/decisions')) {
      uploadPath = path.join(uploadsBaseDir, 'decisions');
    } else if (req.originalUrl.includes('/district')) {
      uploadPath = path.join(uploadsBaseDir, 'district');
    } else if (req.originalUrl.includes('/beneficiaries')) {
      uploadPath = path.join(uploadsBaseDir, 'beneficiaries');
    } else if (req.originalUrl.includes('/secretariat')) {
      uploadPath = path.join(uploadsBaseDir, 'secretariat');
    } else if (req.originalUrl.includes('/survey')) {
      if (req.originalUrl.includes('/cc4')) {
        uploadPath = path.join(uploadsBaseDir, 'survey', 'cc4');
      } else if (req.originalUrl.includes('/registry')) {
        uploadPath = path.join(uploadsBaseDir, 'survey', 'registry');
      } else if (req.originalUrl.includes('/resolutive')) {
        uploadPath = path.join(uploadsBaseDir, 'survey', 'resolutive');
      } else {
        uploadPath = path.join(uploadsBaseDir, 'survey');
      }
    } else if (req.originalUrl.includes('/properties')) {
      if (req.originalUrl.includes('/registry')) {
        uploadPath = path.join(uploadsBaseDir, 'properties', 'registry');
      } else if (req.originalUrl.includes('/resolutive')) {
        uploadPath = path.join(uploadsBaseDir, 'properties', 'resolutive');
      } else {
        uploadPath = path.join(uploadsBaseDir, 'properties');
      }
    } else if (req.originalUrl.includes('/agriculture')) {
      if (req.originalUrl.includes('/resolutive-condition')) {
        uploadPath = path.join(uploadsBaseDir, 'agriculture', 'resolutive');
      } else {
        uploadPath = path.join(uploadsBaseDir, 'agriculture');
      }
    } else {
      uploadPath = path.join(uploadsBaseDir, 'other');
    }
    
    // Create directory if it doesn't exist
    createUploadDir(uploadPath);
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate a unique filename
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const fileExt = path.extname(file.originalname);
    const fileName = `${path.basename(file.originalname, fileExt)}-${uniqueSuffix}${fileExt}`;
    
    cb(null, fileName);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Define allowed file types
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/vnd.google-earth.kml+xml',
    'application/vnd.google-earth.kmz',
    'application/octet-stream' // For KML files that might be misidentified
  ];
  
  // Check if the file type is allowed
  if (allowedTypes.includes(file.mimetype) || 
      file.originalname.endsWith('.kml') || 
      file.originalname.endsWith('.kmz')) {
    cb(null, true);
  } else {
    cb(new Error(`نوع الملف غير مسموح به. الأنواع المسموح بها: PDF, JPEG, PNG, KML, KMZ`), false);
  }
};

// Create multer upload instance
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter
});

// Error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // A Multer error occurred when uploading
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'حجم الملف يتجاوز الحد المسموح به (10 ميجابايت)'
      });
    }
    return res.status(400).json({
      success: false,
      message: `خطأ في رفع الملف: ${err.message}`
    });
  } else if (err) {
    // An unknown error occurred
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
  
  // No error
  next();
};

// Middleware to serve static files with proper headers
const serveFiles = (req, res, next) => {
  // Set headers for PDF files
  if (req.path.endsWith('.pdf')) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
  }
  
  // Set headers for image files
  if (req.path.match(/\.(jpg|jpeg|png|gif)$/i)) {
    const ext = path.extname(req.path).toLowerCase().substring(1);
    res.setHeader('Content-Type', `image/${ext === 'jpg' ? 'jpeg' : ext}`);
  }
  
  // Set headers for KML files
  if (req.path.endsWith('.kml')) {
    res.setHeader('Content-Type', 'application/vnd.google-earth.kml+xml');
  }
  
  // Set headers for KMZ files
  if (req.path.endsWith('.kmz')) {
    res.setHeader('Content-Type', 'application/vnd.google-earth.kmz');
  }
  
  next();
};

export { upload, handleMulterError, serveFiles };