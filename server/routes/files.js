import express from 'express';
import path from 'path';
import fs from 'fs';
import { logger } from '../index.js';

const router = express.Router();
const __dirname = path.dirname(new URL(import.meta.url).pathname);
const uploadsDir = path.join(process.cwd(), 'uploads');

// Route to check if a file exists
router.get('/check', (req, res) => {
  const filePath = req.query.path;
  if (!filePath) {
    return res.status(400).json({ success: false, message: 'No file path provided' });
  }
  
  const fullPath = path.join(process.cwd(), filePath.toString());
  
  try {
    const exists = fs.existsSync(fullPath);
    const stats = exists ? fs.statSync(fullPath) : null;
    
    res.json({
      success: true,
      exists,
      path: fullPath,
      stats: stats ? {
        size: stats.size,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory(),
        created: stats.birthtime,
        modified: stats.mtime
      } : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking file',
      error: error.message
    });
  }
});

// Route to get file info
router.get('/info/:folder/:filename', (req, res) => {
  const { folder, filename } = req.params;
  
  // Sanitize the file path to prevent directory traversal attacks
  const sanitizedFolder = path.normalize(folder).replace(/^(\.\.(\/|\\|$))+/, '');
  const sanitizedFilename = path.normalize(filename).replace(/^(\.\.(\/|\\|$))+/, '');
  
  const filePath = path.join(uploadsDir, sanitizedFolder, sanitizedFilename);
  
  try {
    const exists = fs.existsSync(filePath);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    const stats = fs.statSync(filePath);
    
    // Determine file type based on extension
    const ext = path.extname(filePath).toLowerCase();
    let fileType = 'other';
    
    if (ext === '.pdf') {
      fileType = 'pdf';
    } else if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
      fileType = 'image';
    } else if (['.kml', '.kmz'].includes(ext)) {
      fileType = 'kml';
    }
    
    res.json({
      success: true,
      file: {
        name: sanitizedFilename,
        path: `/uploads/${sanitizedFolder}/${sanitizedFilename}`,
        size: stats.size,
        type: fileType,
        created: stats.birthtime,
        modified: stats.mtime
      }
    });
  } catch (error) {
    logger.error('Error getting file info:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting file info',
      error: error.message
    });
  }
});

// Route to serve files with proper headers
router.get('/:folder/:filename', (req, res) => {
  const { folder, filename } = req.params;
  
  // Sanitize the file path to prevent directory traversal attacks
  const sanitizedFolder = path.normalize(folder).replace(/^(\.\.(\/|\\|$))+/, '');
  const sanitizedFilename = path.normalize(filename).replace(/^(\.\.(\/|\\|$))+/, '');
  
  const filePath = path.join(uploadsDir, sanitizedFolder, sanitizedFilename);
  
  try {
    const exists = fs.existsSync(filePath);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    // Set appropriate content type based on file extension
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.pdf') {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline');
    } else if (ext === '.jpg' || ext === '.jpeg') {
      res.setHeader('Content-Type', 'image/jpeg');
    } else if (ext === '.png') {
      res.setHeader('Content-Type', 'image/png');
    } else if (ext === '.gif') {
      res.setHeader('Content-Type', 'image/gif');
    } else if (ext === '.kml') {
      res.setHeader('Content-Type', 'application/vnd.google-earth.kml+xml');
    } else if (ext === '.kmz') {
      res.setHeader('Content-Type', 'application/vnd.google-earth.kmz');
    } else {
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${sanitizedFilename}"`);
    }
    
    // Add CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    logger.error('Error serving file:', error);
    res.status(500).json({
      success: false,
      message: 'Error serving file',
      error: error.message
    });
  }
});

// Route to get file as base64 data
router.get('/data/:folder/:filename', (req, res) => {
  const { folder, filename } = req.params;
  
  // Sanitize the file path to prevent directory traversal attacks
  const sanitizedFolder = path.normalize(folder).replace(/^(\.\.(\/|\\|$))+/, '');
  const sanitizedFilename = path.normalize(filename).replace(/^(\.\.(\/|\\|$))+/, '');
  
  const filePath = path.join(uploadsDir, sanitizedFolder, sanitizedFilename);
  
  try {
    const exists = fs.existsSync(filePath);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    // Read file as base64
    const fileData = fs.readFileSync(filePath);
    const base64Data = fileData.toString('base64');
    
    // Determine MIME type based on extension
    const ext = path.extname(filePath).toLowerCase();
    let mimeType = 'application/octet-stream';
    
    if (ext === '.pdf') {
      mimeType = 'application/pdf';
    } else if (ext === '.jpg' || ext === '.jpeg') {
      mimeType = 'image/jpeg';
    } else if (ext === '.png') {
      mimeType = 'image/png';
    } else if (ext === '.gif') {
      mimeType = 'image/gif';
    } else if (ext === '.kml') {
      mimeType = 'application/vnd.google-earth.kml+xml';
    } else if (ext === '.kmz') {
      mimeType = 'application/vnd.google-earth.kmz';
    }
    
    res.json({
      success: true,
      data: `data:${mimeType};base64,${base64Data}`,
      filename: sanitizedFilename,
      mimeType: mimeType
    });
  } catch (error) {
    logger.error('Error getting file data:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting file data',
      error: error.message
    });
  }
});

export default router;