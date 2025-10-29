import express from 'express';
import pool from '../config/db.js';
import { logger } from '../index.js';
import auth from '../middleware/auth.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Login route
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Get user from database
    const [users] = await pool.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (!users.length) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const user = users[0];

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'User account is inactive'
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);

    // For development, also accept plain text password matching
    const isPlainTextMatch = password === user.password;

    if (!isMatch && !isPlainTextMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Create mock token
    const token = 'mock-token-' + Date.now();

    // Update last login
    await pool.query(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          phone: user.phone,
          role: user.role,
          lastLogin: user.last_login
        }
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in'
    });
  }
});

// Get current user route
router.get('/me', auth, async (req, res) => {
  try {
    // Get user from database using the ID from auth middleware
    const [users] = await pool.query(
      'SELECT id, name, username, email, phone, role, last_login FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        lastLogin: user.last_login
      }
    });
  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting current user'
    });
  }
});

// Update profile route
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    // Update user in database
    await pool.query(
      'UPDATE users SET name = ?, email = ?, phone = ?, updated_at = NOW() WHERE id = ?',
      [name, email, phone, req.user.id]
    );

    // Get updated user
    const [users] = await pool.query(
      'SELECT id, name, username, email, phone, role, last_login FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        lastLogin: user.last_login
      },
      message: 'Profile updated successfully'
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
});

// Update password route
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get user from database
    const [users] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];

    // Compare passwords
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    // For development, also accept plain text password matching
    const isPlainTextMatch = currentPassword === user.password;

    if (!isMatch && !isPlainTextMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await pool.query(
      'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, req.user.id]
    );

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    logger.error('Update password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating password'
    });
  }
});

// Admin routes - only accessible by admin users
// Get all users
router.get('/users', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    // Get all users
    const [users] = await pool.query(`
      SELECT 
        id, 
        username, 
        name, 
        email, 
        phone, 
        role, 
        is_active, 
        DATE_FORMAT(last_login, '%Y-%m-%d %H:%i:%s') as last_login,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updated_at
      FROM users
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting users'
    });
  }
});

// Create user
router.post('/users', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const { username, password, name, email, phone, role } = req.body;

    // Check if username already exists
    const [existingUsers] = await pool.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (existingUsers.length) {
      return res.status(400).json({
        success: false,
        message: 'Username already exists'
      });
    }

    // Check if email already exists
    if (email) {
      const [existingEmails] = await pool.query(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      if (existingEmails.length) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const id = uuidv4();
    await pool.query(`
      INSERT INTO users (
        id, username, password, name, email, phone, role, is_active, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, true, ?, ?)
    `, [
      id,
      username,
      hashedPassword,
      name,
      email,
      phone,
      role,
      req.user.id,
      req.user.id
    ]);

    // Get created user
    const [users] = await pool.query(`
      SELECT 
        id, 
        username, 
        name, 
        email, 
        phone, 
        role, 
        is_active, 
        DATE_FORMAT(last_login, '%Y-%m-%d %H:%i:%s') as last_login,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updated_at
      FROM users
      WHERE id = ?
    `, [id]);

    res.status(201).json({
      success: true,
      data: users[0],
      message: 'User created successfully'
    });
  } catch (error) {
    logger.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user'
    });
  }
});

// Update user
router.put('/users/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const { id } = req.params;
    const { name, email, phone, role, is_active } = req.body;

    // Check if user exists
    const [existingUsers] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (!existingUsers.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if email already exists (if changing email)
    if (email && email !== existingUsers[0].email) {
      const [existingEmails] = await pool.query(
        'SELECT * FROM users WHERE email = ? AND id != ?',
        [email, id]
      );

      if (existingEmails.length) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    // Prevent changing the role of the main admin user
    if (existingUsers[0].username === 'admin' && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot change the role of the main admin user'
      });
    }

    // Update user
    await pool.query(`
      UPDATE users
      SET name = ?, email = ?, phone = ?, role = ?, is_active = ?, updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `, [
      name,
      email,
      phone,
      role,
      is_active,
      req.user.id,
      id
    ]);

    // Get updated user
    const [users] = await pool.query(`
      SELECT 
        id, 
        username, 
        name, 
        email, 
        phone, 
        role, 
        is_active, 
        DATE_FORMAT(last_login, '%Y-%m-%d %H:%i:%s') as last_login,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updated_at
      FROM users
      WHERE id = ?
    `, [id]);

    res.json({
      success: true,
      data: users[0],
      message: 'User updated successfully'
    });
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user'
    });
  }
});

// Reset user password
router.put('/users/:id/password', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const { id } = req.params;
    const { password } = req.body;

    // Check if user exists
    const [existingUsers] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (!existingUsers.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update password
    await pool.query(`
      UPDATE users
      SET password = ?, updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `, [
      hashedPassword,
      req.user.id,
      id
    ]);

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    logger.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting password'
    });
  }
});

// Delete user
router.delete('/users/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const { id } = req.params;

    // Check if user exists
    const [existingUsers] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (!existingUsers.length) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting the main admin user
    if (existingUsers[0].username === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete the main admin user'
      });
    }

    // Delete user
    await pool.query('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    logger.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
});

export default router;