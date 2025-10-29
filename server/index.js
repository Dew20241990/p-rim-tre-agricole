import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import winston from 'winston';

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

// Middleware
import errorHandler from './middleware/errorHandler.js';
import auth from './middleware/auth.js';

// Config
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Logger configuration
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173', 'http://197.201.243.188', 'http://197.201.243.188:5173', 'http://197.201.243.188:4173'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = join(__dirname, '..', 'uploads');
try {
  const fs = await import('fs');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (err) {
  logger.error('Error creating uploads directory:', err);
}

// Set proper content type for all responses
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json');
  next();
});

// Static files
app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));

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

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Server running on port ${PORT}`);
});

export { logger };