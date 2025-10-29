import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import winston from 'winston';
import fs from 'fs';
import path from 'path';

// Routes
import authRoutes from './routes/auth.js';
import areasRoutes from './routes/areas.js';
import decisionsRoutes from './routes/decisions.js';
import districtRoutes from './routes/district.js';
import beneficiariesRoutes from './routes/beneficiaries.js';
import secretariatRoutes from './routes/secretariat.js';
import surveyRoutes from './routes/survey.js';
import propertiesRoutes from './routes/properties.js';
import agricultureRoutes from './routes/agriculture.js';
import dashboardRoutes from './routes/dashboard.js';
import filesRoutes from './routes/files.js';

// Middleware
import errorHandler from './middleware/errorHandler.js';
import auth from './middleware/auth.js';
import { serveFiles } from './middleware/fileMiddleware.js';

// Initialize config and Express
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();

// Logger setup
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  );
}

// Ensure uploads directory exists
const uploadsDir = join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middlewares
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:4173',
    'http://197.201.243.188',
    'http://197.201.243.188:5173',
    'http://197.201.243.188:4173',
  ],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Set JSON content type for non-file routes
app.use((req, res, next) => {
  if (!req.path.startsWith('/uploads/')) {
    res.setHeader('Content-Type', 'application/json');
  }
  next();
});

// Serve static files
app.use(
  '/uploads',
  serveFiles,
  express.static(join(__dirname, '..', 'uploads'), {
    setHeaders: (res, filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      const types = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.kml': 'application/vnd.google-earth.kml+xml',
        '.kmz': 'application/vnd.google-earth.kmz',
      };
      const contentType = types[ext];
      if (contentType) res.setHeader('Content-Type', contentType);
      if (ext === '.pdf') res.setHeader('Content-Disposition', 'inline');
    },
  })
);

// Optional: direct static for fallback (redundant but safe)
//app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));


// Debug endpoint to check if file exists
app.get('/api/check-file', (req, res) => {
  const filePath = req.query.path;
  if (!filePath) {
    return res.status(400).json({ success: false, message: 'No file path provided' });
  }

  const fullPath = join(__dirname, '..', filePath.toString());
  try {
    const exists = fs.existsSync(fullPath);
    const stats = exists ? fs.statSync(fullPath) : null;

    res.json({
      success: true,
      exists,
      path: fullPath,
      stats: stats
        ? {
            size: stats.size,
            isFile: stats.isFile(),
            isDirectory: stats.isDirectory(),
            created: stats.birthtime,
            modified: stats.mtime,
          }
        : null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking file',
      error: error.message,
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/areas', auth, areasRoutes);
app.use('/api/decisions', auth, decisionsRoutes);
app.use('/api/district', auth, districtRoutes);
app.use('/api/beneficiaries', auth, beneficiariesRoutes);
app.use('/api/secretariat', auth, secretariatRoutes);
app.use('/api/survey', auth, surveyRoutes);
app.use('/api/properties', auth, propertiesRoutes);
app.use('/api/agriculture', auth, agricultureRoutes);
app.use('/api/dashboard', auth, dashboardRoutes);
app.use('/api/files', filesRoutes);

// Global error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
});

export { logger };
