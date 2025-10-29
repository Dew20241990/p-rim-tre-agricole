import { v4 as uuidv4 } from 'uuid';
import { unlink } from 'fs/promises';
import pool from '../config/db.js';
import { logger } from '../index.js';

// Get all decision modifications
export const getModifications = async (req, res) => {
  try {
    const [modifications] = await pool.query(`
      SELECT 
        dm.id,
        dm.decision_number as decisionNumber,
        DATE_FORMAT(dm.decision_date, '%Y-%m-%d') as decisionDate,
        dm.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dm.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dm.modification_reason as modificationReason,
        dm.file_path as filePath,
        dm.status,
        dm.notes,
        DATE_FORMAT(dm.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM decision_modifications dm
      JOIN beneficiaries b ON dm.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY dm.created_at DESC
    `);

    res.json({
      success: true,
      data: modifications.map(mod => ({
        id: mod.id,
        decisionNumber: mod.decisionNumber,
        decisionDate: mod.decisionDate,
        meetingRecordNumber: mod.meetingRecordNumber,
        meetingRecordDate: mod.meetingRecordDate,
        modificationReason: mod.modificationReason,
        filePath: mod.filePath,
        status: mod.status,
        notes: mod.notes,
        createdAt: mod.createdAt,
        beneficiary: {
          id: mod.beneficiaryId,
          nationalId: mod.beneficiaryNationalId,
          firstName: mod.beneficiaryFirstName,
          lastName: mod.beneficiaryLastName,
          plotNumber: mod.beneficiaryPlotNumber,
          area: {
            name: mod.areaName,
            type: mod.areaType
          }
        }
      }))
    });
  } catch (error) {
    logger.error('Error getting decision modifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting decision modifications'
    });
  }
};

// Get single decision modification
export const getModification = async (req, res) => {
  try {
    const [modification] = await pool.query(`
      SELECT 
        dm.id,
        dm.decision_number as decisionNumber,
        DATE_FORMAT(dm.decision_date, '%Y-%m-%d') as decisionDate,
        dm.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dm.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dm.modification_reason as modificationReason,
        dm.file_path as filePath,
        dm.status,
        dm.notes,
        DATE_FORMAT(dm.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        DATE_FORMAT(b.birth_date, '%Y-%m-%d') as beneficiaryBirthDate,
        b.birth_place as beneficiaryBirthPlace,
        b.residence_place as beneficiaryResidencePlace,
        b.father_name as beneficiaryFatherName,
        b.mother_name as beneficiaryMotherName,
        b.mother_last_name as beneficiaryMotherLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.id as areaId,
        a.name as areaName,
        a.type as areaType,
        a.size as areaSize
      FROM decision_modifications dm
      JOIN beneficiaries b ON dm.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dm.id = ?
    `, [req.params.id]);

    if (!modification.length) {
      return res.status(404).json({
        success: false,
        message: 'Decision modification not found'
      });
    }

    const mod = modification[0];
    res.json({
      success: true,
      data: {
        id: mod.id,
        decisionNumber: mod.decisionNumber,
        decisionDate: mod.decisionDate,
        meetingRecordNumber: mod.meetingRecordNumber,
        meetingRecordDate: mod.meetingRecordDate,
        modificationReason: mod.modificationReason,
        filePath: mod.filePath,
        status: mod.status,
        notes: mod.notes,
        createdAt: mod.createdAt,
        beneficiary: {
          id: mod.beneficiaryId,
          nationalId: mod.beneficiaryNationalId,
          firstName: mod.beneficiaryFirstName,
          lastName: mod.beneficiaryLastName,
          birthDate: mod.beneficiaryBirthDate,
          birthPlace: mod.beneficiaryBirthPlace,
          residencePlace: mod.beneficiaryResidencePlace,
          fatherName: mod.beneficiaryFatherName,
          motherName: mod.beneficiaryMotherName,
          motherLastName: mod.beneficiaryMotherLastName,
          plotNumber: mod.beneficiaryPlotNumber,
          area: {
            id: mod.areaId,
            name: mod.areaName,
            type: mod.areaType,
            size: mod.areaSize
          }
        }
      }
    });
  } catch (error) {
    logger.error('Error getting decision modification:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting decision modification'
    });
  }
};

// Create decision modification
export const createModification = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Log the request body for debugging
    logger.info('Create modification request body:', req.body);

    const {
      beneficiaryId,
      decisionNumber,
      decisionDate,
      meetingRecordNumber,
      meetingRecordDate,
      modificationReason,
      notes
    } = req.body;

    // Validate required fields
    if (!beneficiaryId || !decisionNumber || !decisionDate || 
        !meetingRecordNumber || !meetingRecordDate || !modificationReason) {
      return res.status(400).json({
        success: false,
        message: 'جميع الحقول المطلوبة يجب أن تكون موجودة'
      });
    }

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if beneficiary exists
    const [beneficiary] = await connection.query(
      'SELECT * FROM beneficiaries WHERE id = ?',
      [beneficiaryId]
    );

    if (!beneficiary.length) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    const id = uuidv4();
    const filePath = req.file ? req.file.path : null;

    // Create decision modification
    await connection.query(`
      INSERT INTO decision_modifications (
        id, beneficiary_id, decision_number, decision_date,
        meeting_record_number, meeting_record_date, modification_reason,
        file_path, status, notes, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'معلق', ?, ?, ?)
    `, [
      id,
      beneficiaryId,
      decisionNumber,
      decisionDate,
      meetingRecordNumber,
      meetingRecordDate,
      modificationReason,
      filePath,
      notes,
      userId,
      userId
    ]);

    await connection.commit();

    // Get the created modification with beneficiary details
    const [modification] = await connection.query(`
      SELECT 
        dm.id,
        dm.decision_number as decisionNumber,
        DATE_FORMAT(dm.decision_date, '%Y-%m-%d') as decisionDate,
        dm.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dm.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dm.modification_reason as modificationReason,
        dm.file_path as filePath,
        dm.status,
        dm.notes,
        DATE_FORMAT(dm.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM decision_modifications dm
      JOIN beneficiaries b ON dm.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dm.id = ?
    `, [id]);

    const mod = modification[0];
    res.status(201).json({
      success: true,
      data: {
        id: mod.id,
        decisionNumber: mod.decisionNumber,
        decisionDate: mod.decisionDate,
        meetingRecordNumber: mod.meetingRecordNumber,
        meetingRecordDate: mod.meetingRecordDate,
        modificationReason: mod.modificationReason,
        filePath: mod.filePath,
        status: mod.status,
        notes: mod.notes,
        createdAt: mod.createdAt,
        beneficiary: {
          id: mod.beneficiaryId,
          nationalId: mod.beneficiaryNationalId,
          firstName: mod.beneficiaryFirstName,
          lastName: mod.beneficiaryLastName,
          plotNumber: mod.beneficiaryPlotNumber,
          area: {
            name: mod.areaName,
            type: mod.areaType
          }
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating decision modification:', error);
    
    // Delete uploaded file if it exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating decision modification'
    });
  } finally {
    connection.release();
  }
};

// Update decision modification
export const updateModification = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      meetingRecordNumber,
      meetingRecordDate,
      modificationReason,
      status,
      notes
    } = req.body;

    // Validate required fields
    if (!meetingRecordNumber || !meetingRecordDate || !modificationReason) {
      return res.status(400).json({
        success: false,
        message: 'جميع الحقول المطلوبة يجب أن تكون موجودة'
      });
    }

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if modification exists
    const [modification] = await connection.query(
      'SELECT * FROM decision_modifications WHERE id = ?',
      [id]
    );

    if (!modification.length) {
      return res.status(404).json({
        success: false,
        message: 'Decision modification not found'
      });
    }

    let filePath = modification[0].file_path;
    
    // Handle file update
    if (req.file) {
      // Delete old file if exists
      if (filePath) {
        try {
          await unlink(filePath);
        } catch (unlinkError) {
          logger.error('Error deleting old file:', unlinkError);
        }
      }
      filePath = req.file.path;
    }

    // Update modification
    await connection.query(`
      UPDATE decision_modifications
      SET meeting_record_number = ?, 
          meeting_record_date = ?,
          modification_reason = ?,
          file_path = ?,
          status = ?,
          notes = ?,
          updated_by = ?
      WHERE id = ?
    `, [
      meetingRecordNumber,
      meetingRecordDate,
      modificationReason,
      filePath,
      status,
      notes,
      userId,
      id
    ]);

    // If status is 'مقبول', update beneficiary status to 'معدل'
    if (status === 'مقبول') {
      await connection.query(`
        UPDATE beneficiaries
        SET status = 'معدل', updated_by = ?
        WHERE id = ?
      `, [userId, modification[0].beneficiary_id]);
    }

    await connection.commit();

    // Get the updated modification
    const [updatedModification] = await connection.query(`
      SELECT 
        dm.id,
        dm.decision_number as decisionNumber,
        DATE_FORMAT(dm.decision_date, '%Y-%m-%d') as decisionDate,
        dm.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dm.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dm.modification_reason as modificationReason,
        dm.file_path as filePath,
        dm.status,
        dm.notes,
        DATE_FORMAT(dm.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM decision_modifications dm
      JOIN beneficiaries b ON dm.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dm.id = ?
    `, [id]);

    const mod = updatedModification[0];
    res.json({
      success: true,
      data: {
        id: mod.id,
        decisionNumber: mod.decisionNumber,
        decisionDate: mod.decisionDate,
        meetingRecordNumber: mod.meetingRecordNumber,
        meetingRecordDate: mod.meetingRecordDate,
        modificationReason: mod.modificationReason,
        filePath: mod.filePath,
        status: mod.status,
        notes: mod.notes,
        createdAt: mod.createdAt,
        beneficiary: {
          id: mod.beneficiaryId,
          nationalId: mod.beneficiaryNationalId,
          firstName: mod.beneficiaryFirstName,
          lastName: mod.beneficiaryLastName,
          plotNumber: mod.beneficiaryPlotNumber,
          area: {
            name: mod.areaName,
            type: mod.areaType
          }
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating decision modification:', error);
    
    // Delete uploaded file if it exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating decision modification'
    });
  } finally {
    connection.release();
  }
};

// Delete decision modification
export const deleteModification = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Check if modification exists and get file path
    const [modification] = await connection.query(
      'SELECT file_path, beneficiary_id, status FROM decision_modifications WHERE id = ?',
      [id]
    );

    if (!modification.length) {
      return res.status(404).json({
        success: false,
        message: 'Decision modification not found'
      });
    }

    // Delete modification
    await connection.query(
      'DELETE FROM decision_modifications WHERE id = ?',
      [id]
    );

    // Delete file if exists
    if (modification[0].file_path) {
      try {
        await unlink(modification[0].file_path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }

    // If status was 'مقبول', check if there are other accepted modifications
    if (modification[0].status === 'مقبول') {
      const [otherModifications] = await connection.query(
        'SELECT COUNT(*) as count FROM decision_modifications WHERE beneficiary_id = ? AND status = "مقبول" AND id != ?',
        [modification[0].beneficiary_id, id]
      );
      
      // If no other accepted modifications, reset beneficiary status to 'نشط'
      if (otherModifications[0].count === 0) {
        // Check if there are any cancellations
        const [cancellations] = await connection.query(
          'SELECT COUNT(*) as count FROM decision_cancellations WHERE beneficiary_id = ? AND status = "مقبول"',
          [modification[0].beneficiary_id]
        );
        
        // Only reset to 'نشط' if there are no accepted cancellations
        if (cancellations[0].count === 0) {
          await connection.query(
            'UPDATE beneficiaries SET status = "نشط", updated_by = ? WHERE id = ?',
            [req.user?.id || '1', modification[0].beneficiary_id]
          );
        }
      }
    }

    await connection.commit();

    res.json({
      success: true,
      data: { id }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error deleting decision modification:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting decision modification'
    });
  } finally {
    connection.release();
  }
};

// Get all decision cancellations
export const getCancellations = async (req, res) => {
  try {
    const [cancellations] = await pool.query(`
      SELECT 
        dc.id,
        dc.decision_number as decisionNumber,
        DATE_FORMAT(dc.decision_date, '%Y-%m-%d') as decisionDate,
        dc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dc.cancellation_reason as cancellationReason,
        dc.file_path as filePath,
        dc.status,
        dc.notes,
        DATE_FORMAT(dc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM decision_cancellations dc
      JOIN beneficiaries b ON dc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY dc.created_at DESC
    `);

    res.json({
      success: true,
      data: cancellations.map(cancel => ({
        id: cancel.id,
        decisionNumber: cancel.decisionNumber,
        decisionDate: cancel.decisionDate,
        meetingRecordNumber: cancel.meetingRecordNumber,
        meetingRecordDate: cancel.meetingRecordDate,
        cancellationReason: cancel.cancellationReason,
        filePath: cancel.filePath,
        status: cancel.status,
        notes: cancel.notes,
        createdAt: cancel.createdAt,
        beneficiary: {
          id: cancel.beneficiaryId,
          nationalId: cancel.beneficiaryNationalId,
          firstName: cancel.beneficiaryFirstName,
          lastName: cancel.beneficiaryLastName,
          plotNumber: cancel.beneficiaryPlotNumber,
          area: {
            name: cancel.areaName,
            type: cancel.areaType
          }
        }
      }))
    });
  } catch (error) {
    logger.error('Error getting decision cancellations:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting decision cancellations'
    });
  }
};

// Get single decision cancellation
export const getCancellation = async (req, res) => {
  try {
    const [cancellation] = await pool.query(`
      SELECT 
        dc.id,
        dc.decision_number as decisionNumber,
        DATE_FORMAT(dc.decision_date, '%Y-%m-%d') as decisionDate,
        dc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dc.cancellation_reason as cancellationReason,
        dc.file_path as filePath,
        dc.status,
        dc.notes,
        DATE_FORMAT(dc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        DATE_FORMAT(b.birth_date, '%Y-%m-%d') as beneficiaryBirthDate,
        b.birth_place as beneficiaryBirthPlace,
        b.residence_place as beneficiaryResidencePlace,
        b.father_name as beneficiaryFatherName,
        b.mother_name as beneficiaryMotherName,
        b.mother_last_name as beneficiaryMotherLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.id as areaId,
        a.name as areaName,
        a.type as areaType,
        a.size as areaSize
      FROM decision_cancellations dc
      JOIN beneficiaries b ON dc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dc.id = ?
    `, [req.params.id]);

    if (!cancellation.length) {
      return res.status(404).json({
        success: false,
        message: 'Decision cancellation not found'
      });
    }

    const cancel = cancellation[0];
    res.json({
      success: true,
      data: {
        id: cancel.id,
        decisionNumber: cancel.decisionNumber,
        decisionDate: cancel.decisionDate,
        meetingRecordNumber: cancel.meetingRecordNumber,
        meetingRecordDate: cancel.meetingRecordDate,
        cancellationReason: cancel.cancellationReason,
        filePath: cancel.filePath,
        status: cancel.status,
        notes: cancel.notes,
        createdAt: cancel.createdAt,
        beneficiary: {
          id: cancel.beneficiaryId,
          nationalId: cancel.beneficiaryNationalId,
          firstName: cancel.beneficiaryFirstName,
          lastName: cancel.beneficiaryLastName,
          birthDate: cancel.beneficiaryBirthDate,
          birthPlace: cancel.beneficiaryBirthPlace,
          residencePlace: cancel.beneficiaryResidencePlace,
          fatherName: cancel.beneficiaryFatherName,
          motherName: cancel.beneficiaryMotherName,
          motherLastName: cancel.beneficiaryMotherLastName,
          plotNumber: cancel.beneficiaryPlotNumber,
          area: {
            id: cancel.areaId,
            name: cancel.areaName,
            type: cancel.areaType,
            size: cancel.areaSize
          }
        }
      }
    });
  } catch (error) {
    logger.error('Error getting decision cancellation:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting decision cancellation'
    });
  }
};

// Create decision cancellation
export const createCancellation = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Log the request body for debugging
    logger.info('Create cancellation request body:', req.body);

    const {
      beneficiaryId,
      decisionNumber,
      decisionDate,
      meetingRecordNumber,
      meetingRecordDate,
      cancellationReason,
      notes
    } = req.body;

    // Validate required fields
    if (!beneficiaryId || !decisionNumber || !decisionDate || 
        !meetingRecordNumber || !meetingRecordDate || !cancellationReason) {
      return res.status(400).json({
        success: false,
        message: 'جميع الحقول المطلوبة يجب أن تكون موجودة'
      });
    }

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if beneficiary exists
    const [beneficiary] = await connection.query(
      'SELECT * FROM beneficiaries WHERE id = ?',
      [beneficiaryId]
    );

    if (!beneficiary.length) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    const id = uuidv4();
    const filePath = req.file ? req.file.path : null;

    // Create decision cancellation
    await connection.query(`
      INSERT INTO decision_cancellations (
        id, beneficiary_id, decision_number, decision_date,
        meeting_record_number, meeting_record_date, cancellation_reason,
        file_path, status, notes, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'معلق', ?, ?, ?)
    `, [
      id,
      beneficiaryId,
      decisionNumber,
      decisionDate,
      meetingRecordNumber,
      meetingRecordDate,
      cancellationReason,
      filePath,
      notes,
      userId,
      userId
    ]);

    // Update beneficiary status to 'معلق'
    await connection.query(`
      UPDATE beneficiaries
      SET status = 'معلق', updated_by = ?
      WHERE id = ?
    `, [userId, beneficiaryId]);

    await connection.commit();

    // Get the created cancellation with beneficiary details
    const [cancellation] = await connection.query(`
      SELECT 
        dc.id,
        dc.decision_number as decisionNumber,
        DATE_FORMAT(dc.decision_date, '%Y-%m-%d') as decisionDate,
        dc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dc.cancellation_reason as cancellationReason,
        dc.file_path as filePath,
        dc.status,
        dc.notes,
        DATE_FORMAT(dc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM decision_cancellations dc
      JOIN beneficiaries b ON dc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dc.id = ?
    `, [id]);

    const cancel = cancellation[0];
    res.status(201).json({
      success: true,
      data: {
        id: cancel.id,
        decisionNumber: cancel.decisionNumber,
        decisionDate: cancel.decisionDate,
        meetingRecordNumber: cancel.meetingRecordNumber,
        meetingRecordDate: cancel.meetingRecordDate,
        cancellationReason: cancel.cancellationReason,
        filePath: cancel.filePath,
        status: cancel.status,
        notes: cancel.notes,
        createdAt: cancel.createdAt,
        beneficiary: {
          id: cancel.beneficiaryId,
          nationalId: cancel.beneficiaryNationalId,
          firstName: cancel.beneficiaryFirstName,
          lastName: cancel.beneficiaryLastName,
          plotNumber: cancel.beneficiaryPlotNumber,
          area: {
            name: cancel.areaName,
            type: cancel.areaType
          }
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating decision cancellation:', error);
    
    // Delete uploaded file if it exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating decision cancellation'
    });
  } finally {
    connection.release();
  }
};

// Update decision cancellation
export const updateCancellation = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      meetingRecordNumber,
      meetingRecordDate,
      cancellationReason,
      status,
      notes
    } = req.body;

    // Validate required fields
    if (!meetingRecordNumber || !meetingRecordDate || !cancellationReason) {
      return res.status(400).json({
        success: false,
        message: 'جميع الحقول المطلوبة يجب أن تكون موجودة'
      });
    }

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if cancellation exists
    const [cancellation] = await connection.query(
      'SELECT * FROM decision_cancellations WHERE id = ?',
      [id]
    );

    if (!cancellation.length) {
      return res.status(404).json({
        success: false,
        message: 'Decision cancellation not found'
      });
    }

    let filePath = cancellation[0].file_path;
    
    // Handle file update
    if (req.file) {
      // Delete old file if exists
      if (filePath) {
        try {
          await unlink(filePath);
        } catch (unlinkError) {
          logger.error('Error deleting old file:', unlinkError);
        }
      }
      filePath = req.file.path;
    }

    // Update cancellation
    await connection.query(`
      UPDATE decision_cancellations
      SET meeting_record_number = ?, 
          meeting_record_date = ?,
          cancellation_reason = ?,
          file_path = ?,
          status = ?,
          notes = ?,
          updated_by = ?
      WHERE id = ?
    `, [
      meetingRecordNumber,
      meetingRecordDate,
      cancellationReason,
      filePath,
      status,
      notes,
      userId,
      id
    ]);

    // If status is 'مقبول', update beneficiary status to 'ملغى'
    // If status is 'مرفوض', update beneficiary status to 'نشط'
    if (status === 'مقبول' || status === 'مرفوض') {
      const beneficiaryStatus = status === 'مقبول' ? 'ملغى' : 'نشط';
      await connection.query(`
        UPDATE beneficiaries
        SET status = ?, updated_by = ?
        WHERE id = ?
      `, [beneficiaryStatus, userId, cancellation[0].beneficiary_id]);
    }

    await connection.commit();

    // Get the updated cancellation
    const [updatedCancellation] = await connection.query(`
      SELECT 
        dc.id,
        dc.decision_number as decisionNumber,
        DATE_FORMAT(dc.decision_date, '%Y-%m-%d') as decisionDate,
        dc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(dc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        dc.cancellation_reason as cancellationReason,
        dc.file_path as filePath,
        dc.status,
        dc.notes,
        DATE_FORMAT(dc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM decision_cancellations dc
      JOIN beneficiaries b ON dc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dc.id = ?
    `, [id]);

    const cancel = updatedCancellation[0];
    res.json({
      success: true,
      data: {
        id: cancel.id,
        decisionNumber: cancel.decisionNumber,
        decisionDate: cancel.decisionDate,
        meetingRecordNumber: cancel.meetingRecordNumber,
        meetingRecordDate: cancel.meetingRecordDate,
        cancellationReason: cancel.cancellationReason,
        filePath: cancel.filePath,
        status: cancel.status,
        notes: cancel.notes,
        createdAt: cancel.createdAt,
        beneficiary: {
          id: cancel.beneficiaryId,
          nationalId: cancel.beneficiaryNationalId,
          firstName: cancel.beneficiaryFirstName,
          lastName: cancel.beneficiaryLastName,
          plotNumber: cancel.beneficiaryPlotNumber,
          area: {
            name: cancel.areaName,
            type: cancel.areaType
          }
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating decision cancellation:', error);
    
    // Delete uploaded file if it exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating decision cancellation'
    });
  } finally {
    connection.release();
  }
};

// Delete decision cancellation
export const deleteCancellation = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Check if cancellation exists and get file path
    const [cancellation] = await connection.query(
      'SELECT * FROM decision_cancellations WHERE id = ?',
      [id]
    );

    if (!cancellation.length) {
      return res.status(404).json({
        success: false,
        message: 'Decision cancellation not found'
      });
    }

    // Delete cancellation
    await connection.query(
      'DELETE FROM decision_cancellations WHERE id = ?',
      [id]
    );

    // Reset beneficiary status to 'نشط'
    await connection.query(`
      UPDATE beneficiaries
      SET status = 'نشط', updated_by = ?
      WHERE id = ?
    `, [req.user?.id || '1', cancellation[0].beneficiary_id]);

    // Delete file if exists
    if (cancellation[0].file_path) {
      try {
        await unlink(cancellation[0].file_path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }

    await connection.commit();

    res.json({
      success: true,
      data: { id }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error deleting decision cancellation:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting decision cancellation'
    });
  } finally {
    connection.release();
  }
};

// Search for decisions
export const searchDecisions = async (req, res) => {
  try {
    const { query, areaId, type, status, fromDate, toDate } = req.query;
    
    let sql = `
      SELECT 
        d.id,
        d.number,
        DATE_FORMAT(d.date, '%Y-%m-%d') as date,
        d.type,
        d.subject,
        d.status,
        d.file_path as filePath,
        d.notes,
        DATE_FORMAT(d.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        a.id as areaId,
        a.name as areaName,
        a.type as areaType,
        (SELECT COUNT(*) FROM beneficiaries WHERE decision_id = d.id) as beneficiariesCount
      FROM decisions d
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE 1=1
    `;
    
    const params = [];
    
    // Add search conditions
    if (query) {
      sql += ` AND (d.number LIKE ? OR d.subject LIKE ?)`;
      params.push(`%${query}%`, `%${query}%`);
    }
    
    if (areaId) {
      sql += ` AND d.area_id = ?`;
      params.push(areaId);
    }
    
    if (type) {
      sql += ` AND d.type = ?`;
      params.push(type);
    }
    
    if (status) {
      sql += ` AND d.status = ?`;
      params.push(status);
    }
    
    if (fromDate) {
      sql += ` AND d.date >= ?`;
      params.push(fromDate);
    }
    
    if (toDate) {
      sql += ` AND d.date <= ?`;
      params.push(toDate);
    }
    
    sql += ` ORDER BY d.created_at DESC`;
    
    const [decisions] = await pool.query(sql, params);
    
    res.json({
      success: true,
      data: decisions
    });
  } catch (error) {
    logger.error('Error searching decisions:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching decisions'
    });
  }
};

// Get decision by number and date
export const getDecisionByNumberAndDate = async (req, res) => {
  try {
    const { number, date } = req.query;
    
    if (!number || !date) {
      return res.status(400).json({
        success: false,
        message: 'Decision number and date are required'
      });
    }
    
    const [decisions] = await pool.query(`
      SELECT 
        d.id,
        d.number,
        DATE_FORMAT(d.date, '%Y-%m-%d') as date,
        d.type,
        d.subject,
        d.status,
        d.file_path as filePath,
        d.notes,
        DATE_FORMAT(d.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        a.id as areaId,
        a.name as areaName,
        a.type as areaType,
        a.size as areaSize
      FROM decisions d
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE d.number = ? AND d.date = ?
    `, [number, date]);
    
    if (!decisions.length) {
      return res.status(404).json({
        success: false,
        message: 'Decision not found'
      });
    }
    
    // Get beneficiaries for this decision
    const [beneficiaries] = await pool.query(`
      SELECT 
        b.id,
        b.national_id as nationalId,
        b.first_name as firstName,
        b.last_name as lastName,
        DATE_FORMAT(b.birth_date, '%Y-%m-%d') as birthDate,
        b.birth_place as birthPlace,
        b.residence_place as residencePlace,
        b.father_name as fatherName,
        b.mother_name as motherName,
        b.mother_last_name as motherLastName,
        b.marital_status as maritalStatus,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status
      FROM beneficiaries b
      WHERE b.decision_id = ?
    `, [decisions[0].id]);
    
    const decision = decisions[0];
    res.json({
      success: true,
      data: {
        id: decision.id,
        number: decision.number,
        date: decision.date,
        type: decision.type,
        subject: decision.subject,
        status: decision.status,
        filePath: decision.filePath,
        notes: decision.notes,
        createdAt: decision.createdAt,
        area: {
          id: decision.areaId,
          name: decision.areaName,
          type: decision.areaType,
          size: decision.areaSize
        },
        beneficiaries
      }
    });
  } catch (error) {
    logger.error('Error getting decision by number and date:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting decision'
    });
  }
};

export default {
  getModifications,
  getModification,
  createModification,
  updateModification,
  deleteModification,
  getCancellations,
  getCancellation,
  createCancellation,
  updateCancellation,
  deleteCancellation,
  searchDecisions,
  getDecisionByNumberAndDate
};