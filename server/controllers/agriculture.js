import { v4 as uuidv4 } from 'uuid';
import { unlink } from 'fs/promises';
import pool from '../config/db.js';
import { logger } from '../index.js';

// Get all resolutive condition removals
export const getResolutiveConditionRemovals = async (req, res) => {
  try {
    const [removals] = await pool.query(`
      SELECT 
        rc.id,
        rc.decision_number as decisionNumber,
        DATE_FORMAT(rc.decision_date, '%Y-%m-%d') as decisionDate,
        rc.removal_number as removalNumber,
        DATE_FORMAT(rc.removal_date, '%Y-%m-%d') as removalDate,
        rc.removal_decision_subject as removalDecisionSubject,
        rc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(rc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        rc.status,
        rc.notes,
        rc.file_path as filePath,
        DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM resolutive_condition_removals rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY rc.created_at DESC
    `);

    res.json({
      success: true,
      data: removals.map(removal => ({
        id: removal.id,
        decisionNumber: removal.decisionNumber,
        decisionDate: removal.decisionDate,
        removalNumber: removal.removalNumber,
        removalDate: removal.removalDate,
        removalDecisionSubject: removal.removalDecisionSubject,
        meetingRecordNumber: removal.meetingRecordNumber,
        meetingRecordDate: removal.meetingRecordDate,
        status: removal.status,
        notes: removal.notes,
        filePath: removal.filePath,
        createdAt: removal.createdAt,
        beneficiary: {
          id: removal.beneficiaryId,
          nationalId: removal.beneficiaryNationalId,
          firstName: removal.beneficiaryFirstName,
          lastName: removal.beneficiaryLastName,
          plotNumber: removal.beneficiaryPlotNumber,
          area: {
            name: removal.areaName,
            type: removal.areaType
          }
        }
      }))
    });
  } catch (error) {
    logger.error('Error getting resolutive condition removals:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting resolutive condition removals'
    });
  }
};

// Get single resolutive condition removal
export const getResolutiveConditionRemoval = async (req, res) => {
  try {
    const [removal] = await pool.query(`
      SELECT 
        rc.id,
        rc.decision_number as decisionNumber,
        DATE_FORMAT(rc.decision_date, '%Y-%m-%d') as decisionDate,
        rc.removal_number as removalNumber,
        DATE_FORMAT(rc.removal_date, '%Y-%m-%d') as removalDate,
        rc.removal_decision_subject as removalDecisionSubject,
        rc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(rc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        rc.status,
        rc.notes,
        rc.file_path as filePath,
        DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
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
      FROM resolutive_condition_removals rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE rc.id = ?
    `, [req.params.id]);

    if (!removal.length) {
      return res.status(404).json({
        success: false,
        message: 'Resolutive condition removal not found'
      });
    }

    const item = removal[0];
    res.json({
      success: true,
      data: {
        id: item.id,
        decisionNumber: item.decisionNumber,
        decisionDate: item.decisionDate,
        removalNumber: item.removalNumber,
        removalDate: item.removalDate,
        removalDecisionSubject: item.removalDecisionSubject,
        meetingRecordNumber: item.meetingRecordNumber,
        meetingRecordDate: item.meetingRecordDate,
        status: item.status,
        notes: item.notes,
        filePath: item.filePath,
        createdAt: item.createdAt,
        beneficiary: {
          id: item.beneficiaryId,
          nationalId: item.beneficiaryNationalId,
          firstName: item.beneficiaryFirstName,
          lastName: item.beneficiaryLastName,
          birthDate: item.beneficiaryBirthDate,
          birthPlace: item.beneficiaryBirthPlace,
          residencePlace: item.beneficiaryResidencePlace,
          fatherName: item.beneficiaryFatherName,
          motherName: item.beneficiaryMotherName,
          motherLastName: item.beneficiaryMotherLastName,
          plotNumber: item.beneficiaryPlotNumber,
          area: {
            id: item.areaId,
            name: item.areaName,
            type: item.areaType,
            size: item.areaSize
          }
        }
      }
    });
  } catch (error) {
    logger.error('Error getting resolutive condition removal:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting resolutive condition removal'
    });
  }
};


// Create resolutive condition removal
export const createResolutiveConditionRemoval = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Log the request body for debugging
    logger.info('Create resolutive condition removal request body:', req.body);
    logger.info('Create resolutive condition removal request file:', req.file);

    const {
      beneficiaryId,
      decisionNumber,
      decisionDate,
      removalNumber,
      removalDate,
      removalDecisionSubject,
      meetingRecordNumber,
      meetingRecordDate,
      notes
    } = req.body;

    // Validate required fields
    if (!beneficiaryId || !decisionNumber || !decisionDate || 
        !removalNumber || !removalDate || !removalDecisionSubject || 
        !meetingRecordNumber || !meetingRecordDate) {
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

    // Check if a record already exists for this beneficiary
    const [existingRecord] = await connection.query(
      'SELECT * FROM resolutive_condition_removals WHERE beneficiary_id = ?',
      [beneficiaryId]
    );

    if (existingRecord.length) {
      return res.status(400).json({
        success: false,
        message: 'يوجد بالفعل سجل إزالة الشرط الفاسخ لهذا المستفيد.'
      });
    }

    const id = uuidv4();
    //const filePath = req.file ? req.file.path : null;
    //const filePath = req.file ? `uploads/agriculture/resolutive/${req.file.filename}` : null;
    const filePath = `uploads/agriculture/resolutive/${req.file.filename}`;



    

    // Create resolutive condition removal
    await connection.query(`
      INSERT INTO resolutive_condition_removals (
        id, beneficiary_id, decision_number, decision_date,
        removal_number, removal_date, removal_decision_subject,
        meeting_record_number, meeting_record_date,
        status, notes, file_path, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'معلق', ?, ?, ?, ?)
    `, [
      id,
      beneficiaryId,
      decisionNumber,
      decisionDate,
      removalNumber,
      removalDate,
      removalDecisionSubject,
      meetingRecordNumber,
      meetingRecordDate,
      notes,
      filePath,
      userId,
      userId
    ]);

    await connection.commit();

    // Get the created removal with beneficiary details
    const [removal] = await connection.query(`
      SELECT 
        rc.id,
        rc.decision_number as decisionNumber,
        DATE_FORMAT(rc.decision_date, '%Y-%m-%d') as decisionDate,
        rc.removal_number as removalNumber,
        DATE_FORMAT(rc.removal_date, '%Y-%m-%d') as removalDate,
        rc.removal_decision_subject as removalDecisionSubject,
        rc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(rc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        rc.status,
        rc.notes,
        rc.file_path as filePath,
        DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM resolutive_condition_removals rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE rc.id = ?
    `, [id]);

    const item = removal[0];
    res.status(201).json({
      success: true,
      data: {
        id: item.id,
        decisionNumber: item.decisionNumber,
        decisionDate: item.decisionDate,
        removalNumber: item.removalNumber,
        removalDate: item.removalDate,
        removalDecisionSubject: item.removalDecisionSubject,
        meetingRecordNumber: item.meetingRecordNumber,
        meetingRecordDate: item.meetingRecordDate,
        status: item.status,
        notes: item.notes,
        filePath: item.filePath,
        createdAt: item.createdAt,
        beneficiary: {
          id: item.beneficiaryId,
          nationalId: item.beneficiaryNationalId,
          firstName: item.beneficiaryFirstName,
          lastName: item.beneficiaryLastName,
          plotNumber: item.beneficiaryPlotNumber,
          area: {
            name: item.areaName,
            type: item.areaType
          }
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating resolutive condition removal:', error);
    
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
      message: 'Error creating resolutive condition removal'
    });
  } finally {
    connection.release();
  }
};

// Update resolutive condition removal
export const updateResolutiveConditionRemoval = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      removalNumber,
      removalDate,
      removalDecisionSubject,
      meetingRecordNumber,
      meetingRecordDate,
      status,
      notes
    } = req.body;

    // Log the request body for debugging
    logger.info('Update resolutive condition removal request body:', req.body);
    logger.info('Update resolutive condition removal request file:', req.file);

    // Validate required fields
    if (!removalNumber || !removalDate || !removalDecisionSubject || 
        !meetingRecordNumber || !meetingRecordDate) {
      return res.status(400).json({
        success: false,
        message: 'جميع الحقول المطلوبة يجب أن تكون موجودة'
      });
    }

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if removal exists
    const [removal] = await connection.query(
      'SELECT * FROM resolutive_condition_removals WHERE id = ?',
      [id]
    );

    if (!removal.length) {
      return res.status(404).json({
        success: false,
        message: 'Resolutive condition removal not found'
      });
    }

    let filePath = removal[0].file_path;
    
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

    // Update removal
    await connection.query(`
      UPDATE resolutive_condition_removals
      SET removal_number = ?, 
          removal_date = ?,
          removal_decision_subject = ?,
          meeting_record_number = ?,
          meeting_record_date = ?,
          status = ?,
          notes = ?,
          file_path = ?,
          updated_by = ?
      WHERE id = ?
    `, [
      removalNumber,
      removalDate,
      removalDecisionSubject,
      meetingRecordNumber,
      meetingRecordDate,
      status,
      notes,
      filePath,
      userId,
      id
    ]);

    await connection.commit();

    // Get the updated removal
    const [updatedRemoval] = await connection.query(`
      SELECT 
        rc.id,
        rc.decision_number as decisionNumber,
        DATE_FORMAT(rc.decision_date, '%Y-%m-%d') as decisionDate,
        rc.removal_number as removalNumber,
        DATE_FORMAT(rc.removal_date, '%Y-%m-%d') as removalDate,
        rc.removal_decision_subject as removalDecisionSubject,
        rc.meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(rc.meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        rc.status,
        rc.notes,
        rc.file_path as filePath,
        DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        a.name as areaName,
        a.type as areaType
      FROM resolutive_condition_removals rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE rc.id = ?
    `, [id]);

    const item = updatedRemoval[0];
    res.json({
      success: true,
      data: {
        id: item.id,
        decisionNumber: item.decisionNumber,
        decisionDate: item.decisionDate,
        removalNumber: item.removalNumber,
        removalDate: item.removalDate,
        removalDecisionSubject: item.removalDecisionSubject,
        meetingRecordNumber: item.meetingRecordNumber,
        meetingRecordDate: item.meetingRecordDate,
        status: item.status,
        notes: item.notes,
        filePath: item.filePath,
        createdAt: item.createdAt,
        beneficiary: {
          id: item.beneficiaryId,
          nationalId: item.beneficiaryNationalId,
          firstName: item.beneficiaryFirstName,
          lastName: item.beneficiaryLastName,
          plotNumber: item.beneficiaryPlotNumber,
          area: {
            name: item.areaName,
            type: item.areaType
          }
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating resolutive condition removal:', error);
    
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
      message: 'Error updating resolutive condition removal'
    });
  } finally {
    connection.release();
  }
};

// Delete resolutive condition removal
export const deleteResolutiveConditionRemoval = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Check if removal exists and get file path
    const [removal] = await connection.query(
      'SELECT file_path FROM resolutive_condition_removals WHERE id = ?',
      [id]
    );

    if (!removal.length) {
      return res.status(404).json({
        success: false,
        message: 'Resolutive condition removal not found'
      });
    }

    // Delete removal
    await connection.query(
      'DELETE FROM resolutive_condition_removals WHERE id = ?',
      [id]
    );

    // Delete file if exists
    if (removal[0].file_path) {
      try {
        await unlink(removal[0].file_path);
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
    logger.error('Error deleting resolutive condition removal:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting resolutive condition removal'
    });
  } finally {
    connection.release();
  }
};

// Search for eligible beneficiaries for resolutive condition removal
export const searchEligibleBeneficiaries = async (req, res) => {
  try {
    const { query } = req.query;
    
    let sql = `
      SELECT 
        b.id,
        b.national_id as nationalId,
        b.first_name as firstName,
        b.last_name as lastName,
        DATE_FORMAT(b.birth_date, '%Y-%m-%d') as birthDate,
        b.plot_number as plotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      JOIN agricultural_areas a ON d.area_id = a.id
      LEFT JOIN resolutive_condition_removals rc ON b.id = rc.beneficiary_id
      WHERE rc.id IS NULL
      AND b.status = 'نشط'
    `;
    
    const params = [];
    
    // Add search condition if query is provided
    if (query) {
      sql += ` AND (b.first_name LIKE ? OR b.last_name LIKE ? OR b.national_id LIKE ? OR d.number LIKE ?)`;
      params.push(`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`);
    }
    
    sql += ` ORDER BY d.date ASC LIMIT 50`;
    
    const [beneficiaries] = await pool.query(sql, params);
    
    res.json({
      success: true,
      data: beneficiaries
    });
  } catch (error) {
    logger.error('Error searching eligible beneficiaries:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching eligible beneficiaries'
    });
  }
};

export default {
  getResolutiveConditionRemovals,
  getResolutiveConditionRemoval,
  createResolutiveConditionRemoval,
  updateResolutiveConditionRemoval,
  deleteResolutiveConditionRemoval,
  searchEligibleBeneficiaries
};