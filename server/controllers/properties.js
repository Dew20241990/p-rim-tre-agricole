import { v4 as uuidv4 } from 'uuid';
import { unlink } from 'fs/promises';
import pool from '../config/db.js';
import { logger } from '../index.js';

// Land Registry Controllers
export const getLandRegistryRecords = async (req, res) => {
  try {
    const [records] = await pool.query(`
      SELECT 
        lr.id,
        lr.contract_number as contractNumber,
        DATE_FORMAT(lr.contract_date, '%Y-%m-%d') as contractDate,
        DATE_FORMAT(lr.registration_date, '%Y-%m-%d') as registrationDate,
        lr.volume_number as volumeNumber,
        lr.notes,
        lr.file_path as filePath,
        DATE_FORMAT(lr.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM state_property_land_registry lr
      JOIN beneficiaries b ON lr.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY lr.created_at DESC
    `);

    res.json({
      success: true,
      data: records.map(record => ({
        id: record.id,
        contractNumber: record.contractNumber,
        contractDate: record.contractDate,
        registrationDate: record.registrationDate,
        volumeNumber: record.volumeNumber,
        notes: record.notes,
        filePath: record.filePath,
        createdAt: record.createdAt,
        beneficiary: {
          id: record.beneficiaryId,
          nationalId: record.beneficiaryNationalId,
          firstName: record.beneficiaryFirstName,
          lastName: record.beneficiaryLastName,
          plotNumber: record.beneficiaryPlotNumber,
          decisionNumber: record.decisionNumber,
          decisionDate: record.decisionDate,
          decisionType: record.decisionType,
          areaName: record.areaName,
          areaType: record.areaType
        }
      }))
    });
  } catch (error) {
    logger.error('Error getting land registry records:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting land registry records'
    });
  }
};

export const getLandRegistryRecord = async (req, res) => {
  try {
    const [record] = await pool.query(`
      SELECT 
        lr.id,
        lr.contract_number as contractNumber,
        DATE_FORMAT(lr.contract_date, '%Y-%m-%d') as contractDate,
        DATE_FORMAT(lr.registration_date, '%Y-%m-%d') as registrationDate,
        lr.volume_number as volumeNumber,
        lr.notes,
        lr.file_path as filePath,
        DATE_FORMAT(lr.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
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
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.id as areaId,
        a.name as areaName,
        a.type as areaType,
        a.size as areaSize
      FROM state_property_land_registry lr
      JOIN beneficiaries b ON lr.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE lr.id = ?
    `, [req.params.id]);

    if (!record.length) {
      return res.status(404).json({
        success: false,
        message: 'Land registry record not found'
      });
    }

    const item = record[0];
    res.json({
      success: true,
      data: {
        id: item.id,
        contractNumber: item.contractNumber,
        contractDate: item.contractDate,
        registrationDate: item.registrationDate,
        volumeNumber: item.volumeNumber,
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
          decisionNumber: item.decisionNumber,
          decisionDate: item.decisionDate,
          decisionType: item.decisionType,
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
    logger.error('Error getting land registry record:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting land registry record'
    });
  }
};

export const createLandRegistryRecord = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const {
      beneficiaryId,
      contractNumber,
      contractDate,
      registrationDate,
      volumeNumber,
      notes
    } = req.body;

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

    // Check if beneficiary status is 'ملغى' (canceled)
    if (beneficiary[0].status === 'ملغى') {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن إضافة سجل دفتر عقاري لمستفيد ملغى'
      });
    }

    // Check if a record already exists for this beneficiary
    const [existingRecord] = await connection.query(
      'SELECT * FROM state_property_land_registry WHERE beneficiary_id = ?',
      [beneficiaryId]
    );

    if (existingRecord.length) {
      return res.status(400).json({
        success: false,
        message: 'Land registry record already exists for this beneficiary'
      });
    }

    const id = uuidv4();
    const filePath = req.file ? req.file.path : null;

    // Create land registry record
    await connection.query(`
      INSERT INTO state_property_land_registry (
        id, beneficiary_id, contract_number, contract_date,
        registration_date, volume_number, notes, file_path, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      beneficiaryId,
      contractNumber,
      contractDate,
      registrationDate,
      volumeNumber,
      notes,
      filePath,
      userId,
      userId
    ]);

    await connection.commit();

    // Get the created record with beneficiary details
    const [record] = await connection.query(`
      SELECT 
        lr.id,
        lr.contract_number as contractNumber,
        DATE_FORMAT(lr.contract_date, '%Y-%m-%d') as contractDate,
        DATE_FORMAT(lr.registration_date, '%Y-%m-%d') as registrationDate,
        lr.volume_number as volumeNumber,
        lr.notes,
        lr.file_path as filePath,
        DATE_FORMAT(lr.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM state_property_land_registry lr
      JOIN beneficiaries b ON lr.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE lr.id = ?
    `, [id]);

    const item = record[0];
    res.status(201).json({
      success: true,
      data: {
        id: item.id,
        contractNumber: item.contractNumber,
        contractDate: item.contractDate,
        registrationDate: item.registrationDate,
        volumeNumber: item.volumeNumber,
        notes: item.notes,
        filePath: item.filePath,
        createdAt: item.createdAt,
        beneficiary: {
          id: item.beneficiaryId,
          nationalId: item.beneficiaryNationalId,
          firstName: item.beneficiaryFirstName,
          lastName: item.beneficiaryLastName,
          plotNumber: item.beneficiaryPlotNumber,
          decisionNumber: item.decisionNumber,
          decisionDate: item.decisionDate,
          decisionType: item.decisionType,
          areaName: item.areaName,
          areaType: item.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating land registry record:', error);

    // Delete uploaded file if exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error creating land registry record'
    });
  } finally {
    connection.release();
  }
};

export const updateLandRegistryRecord = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      contractNumber,
      contractDate,
      registrationDate,
      volumeNumber,
      notes
    } = req.body;

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if land registry record exists
    const [record] = await connection.query(
      'SELECT * FROM state_property_land_registry WHERE id = ?',
      [id]
    );

    if (!record.length) {
      return res.status(404).json({
        success: false,
        message: 'Land registry record not found'
      });
    }

    // Check if beneficiary status is 'ملغى' (canceled)
    const [beneficiary] = await connection.query(
      'SELECT status FROM beneficiaries WHERE id = ?',
      [record[0].beneficiary_id]
    );

    if (beneficiary.length && beneficiary[0].status === 'ملغى') {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن تحديث سجل دفتر عقاري لمستفيد ملغى'
      });
    }

    let filePath = record[0].file_path;
    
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

    // Update land registry record
    await connection.query(`
      UPDATE state_property_land_registry
      SET contract_number = ?, 
          contract_date = ?,
          registration_date = ?, 
          volume_number = ?, 
          notes = ?, 
          file_path = ?,
          updated_by = ?
      WHERE id = ?
    `, [
      contractNumber,
      contractDate,
      registrationDate,
      volumeNumber,
      notes,
      filePath,
      userId,
      id
    ]);

    await connection.commit();

    // Get the updated record
    const [updatedRecord] = await connection.query(`
      SELECT 
        lr.id,
        lr.contract_number as contractNumber,
        DATE_FORMAT(lr.contract_date, '%Y-%m-%d') as contractDate,
        DATE_FORMAT(lr.registration_date, '%Y-%m-%d') as registrationDate,
        lr.volume_number as volumeNumber,
        lr.notes,
        lr.file_path as filePath,
        DATE_FORMAT(lr.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM state_property_land_registry lr
      JOIN beneficiaries b ON lr.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE lr.id = ?
    `, [id]);

    const item = updatedRecord[0];
    res.json({
      success: true,
      data: {
        id: item.id,
        contractNumber: item.contractNumber,
        contractDate: item.contractDate,
        registrationDate: item.registrationDate,
        volumeNumber: item.volumeNumber,
        notes: item.notes,
        filePath: item.filePath,
        createdAt: item.createdAt,
        beneficiary: {
          id: item.beneficiaryId,
          nationalId: item.beneficiaryNationalId,
          firstName: item.beneficiaryFirstName,
          lastName: item.beneficiaryLastName,
          plotNumber: item.beneficiaryPlotNumber,
          decisionNumber: item.decisionNumber,
          decisionDate: item.decisionDate,
          decisionType: item.decisionType,
          areaName: item.areaName,
          areaType: item.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating land registry record:', error);

    // Delete uploaded file if exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error updating land registry record'
    });
  } finally {
    connection.release();
  }
};

export const deleteLandRegistryRecord = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Get current record to check file path
    const [record] = await connection.query(
      'SELECT file_path FROM state_property_land_registry WHERE id = ?',
      [id]
    );

    if (!record.length) {
      return res.status(404).json({
        success: false,
        message: 'Land registry record not found'
      });
    }

    // Delete land registry record
    await connection.query(
      'DELETE FROM state_property_land_registry WHERE id = ?',
      [id]
    );

    // Delete file if exists
    if (record[0].file_path) {
      try {
        await unlink(record[0].file_path);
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
    logger.error('Error deleting land registry record:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting land registry record'
    });
  } finally {
    connection.release();
  }
};

export const searchLandRegistry = async (req, res) => {
  try {
    const { decisionNumber, decisionDate } = req.query;

    if (!decisionNumber || !decisionDate) {
      return res.status(400).json({
        success: false,
        message: 'Decision number and date are required'
      });
    }

    // First, check if the beneficiary exists and is not canceled
    const [beneficiaries] = await pool.query(`
      SELECT 
        b.id,
        b.national_id as nationalId,
        b.first_name as firstName,
        b.last_name as lastName,
        b.status,
        b.plot_number as plotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE d.number = ? AND d.date = ?
    `, [decisionNumber, decisionDate]);

    if (!beneficiaries.length) {
      return res.status(404).json({
        success: false,
        message: 'No beneficiary found with the given decision'
      });
    }

    // Check if the beneficiary is canceled
    if (beneficiaries[0].status === 'ملغى') {
      return res.status(400).json({
        success: false,
        message: 'المستفيد ملغى ولا يمكن إجراء عمليات عليه'
      });
    }

    // Check if a land registry record already exists for this beneficiary
    const [existingRecord] = await pool.query(`
      SELECT 
        lr.id,
        lr.contract_number as contractNumber,
        DATE_FORMAT(lr.contract_date, '%Y-%m-%d') as contractDate,
        DATE_FORMAT(lr.registration_date, '%Y-%m-%d') as registrationDate,
        lr.volume_number as volumeNumber,
        lr.notes
      FROM state_property_land_registry lr
      WHERE lr.beneficiary_id = ?
    `, [beneficiaries[0].id]);

    if (existingRecord.length) {
      return res.json({
        success: true,
        data: {
          beneficiary: beneficiaries[0],
          landRegistry: existingRecord[0],
          message: 'Land registry record already exists for this beneficiary'
        }
      });
    }

    res.json({
      success: true,
      data: {
        beneficiary: beneficiaries[0],
        message: 'Beneficiary found, no land registry record exists yet'
      }
    });
  } catch (error) {
    logger.error('Error searching land registry:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching land registry'
    });
  }
};

// Resolutive Contract Controllers
export const getResolutiveContracts = async (req, res) => {
  try {
    const [contracts] = await pool.query(`
      SELECT 
        rc.id,
        rc.contract_number as contractNumber,
        DATE_FORMAT(rc.contract_date, '%Y-%m-%d') as contractDate,
        rc.status,
        DATE_FORMAT(rc.registration_date, '%Y-%m-%d') as registrationDate,
        rc.volume,
        rc.notes,
        rc.file_path as filePath,
        DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM state_property_resolutive_contracts rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY rc.created_at DESC
    `);

    res.json({
      success: true,
      data: contracts.map(contract => ({
        id: contract.id,
        contractNumber: contract.contractNumber,
        contractDate: contract.contractDate,
        status: contract.status,
        registrationDate: contract.registrationDate,
        volume: contract.volume,
        notes: contract.notes,
        filePath: contract.filePath,
        createdAt: contract.createdAt,
        beneficiary: {
          id: contract.beneficiaryId,
          nationalId: contract.beneficiaryNationalId,
          firstName: contract.beneficiaryFirstName,
          lastName: contract.beneficiaryLastName,
          plotNumber: contract.beneficiaryPlotNumber,
          decisionNumber: contract.decisionNumber,
          decisionDate: contract.decisionDate,
          decisionType: contract.decisionType,
          areaName: contract.areaName,
          areaType: contract.areaType
        }
      }))
    });
  } catch (error) {
    logger.error('Error getting resolutive contracts:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting resolutive contracts'
    });
  }
};

export const getResolutiveContract = async (req, res) => {
  try {
    const [contract] = await pool.query(`
      SELECT 
        rc.id,
        rc.contract_number as contractNumber,
        DATE_FORMAT(rc.contract_date, '%Y-%m-%d') as contractDate,
        rc.status,
        DATE_FORMAT(rc.registration_date, '%Y-%m-%d') as registrationDate,
        rc.volume,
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
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.id as areaId,
        a.name as areaName,
        a.type as areaType,
        a.size as areaSize
      FROM state_property_resolutive_contracts rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE rc.id = ?
    `, [req.params.id]);

    if (!contract.length) {
      return res.status(404).json({
        success: false,
        message: 'Resolutive contract not found'
      });
    }

    const item = contract[0];
    res.json({
      success: true,
      data: {
        id: item.id,
        contractNumber: item.contractNumber,
        contractDate: item.contractDate,
        status: item.status,
        registrationDate: item.registrationDate,
        volume: item.volume,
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
          decisionNumber: item.decisionNumber,
          decisionDate: item.decisionDate,
          decisionType: item.decisionType,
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
    logger.error('Error getting resolutive contract:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting resolutive contract'
    });
  }
};

export const createResolutiveContract = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const {
      beneficiaryId,
      contractNumber,
      contractDate,
      status,
      registrationDate,
      volume,
      notes
    } = req.body;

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

    // Check if beneficiary status is 'ملغى' (canceled)
    if (beneficiary[0].status === 'ملغى') {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن إضافة عقد إزالة الشرط الفاسخ لمستفيد ملغى'
      });
    }

    // Check if a record already exists for this beneficiary
    const [existingRecord] = await connection.query(
      'SELECT * FROM state_property_resolutive_contracts WHERE beneficiary_id = ?',
      [beneficiaryId]
    );

    if (existingRecord.length) {
      return res.status(400).json({
        success: false,
        message: 'Resolutive contract already exists for this beneficiary'
      });
    }

    // Validate that if status is 'مشهر', registrationDate and volume are provided
    if (status === 'مشهر' && (!registrationDate || !volume)) {
      return res.status(400).json({
        success: false,
        message: 'Registration date and volume are required for registered contracts'
      });
    }

    const id = uuidv4();
    const filePath = req.file ? req.file.path : null;

    // Create resolutive contract
    await connection.query(`
      INSERT INTO state_property_resolutive_contracts (
        id, beneficiary_id, contract_number, contract_date,
        status, registration_date, volume, notes, file_path, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      beneficiaryId,
      contractNumber,
      contractDate,
      status,
      status === 'مشهر' ? registrationDate : null,
      status === 'مشهر' ? volume : null,
      notes,
      filePath,
      userId,
      userId
    ]);

    await connection.commit();

    // Get the created contract with beneficiary details
    const [contract] = await connection.query(`
      SELECT 
        rc.id,
        rc.contract_number as contractNumber,
        DATE_FORMAT(rc.contract_date, '%Y-%m-%d') as contractDate,
        rc.status,
        DATE_FORMAT(rc.registration_date, '%Y-%m-%d') as registrationDate,
        rc.volume,
        rc.notes,
        rc.file_path as filePath,
        DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM state_property_resolutive_contracts rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE rc.id = ?
    `, [id]);

    const item = contract[0];
    res.status(201).json({
      success: true,
      data: {
        id: item.id,
        contractNumber: item.contractNumber,
        contractDate: item.contractDate,
        status: item.status,
        registrationDate: item.registrationDate,
        volume: item.volume,
        notes: item.notes,
        filePath: item.filePath,
        createdAt: item.createdAt,
        beneficiary: {
          id: item.beneficiaryId,
          nationalId: item.beneficiaryNationalId,
          firstName: item.beneficiaryFirstName,
          lastName: item.beneficiaryLastName,
          plotNumber: item.beneficiaryPlotNumber,
          decisionNumber: item.decisionNumber,
          decisionDate: item.decisionDate,
          decisionType: item.decisionType,
          areaName: item.areaName,
          areaType: item.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating resolutive contract:', error);

    // Delete uploaded file if exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error creating resolutive contract'
    });
  } finally {
    connection.release();
  }
};

export const updateResolutiveContract = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      contractNumber,
      contractDate,
      status,
      registrationDate,
      volume,
      notes
    } = req.body;

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if resolutive contract exists
    const [contract] = await connection.query(
      'SELECT * FROM state_property_resolutive_contracts WHERE id = ?',
      [id]
    );

    if (!contract.length) {
      return res.status(404).json({
        success: false,
        message: 'Resolutive contract not found'
      });
    }

    // Check if beneficiary status is 'ملغى' (canceled)
    const [beneficiary] = await connection.query(
      'SELECT status FROM beneficiaries WHERE id = ?',
      [contract[0].beneficiary_id]
    );

    if (beneficiary.length && beneficiary[0].status === 'ملغى') {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن تحديث عقد إزالة الشرط الفاسخ لمستفيد ملغى'
      });
    }

    // Validate that if status is 'مشهر', registrationDate and volume are provided
    if (status === 'مشهر' && (!registrationDate || !volume)) {
      return res.status(400).json({
        success: false,
        message: 'Registration date and volume are required for registered contracts'
      });
    }

    let filePath = contract[0].file_path;
    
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

    // Update resolutive contract
    await connection.query(`
      UPDATE state_property_resolutive_contracts
      SET contract_number = ?, 
          contract_date = ?,
          status = ?,
          registration_date = ?,
          volume = ?,
          notes = ?,
          file_path = ?,
          updated_by = ?
      WHERE id = ?
    `, [
      contractNumber,
      contractDate,
      status,
      status === 'مشهر' ? registrationDate : null,
      status === 'مشهر' ? volume : null,
      notes,
      filePath,
      userId,
      id
    ]);

    await connection.commit();

    // Get the updated contract
    const [updatedContract] = await connection.query(`
      SELECT 
        rc.id,
        rc.contract_number as contractNumber,
        DATE_FORMAT(rc.contract_date, '%Y-%m-%d') as contractDate,
        rc.status,
        DATE_FORMAT(rc.registration_date, '%Y-%m-%d') as registrationDate,
        rc.volume,
        rc.notes,
        rc.file_path as filePath,
        DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        b.id as beneficiaryId,
        b.national_id as beneficiaryNationalId,
        b.first_name as beneficiaryFirstName,
        b.last_name as beneficiaryLastName,
        b.plot_number as beneficiaryPlotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM state_property_resolutive_contracts rc
      JOIN beneficiaries b ON rc.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE rc.id = ?
    `, [id]);

    const item = updatedContract[0];
    res.json({
      success: true,
      data: {
        id: item.id,
        contractNumber: item.contractNumber,
        contractDate: item.contractDate,
        status: item.status,
        registrationDate: item.registrationDate,
        volume: item.volume,
        notes: item.notes,
        filePath: item.filePath,
        createdAt: item.createdAt,
        beneficiary: {
          id: item.beneficiaryId,
          nationalId: item.beneficiaryNationalId,
          firstName: item.beneficiaryFirstName,
          lastName: item.beneficiaryLastName,
          plotNumber: item.beneficiaryPlotNumber,
          decisionNumber: item.decisionNumber,
          decisionDate: item.decisionDate,
          decisionType: item.decisionType,
          areaName: item.areaName,
          areaType: item.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating resolutive contract:', error);

    // Delete uploaded file if exists
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (unlinkError) {
        logger.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error updating resolutive contract'
    });
  } finally {
    connection.release();
  }
};

export const deleteResolutiveContract = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Get current contract to check file path
    const [contract] = await connection.query(
      'SELECT file_path FROM state_property_resolutive_contracts WHERE id = ?',
      [id]
    );

    if (!contract.length) {
      return res.status(404).json({
        success: false,
        message: 'Resolutive contract not found'
      });
    }

    // Delete resolutive contract
    await connection.query(
      'DELETE FROM state_property_resolutive_contracts WHERE id = ?',
      [id]
    );

    // Delete file if exists
    if (contract[0].file_path) {
      try {
        await unlink(contract[0].file_path);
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
    logger.error('Error deleting resolutive contract:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting resolutive contract'
    });
  } finally {
    connection.release();
  }
};

export const searchResolutiveContract = async (req, res) => {
  try {
    const { decisionNumber, decisionDate } = req.query;

    if (!decisionNumber || !decisionDate) {
      return res.status(400).json({
        success: false,
        message: 'Decision number and date are required'
      });
    }

    // First, check if the beneficiary exists and is not canceled
    const [beneficiaries] = await pool.query(`
      SELECT 
        b.id,
        b.national_id as nationalId,
        b.first_name as firstName,
        b.last_name as lastName,
        b.status,
        b.plot_number as plotNumber,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.name as areaName,
        a.type as areaType
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE d.number = ? AND d.date = ?
    `, [decisionNumber, decisionDate]);

    if (!beneficiaries.length) {
      return res.status(404).json({
        success: false,
        message: 'No beneficiary found with the given decision'
      });
    }

    // Check if the beneficiary is canceled
    if (beneficiaries[0].status === 'ملغى') {
      return res.status(400).json({
        success: false,
        message: 'المستفيد ملغى ولا يمكن إجراء عمليات عليه'
      });
    }

    // Check if a resolutive contract already exists for this beneficiary
    const [existingContract] = await pool.query(`
      SELECT 
        rc.id,
        rc.contract_number as contractNumber,
        DATE_FORMAT(rc.contract_date, '%Y-%m-%d') as contractDate,
        rc.status,
        DATE_FORMAT(rc.registration_date, '%Y-%m-%d') as registrationDate,
        rc.volume,
        rc.notes
      FROM state_property_resolutive_contracts rc
      WHERE rc.beneficiary_id = ?
    `, [beneficiaries[0].id]);

    if (existingContract.length) {
      return res.json({
        success: true,
        data: {
          beneficiary: beneficiaries[0],
          resolutiveContract: existingContract[0],
          message: 'Resolutive contract already exists for this beneficiary'
        }
      });
    }

    res.json({
      success: true,
      data: {
        beneficiary: beneficiaries[0],
        message: 'Beneficiary found, no resolutive contract exists yet'
      }
    });
  } catch (error) {
    logger.error('Error searching resolutive contract:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching resolutive contract'
    });
  }
};

export default {
  getLandRegistryRecords,
  getLandRegistryRecord,
  createLandRegistryRecord,
  updateLandRegistryRecord,
  deleteLandRegistryRecord,
  searchLandRegistry,
  getResolutiveContracts,
  getResolutiveContract,
  createResolutiveContract,
  updateResolutiveContract,
  deleteResolutiveContract,
  searchResolutiveContract
};