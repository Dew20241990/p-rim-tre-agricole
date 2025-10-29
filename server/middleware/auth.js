import { logger } from '../index.js';

const auth = (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '') || '';
    
    // Check if token exists
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'No token, authorization denied' 
      });
    }

    // For development, verify token exists but don't validate it
    // In production, this should properly validate the JWT token
    if (token) {
      // Add mock user data
      req.user = {
        id: '1',
        role: 'admin'
      };
      next();
    } else {
      res.status(401).json({ 
        success: false,
        message: 'Token is not valid' 
      });
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    res.status(401).json({ 
      success: false,
      message: 'Token is not valid' 
    });
  }
};

export default auth;