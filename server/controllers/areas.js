import { v4 as uuidv4 } from 'uuid';
import { unlink } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';
import { logger } from '../index.js';
import fs from 'fs/promises';

// Get current file directory for file paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get all areas
export const getAreas = async (req, res) => {
  try {
    const [areas] = await pool.query(`
      SELECT 
        id,
        name,
        size,
        DATE_FORMAT(date, '%Y-%m-%d') as date,
        google_maps_url as googleMapsUrl,
        type,
        description,
        total_plots as totalPlots,
        allocated_plots as allocatedPlots,
        status,
        kml_url as kmlUrl,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM agricultural_areas
      ORDER BY created_at DESC
    `);

    // Get statistics for each area
    const areasWithStats = await Promise.all(areas.map(async (area) => {
      // Get total beneficiaries count
      const [beneficiariesCount] = await pool.query(`
        SELECT COUNT(*) as count
        FROM beneficiaries b
        JOIN decisions d ON b.decision_id = d.id
        WHERE d.area_id = ?
      `, [area.id]);

      // Get total allocated area
      const [allocatedArea] = await pool.query(`
        SELECT COALESCE(SUM(plot_area), 0) as total
        FROM beneficiaries b
        JOIN decisions d ON b.decision_id = d.id
        WHERE d.area_id = ?
      `, [area.id]);

      return {
        ...area,
        statistics: {
          totalBeneficiaries: beneficiariesCount[0].count,
          allocatedArea: allocatedArea[0].total,
          remainingArea: area.size - allocatedArea[0].total
        }
      };
    }));

    res.json({
      success: true,
      data: areasWithStats
    });
  } catch (error) {
    logger.error('Error getting areas:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting areas'
    });
  }
};

// Get single area
export const getArea = async (req, res) => {
  try {
    const [area] = await pool.query(`
      SELECT 
        id,
        name,
        size,
        DATE_FORMAT(date, '%Y-%m-%d') as date,
        google_maps_url as googleMapsUrl,
        type,
        description,
        total_plots as totalPlots,
        allocated_plots as allocatedPlots,
        status,
        kml_url as kmlUrl,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM agricultural_areas
      WHERE id = ?
    `, [req.params.id]);

    if (!area.length) {
      return res.status(404).json({
        success: false,
        message: 'Area not found'
      });
    }

    // Get beneficiaries for this area
    const [beneficiaries] = await pool.query(`
      SELECT 
        b.id,
        b.national_id as nationalId,
        b.first_name as firstName,
        b.last_name as lastName,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.area_id = ?
      ORDER BY b.created_at DESC
    `, [req.params.id]);

    // Get statistics
    const [allocatedArea] = await pool.query(`
      SELECT COALESCE(SUM(plot_area), 0) as total
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.area_id = ?
    `, [req.params.id]);

    res.json({
      success: true,
      data: {
        ...area[0],
        beneficiaries,
        statistics: {
          totalBeneficiaries: beneficiaries.length,
          allocatedArea: allocatedArea[0].total,
          remainingArea: area[0].size - allocatedArea[0].total
        }
      }
    });
  } catch (error) {
    logger.error('Error getting area:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting area'
    });
  }
};

// Create area
export const createArea = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { 
      name, 
      size, 
      date, 
      googleMapsUrl, 
      type,
      description,
      totalPlots 
    } = req.body;

    const id = uuidv4();
    const userId = req.user?.id || '1';

    await connection.query(`
      INSERT INTO agricultural_areas (
        id, name, size, date, google_maps_url, type, 
        description, total_plots, status, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'متاح', ?, ?)
    `, [
      id, 
      name, 
      size, 
      date, 
      googleMapsUrl, 
      type,
      description,
      totalPlots,
      userId,
      userId
    ]);

    // Handle KML file upload if provided
    let kmlUrl = null;
    if (req.files && req.files.kmlFile && req.files.kmlFile.length > 0) {
      const kmlFile = req.files.kmlFile[0];
      
      // Create uploads directory if it doesn't exist
      const kmlDir = join(__dirname, '..', '..', 'uploads', 'areas', 'kml');
      try {
        await fs.mkdir(kmlDir, { recursive: true });
      } catch (err) {
        logger.error('Error creating KML directory:', err);
      }
      
      // Create a unique filename for the KML file
      const kmlFilename = `kml-${id}.kml`;
      const kmlPath = join(kmlDir, kmlFilename);
      kmlUrl = `/uploads/areas/kml/${kmlFilename}`;
      
      // Copy the uploaded file to the destination
      try {
        await fs.copyFile(kmlFile.path, kmlPath);
        
        // Delete the temporary file
        await fs.unlink(kmlFile.path);
        
        // Update the area with the KML URL
        await connection.query(`
          UPDATE agricultural_areas
          SET kml_url = ?
          WHERE id = ?
        `, [kmlUrl, id]);
        
        logger.info(`KML file saved to ${kmlPath}`);
      } catch (err) {
        logger.error('Error saving KML file:', err);
        throw new Error('Error saving KML file');
      }
    }

    await connection.commit();

    // Get the created area
    const [area] = await connection.query(`
      SELECT 
        id,
        name,
        size,
        DATE_FORMAT(date, '%Y-%m-%d') as date,
        google_maps_url as googleMapsUrl,
        type,
        description,
        total_plots as totalPlots,
        allocated_plots as allocatedPlots,
        status,
        kml_url as kmlUrl,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM agricultural_areas
      WHERE id = ?
    `, [id]);

    res.status(201).json({
      success: true,
      data: {
        ...area[0],
        statistics: {
          totalBeneficiaries: 0,
          allocatedArea: 0,
          remainingArea: size
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating area:', error);
    
    // Delete uploaded files if they exist
    if (req.files) {
      for (const fileArray of Object.values(req.files)) {
        for (const file of fileArray) {
          try {
            await fs.unlink(file.path);
          } catch (unlinkError) {
            logger.error('Error deleting file:', unlinkError);
          }
        }
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating area: ' + error.message
    });
  } finally {
    connection.release();
  }
};

// Update area
export const updateArea = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { 
      name, 
      size, 
      date, 
      googleMapsUrl, 
      type,
      description,
      totalPlots,
      status 
    } = req.body;

    const userId = req.user?.id || '1';

    // Check if area exists
    const [area] = await connection.query(
      'SELECT * FROM agricultural_areas WHERE id = ?',
      [id]
    );

    if (!area.length) {
      return res.status(404).json({
        success: false,
        message: 'Area not found'
      });
    }

    // Update area
    await connection.query(`
      UPDATE agricultural_areas
      SET name = ?, size = ?, date = ?, google_maps_url = ?, 
          type = ?, description = ?, total_plots = ?, 
          status = ?, updated_by = ?
      WHERE id = ?
    `, [
      name, 
      size, 
      date, 
      googleMapsUrl, 
      type,
      description,
      totalPlots,
      status || area[0].status,
      userId,
      id
    ]);

    // Handle KML file upload if provided
    let kmlUrl = area[0].kml_url;
    if (req.files && req.files.kmlFile && req.files.kmlFile.length > 0) {
      const kmlFile = req.files.kmlFile[0];
      
      // Create uploads directory if it doesn't exist
      const kmlDir = join(__dirname, '..', '..', 'uploads', 'areas', 'kml');
      try {
        await fs.mkdir(kmlDir, { recursive: true });
      } catch (err) {
        logger.error('Error creating KML directory:', err);
      }
      
      // Create a unique filename for the KML file
      const kmlFilename = `kml-${id}.kml`;
      const kmlPath = join(kmlDir, kmlFilename);
      kmlUrl = `/uploads/areas/kml/${kmlFilename}`;
      
      // Delete old KML file if it exists
      try {
        const oldKmlPath = join(kmlDir, `kml-${id}.kml`);
        await fs.access(oldKmlPath);
        await fs.unlink(oldKmlPath);
      } catch (err) {
        // File doesn't exist or can't be accessed, ignore
      }
      
      // Copy the uploaded file to the destination
      try {
        await fs.copyFile(kmlFile.path, kmlPath);
        
        // Delete the temporary file
        await fs.unlink(kmlFile.path);
        
        // Update the area with the KML URL
        await connection.query(`
          UPDATE agricultural_areas
          SET kml_url = ?
          WHERE id = ?
        `, [kmlUrl, id]);
        
        logger.info(`KML file saved to ${kmlPath}`);
      } catch (err) {
        logger.error('Error saving KML file:', err);
        throw new Error('Error saving KML file');
      }
    }

    await connection.commit();

    // Get the updated area with statistics
    const [updatedArea] = await connection.query(`
      SELECT 
        id,
        name,
        size,
        DATE_FORMAT(date, '%Y-%m-%d') as date,
        google_maps_url as googleMapsUrl,
        type,
        description,
        total_plots as totalPlots,
        allocated_plots as allocatedPlots,
        status,
        kml_url as kmlUrl,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM agricultural_areas
      WHERE id = ?
    `, [id]);

    // Get statistics
    const [beneficiariesCount] = await pool.query(`
      SELECT COUNT(*) as count
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.area_id = ?
    `, [id]);

    const [allocatedArea] = await pool.query(`
      SELECT COALESCE(SUM(plot_area), 0) as total
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.area_id = ?
    `, [id]);

    res.json({
      success: true,
      data: {
        ...updatedArea[0],
        statistics: {
          totalBeneficiaries: beneficiariesCount[0].count,
          allocatedArea: allocatedArea[0].total,
          remainingArea: size - allocatedArea[0].total
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating area:', error);
    
    // Delete uploaded files if they exist
    if (req.files) {
      for (const fileArray of Object.values(req.files)) {
        for (const file of fileArray) {
          try {
            await fs.unlink(file.path);
          } catch (unlinkError) {
            logger.error('Error deleting file:', unlinkError);
          }
        }
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating area: ' + error.message
    });
  } finally {
    connection.release();
  }
};

// Delete area
export const deleteArea = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Check if area exists
    const [area] = await connection.query(
      'SELECT * FROM agricultural_areas WHERE id = ?',
      [id]
    );

    if (!area.length) {
      return res.status(404).json({
        success: false,
        message: 'Area not found'
      });
    }

    // Check if area has any beneficiaries
    const [beneficiaries] = await pool.query(`
      SELECT COUNT(*) as count
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      WHERE d.area_id = ?
    `, [id]);

    if (beneficiaries[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete area with existing beneficiaries'
      });
    }

    // Delete KML file if exists
    if (area[0].kml_url) {
      try {
        // Extract the filename from the kml_url
        const kmlFilename = area[0].kml_url.split('/').pop();
        const kmlDir = join(__dirname, '..', '..', 'uploads', 'areas', 'kml');
        const kmlPath = join(kmlDir, kmlFilename);
        
        // Check if file exists before attempting to delete
        await fs.access(kmlPath);
        await fs.unlink(kmlPath);
        logger.info(`Deleted KML file: ${kmlPath}`);
      } catch (err) {
        // File doesn't exist or can't be accessed, just log and continue
        logger.info('No KML file to delete or error accessing KML file:', err.message);
      }
    }

    // Delete decisions first
    await connection.query(
      'DELETE FROM decisions WHERE area_id = ?',
      [id]
    );

    // Delete area
    await connection.query(
      'DELETE FROM agricultural_areas WHERE id = ?',
      [id]
    );

    await connection.commit();

    res.json({
      success: true,
      data: { id }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error deleting area:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting area: ' + error.message
    });
  } finally {
    connection.release();
  }
};

export default {
  getAreas,
  getArea,
  createArea,
  updateArea,
  deleteArea
};