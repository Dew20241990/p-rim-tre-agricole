import { v4 as uuidv4 } from 'uuid';
import { unlink } from 'fs/promises';
import pool from '../config/db.js';
import { logger } from '../index.js';

// Get all beneficiaries
export const getBeneficiaries = async (req, res) => {
  try {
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
        b.phone,
        b.email,
        b.occupation,
        b.education_level as educationLevel,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status,
        DATE_FORMAT(b.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        d.id as decisionId,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        d.subject as decisionSubject,
        a.id as areaId,
        a.name as areaName,
        a.size as areaSize,
        a.type as areaType
      FROM beneficiaries b
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY b.created_at DESC
    `);

    // Get spouse information for married beneficiaries
    const beneficiariesWithSpouses = await Promise.all(
      beneficiaries.map(async (beneficiary) => {
        if (beneficiary.maritalStatus === 'متزوج') {
          const [spouses] = await pool.query(`
            SELECT 
              id,
              national_id as nationalId,
              first_name as firstName,
              last_name as lastName,
              DATE_FORMAT(birth_date, '%Y-%m-%d') as birthDate,
              birth_place as birthPlace,
              residence_place as residencePlace,
              father_name as fatherName,
              mother_name as motherName,
              mother_last_name as motherLastName
            FROM spouses
            WHERE beneficiary_id = ?
          `, [beneficiary.id]);

          // Get decision modifications
          const [modifications] = await pool.query(`
            SELECT 
              id,
              decision_number as decisionNumber,
              DATE_FORMAT(decision_date, '%Y-%m-%d') as decisionDate,
              meeting_record_number as meetingRecordNumber,
              DATE_FORMAT(meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
              modification_reason as modificationReason,
              status,
              notes
            FROM decision_modifications
            WHERE beneficiary_id = ?
            ORDER BY created_at DESC
          `, [beneficiary.id]);

          // Get decision cancellations
          const [cancellations] = await pool.query(`
            SELECT 
              id,
              decision_number as decisionNumber,
              DATE_FORMAT(decision_date, '%Y-%m-%d') as decisionDate,
              meeting_record_number as meetingRecordNumber,
              DATE_FORMAT(meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
              cancellation_reason as cancellationReason,
              status,
              notes
            FROM decision_cancellations
            WHERE beneficiary_id = ?
            ORDER BY created_at DESC
          `, [beneficiary.id]);

          return {
            ...beneficiary,
            spouse: spouses.length > 0 ? spouses[0] : null,
            decision: {
              id: beneficiary.decisionId,
              number: beneficiary.decisionNumber,
              date: beneficiary.decisionDate,
              type: beneficiary.decisionType,
              subject: beneficiary.decisionSubject
            },
            area: {
              id: beneficiary.areaId,
              name: beneficiary.areaName,
              size: beneficiary.areaSize,
              type: beneficiary.areaType
            },
            records: {
              decisionModifications: modifications,
              decisionCancellations: cancellations
            }
          };
        }

        // Get decision modifications
        const [modifications] = await pool.query(`
          SELECT 
            id,
            decision_number as decisionNumber,
            DATE_FORMAT(decision_date, '%Y-%m-%d') as decisionDate,
            meeting_record_number as meetingRecordNumber,
            DATE_FORMAT(meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
            modification_reason as modificationReason,
            status,
            notes
          FROM decision_modifications
          WHERE beneficiary_id = ?
          ORDER BY created_at DESC
        `, [beneficiary.id]);

        // Get decision cancellations
        const [cancellations] = await pool.query(`
          SELECT 
            id,
            decision_number as decisionNumber,
            DATE_FORMAT(decision_date, '%Y-%m-%d') as decisionDate,
            meeting_record_number as meetingRecordNumber,
            DATE_FORMAT(meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
            cancellation_reason as cancellationReason,
            status,
            notes
          FROM decision_cancellations
          WHERE beneficiary_id = ?
          ORDER BY created_at DESC
        `, [beneficiary.id]);

        return {
          ...beneficiary,
          decision: {
            id: beneficiary.decisionId,
            number: beneficiary.decisionNumber,
            date: beneficiary.decisionDate,
            type: beneficiary.decisionType,
            subject: beneficiary.decisionSubject
          },
          area: {
            id: beneficiary.areaId,
            name: beneficiary.areaName,
            size: beneficiary.areaSize,
            type: beneficiary.areaType
          },
          records: {
            decisionModifications: modifications,
            decisionCancellations: cancellations
          }
        };
      })
    );

    res.json({
      success: true,
      data: beneficiariesWithSpouses.map(b => {
        // Remove redundant properties
        const { 
          decisionId, decisionNumber, decisionDate, decisionType, decisionSubject,
          areaId, areaName, areaSize, areaType,
          ...beneficiary 
        } = b;
        return beneficiary;
      })
    });
  } catch (error) {
    logger.error('Error getting beneficiaries:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting beneficiaries'
    });
  }
};

// Get single beneficiary
export const getBeneficiary = async (req, res) => {
  try {
    const [beneficiary] = await pool.query(`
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
        b.phone,
        b.email,
        b.occupation,
        b.education_level as educationLevel,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status,
        DATE_FORMAT(b.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        d.id as decisionId,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        d.subject as decisionSubject,
        d.file_path as decisionFilePath,
        a.id as areaId,
        a.name as areaName,
        a.size as areaSize,
        a.type as areaType
      FROM beneficiaries b
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE b.id = ?
    `, [req.params.id]);

    if (!beneficiary.length) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    // Get spouse information if married
    let spouse = null;
    if (beneficiary[0].maritalStatus === 'متزوج') {
      const [spouseData] = await pool.query(`
        SELECT 
          id,
          national_id as nationalId,
          first_name as firstName,
          last_name as lastName,
          DATE_FORMAT(birth_date, '%Y-%m-%d') as birthDate,
          birth_place as birthPlace,
          residence_place as residencePlace,
          father_name as fatherName,
          mother_name as motherName,
          mother_last_name as motherLastName
        FROM spouses
        WHERE beneficiary_id = ?
      `, [req.params.id]);

      if (spouseData.length > 0) {
        spouse = spouseData[0];
      }
    }

    // Get related records
    const [cc4Records] = await pool.query(`
      SELECT 
        id,
        status,
        number,
        DATE_FORMAT(date, '%Y-%m-%d') as date,
        file_path as filePath,
        notes
      FROM cc4_records
      WHERE beneficiary_id = ?
    `, [req.params.id]);

    const [landRegistryRecords] = await pool.query(`
      SELECT 
        id,
        contract_number as contractNumber,
        DATE_FORMAT(contract_date, '%Y-%m-%d') as contractDate,
        DATE_FORMAT(registration_date, '%Y-%m-%d') as registrationDate,
        volume_number as volumeNumber,
        file_path as filePath,
        notes
      FROM land_registry_records
      WHERE beneficiary_id = ?
    `, [req.params.id]);

    const [resolutiveContracts] = await pool.query(`
      SELECT 
        id,
        contract_number as contractNumber,
        DATE_FORMAT(contract_date, '%Y-%m-%d') as contractDate,
        status,
        DATE_FORMAT(registration_date, '%Y-%m-%d') as registrationDate,
        volume,
        file_path as filePath,
        notes
      FROM resolutive_contracts
      WHERE beneficiary_id = ?
    `, [req.params.id]);

    const [documentVerifications] = await pool.query(`
      SELECT 
        id,
        decision_subject as decisionSubject,
        has_decision as hasDecision,
        has_resolutive_decision as hasResolutiveDecision,
        has_administrative_contract as hasAdministrativeContract,
        has_land_registry as hasLandRegistry,
        has_resolutive_contract as hasResolutiveContract,
        DATE_FORMAT(verification_date, '%Y-%m-%d') as verificationDate,
        notes
      FROM document_verification
      WHERE beneficiary_id = ?
    `, [req.params.id]);

    const [decisionModifications] = await pool.query(`
      SELECT 
        id,
        decision_number as decisionNumber,
        DATE_FORMAT(decision_date, '%Y-%m-%d') as decisionDate,
        meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        modification_reason as modificationReason,
        file_path as filePath,
        status,
        notes
      FROM decision_modifications
      WHERE beneficiary_id = ?
    `, [req.params.id]);

    const [decisionCancellations] = await pool.query(`
      SELECT 
        id,
        decision_number as decisionNumber,
        DATE_FORMAT(decision_date, '%Y-%m-%d') as decisionDate,
        meeting_record_number as meetingRecordNumber,
        DATE_FORMAT(meeting_record_date, '%Y-%m-%d') as meetingRecordDate,
        cancellation_reason as cancellationReason,
        file_path as filePath,
        status,
        notes
      FROM decision_cancellations
      WHERE beneficiary_id = ?
    `, [req.params.id]);

    const b = beneficiary[0];
    res.json({
      success: true,
      data: {
        id: b.id,
        nationalId: b.nationalId,
        firstName: b.firstName,
        lastName: b.lastName,
        birthDate: b.birthDate,
        birthPlace: b.birthPlace,
        residencePlace: b.residencePlace,
        fatherName: b.fatherName,
        motherName: b.motherName,
        motherLastName: b.motherLastName,
        maritalStatus: b.maritalStatus,
        phone: b.phone,
        email: b.email,
        occupation: b.occupation,
        educationLevel: b.educationLevel,
        plotNumber: b.plotNumber,
        plotArea: b.plotArea,
        status: b.status,
        createdAt: b.createdAt,
        spouse,
        decision: {
          id: b.decisionId,
          number: b.decisionNumber,
          date: b.decisionDate,
          type: b.decisionType,
          subject: b.decisionSubject,
          filePath: b.decisionFilePath
        },
        area: {
          id: b.areaId,
          name: b.areaName,
          size: b.areaSize,
          type: b.areaType
        },
        records: {
          cc4: cc4Records,
          landRegistry: landRegistryRecords,
          resolutiveContracts: resolutiveContracts,
          documentVerifications: documentVerifications,
          decisionModifications: decisionModifications,
          decisionCancellations: decisionCancellations
        }
      }
    });
  } catch (error) {
    logger.error('Error getting beneficiary:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting beneficiary'
    });
  }
};

// Create beneficiary
export const createBeneficiary = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const {
      nationalId,
      firstName,
      lastName,
      birthDate,
      birthPlace,
      residencePlace,
      fatherName,
      motherName,
      motherLastName,
      maritalStatus,
      phone,
      email,
      occupation,
      educationLevel,
      decisionNumber,
      decisionDate,
      decisionType,
      decisionSubject,
      areaName,
      areaSize,
      plotNumber,
      plotArea,
      status,
      meetingRecordNumber,
      meetingRecordDate,
      googleMapsUrl,
      spouse
    } = req.body;

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if area exists, create if it doesn't
    let areaId;
    const [existingArea] = await connection.query(
      'SELECT id FROM agricultural_areas WHERE name = ?',
      [areaName]
    );

    if (existingArea.length) {
      areaId = existingArea[0].id;
    } else {
      areaId = uuidv4();
      await connection.query(`
        INSERT INTO agricultural_areas (
          id, name, size, date, type, status, created_by, updated_by
        )
        VALUES (?, ?, ?, CURDATE(), ?, 'متاح', ?, ?)
      `, [
        areaId, 
        areaName, 
        areaSize, 
        decisionType === 'امتياز فلاحي' ? 'امتياز' : 'حيازة',
        userId,
        userId
      ]);
    }

    // Create decision
    const decisionId = uuidv4();
    const decisionFilePath = req.files?.decisionFile?.[0]?.path || null;

    await connection.query(`
      INSERT INTO decisions (
        id, number, date, type, subject, area_id, file_path, status, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 'ساري', ?, ?)
    `, [
      decisionId,
      decisionNumber,
      decisionDate,
      decisionType,
      decisionSubject || `منح ${decisionType} للسيد ${firstName} ${lastName}`,
      areaId,
      decisionFilePath,
      userId,
      userId
    ]);

    // Create beneficiary
    const beneficiaryId = uuidv4();
    await connection.query(`
      INSERT INTO beneficiaries (
        id, national_id, first_name, last_name, birth_date, birth_place,
        residence_place, father_name, mother_name, mother_last_name,
        marital_status, phone, email, occupation, education_level,
        decision_id, plot_number, plot_area, status, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      beneficiaryId,
      nationalId,
      firstName,
      lastName,
      birthDate,
      birthPlace,
      residencePlace,
      fatherName,
      motherName,
      motherLastName,
      maritalStatus,
      phone,
      email,
      occupation,
      educationLevel,
      decisionId,
      plotNumber,
      plotArea,
      status || 'نشط',
      userId,
      userId
    ]);

    // Create spouse if married
    if (maritalStatus === 'متزوج' && spouse) {
      let spouseData;
      
      // Parse spouse data if it's a string
      if (typeof spouse === 'string') {
        try {
          spouseData = JSON.parse(spouse);
        } catch (e) {
          logger.error('Error parsing spouse JSON:', e);
          throw new Error('Invalid spouse data format');
        }
      } else {
        spouseData = spouse;
      }
      
      const spouseId = uuidv4();
      await connection.query(`
        INSERT INTO spouses (
          id, beneficiary_id, national_id, first_name, last_name, birth_date,
          birth_place, residence_place, father_name, mother_name, mother_last_name,
          created_by, updated_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        spouseId,
        beneficiaryId,
        spouseData.nationalId,
        spouseData.firstName,
        spouseData.lastName,
        spouseData.birthDate,
        spouseData.birthPlace,
        spouseData.residencePlace,
        spouseData.fatherName,
        spouseData.motherName,
        spouseData.motherLastName,
        userId,
        userId
      ]);
    }

    // Update allocated plots count in area
    await connection.query(`
      UPDATE agricultural_areas
      SET allocated_plots = allocated_plots + 1,
          updated_by = ?
      WHERE id = ?
    `, [userId, areaId]);

    await connection.commit();

    // Get the created beneficiary with all details
    const [createdBeneficiary] = await connection.query(`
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
        b.phone,
        b.email,
        b.occupation,
        b.education_level as educationLevel,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status,
        DATE_FORMAT(b.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        d.id as decisionId,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        d.subject as decisionSubject,
        d.file_path as decisionFilePath,
        a.id as areaId,
        a.name as areaName,
        a.size as areaSize,
        a.type as areaType
      FROM beneficiaries b
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE b.id = ?
    `, [beneficiaryId]);

    // Get spouse if married
    let spouseData = null;
    if (maritalStatus === 'متزوج') {
      const [spouseResult] = await connection.query(`
        SELECT 
          id,
          national_id as nationalId,
          first_name as firstName,
          last_name as lastName,
          DATE_FORMAT(birth_date, '%Y-%m-%d') as birthDate,
          birth_place as birthPlace,
          residence_place as residencePlace,
          father_name as fatherName,
          mother_name as motherName,
          mother_last_name as motherLastName
        FROM spouses
        WHERE beneficiary_id = ?
      `, [beneficiaryId]);

      if (spouseResult.length > 0) {
        spouseData = spouseResult[0];
      }
    }

    const b = createdBeneficiary[0];
    res.status(201).json({
      success: true,
      data: {
        id: b.id,
        nationalId: b.nationalId,
        firstName: b.firstName,
        lastName: b.lastName,
        birthDate: b.birthDate,
        birthPlace: b.birthPlace,
        residencePlace: b.residencePlace,
        fatherName: b.fatherName,
        motherName: b.motherName,
        motherLastName: b.motherLastName,
        maritalStatus: b.maritalStatus,
        phone: b.phone,
        email: b.email,
        occupation: b.occupation,
        educationLevel: b.educationLevel,
        plotNumber: b.plotNumber,
        plotArea: b.plotArea,
        status: b.status,
        createdAt: b.createdAt,
        googleMapsUrl: googleMapsUrl,
        spouse: spouseData,
        decision: {
          id: b.decisionId,
          number: b.decisionNumber,
          date: b.decisionDate,
          type: b.decisionType,
          subject: b.decisionSubject,
          filePath: b.decisionFilePath
        },
        area: {
          id: b.areaId,
          name: b.areaName,
          size: b.areaSize,
          type: b.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating beneficiary:', error);

    // Delete uploaded files if they exist
    if (req.files) {
      for (const fileArray of Object.values(req.files)) {
        for (const file of fileArray) {
          try {
            await unlink(file.path);
          } catch (unlinkError) {
            logger.error('Error deleting file:', unlinkError);
          }
        }
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error creating beneficiary',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Update beneficiary
export const updateBeneficiary = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      nationalId,
      firstName,
      lastName,
      birthDate,
      birthPlace,
      residencePlace,
      fatherName,
      motherName,
      motherLastName,
      maritalStatus,
      phone,
      email,
      occupation,
      educationLevel,
      decisionNumber,
      decisionDate,
      decisionType,
      decisionSubject,
      areaName,
      areaSize,
      plotNumber,
      plotArea,
      status,
      meetingRecordNumber,
      meetingRecordDate,
      googleMapsUrl,
      spouse
    } = req.body;

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if beneficiary exists
    const [beneficiary] = await connection.query(
      'SELECT * FROM beneficiaries WHERE id = ?',
      [id]
    );

    if (!beneficiary.length) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    // Get current decision
    const [currentDecision] = await connection.query(
      'SELECT * FROM decisions WHERE id = ?',
      [beneficiary[0].decision_id]
    );

    // Update area if it exists, create if it doesn't
    let areaId;
    const [existingArea] = await connection.query(
      'SELECT id FROM agricultural_areas WHERE name = ?',
      [areaName]
    );

    if (existingArea.length) {
      areaId = existingArea[0].id;
      await connection.query(`
        UPDATE agricultural_areas
        SET size = ?, updated_by = ?
        WHERE id = ?
      `, [areaSize, userId, areaId]);
    } else {
      areaId = uuidv4();
      await connection.query(`
        INSERT INTO agricultural_areas (
          id, name, size, date, type, status, created_by, updated_by
        )
        VALUES (?, ?, ?, CURDATE(), ?, 'متاح', ?, ?)
      `, [
        areaId, 
        areaName, 
        areaSize, 
        decisionType === 'امتياز فلاحي' ? 'امتياز' : 'حيازة',
        userId,
        userId
      ]);
    }

    // Update decision
    let decisionId = beneficiary[0].decision_id;
    let decisionFilePath = currentDecision.length ? currentDecision[0].file_path : null;
    
    if (req.files?.decisionFile) {
      // Delete old file if exists
      if (decisionFilePath) {
        try {
          await unlink(decisionFilePath);
        } catch (unlinkError) {
          logger.error('Error deleting old decision file:', unlinkError);
        }
      }
      decisionFilePath = req.files.decisionFile[0].path;
    }

    if (decisionId) {
      await connection.query(`
        UPDATE decisions
        SET number = ?, date = ?, type = ?, subject = ?, area_id = ?, 
            file_path = ?, updated_by = ?
        WHERE id = ?
      `, [
        decisionNumber,
        decisionDate,
        decisionType,
        decisionSubject || `منح ${decisionType} للسيد ${firstName} ${lastName}`,
        areaId,
        decisionFilePath,
        userId,
        decisionId
      ]);
    } else {
      decisionId = uuidv4();
      await connection.query(`
        INSERT INTO decisions (
          id, number, date, type, subject, area_id, file_path, status, created_by, updated_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 'ساري', ?, ?)
      `, [
        decisionId,
        decisionNumber,
        decisionDate,
        decisionType,
        decisionSubject || `منح ${decisionType} للسيد ${firstName} ${lastName}`,
        areaId,
        decisionFilePath,
        userId,
        userId
      ]);
    }

    // Update beneficiary
    await connection.query(`
      UPDATE beneficiaries
      SET national_id = ?, first_name = ?, last_name = ?, birth_date = ?,
          birth_place = ?, residence_place = ?, father_name = ?, mother_name = ?,
          mother_last_name = ?, marital_status = ?, phone = ?, email = ?,
          occupation = ?, education_level = ?, decision_id = ?, plot_number = ?,
          plot_area = ?, status = ?, updated_by = ?
      WHERE id = ?
    `, [
      nationalId,
      firstName,
      lastName,
      birthDate,
      birthPlace,
      residencePlace,
      fatherName,
      motherName,
      motherLastName,
      maritalStatus,
      phone,
      email,
      occupation,
      educationLevel,
      decisionId,
      plotNumber,
      plotArea,
      status,
      userId,
      id
    ]);

    // Handle spouse
    if (maritalStatus === 'متزوج') {
      // Check if spouse exists
      const [existingSpouse] = await connection.query(
        'SELECT * FROM spouses WHERE beneficiary_id = ?',
        [id]
      );

      let spouseData;
      
      // Parse spouse data if it's a string
      if (typeof spouse === 'string') {
        try {
          spouseData = JSON.parse(spouse);
        } catch (e) {
          logger.error('Error parsing spouse JSON:', e);
          throw new Error('Invalid spouse data format');
        }
      } else {
        spouseData = spouse;
      }

      if (existingSpouse.length && spouseData) {
        // Update existing spouse
        await connection.query(`
          UPDATE spouses
          SET national_id = ?, first_name = ?, last_name = ?, birth_date = ?,
              birth_place = ?, residence_place = ?, father_name = ?, mother_name = ?,
              mother_last_name = ?, updated_by = ?
          WHERE id = ?
        `, [
          spouseData.nationalId,
          spouseData.firstName,
          spouseData.lastName,
          spouseData.birthDate,
          spouseData.birthPlace,
          spouseData.residencePlace,
          spouseData.fatherName,
          spouseData.motherName,
          spouseData.motherLastName,
          userId,
          existingSpouse[0].id
        ]);
      } else if (!existingSpouse.length && spouseData) {
        // Create new spouse
        const spouseId = uuidv4();
        await connection.query(`
          INSERT INTO spouses (
            id, beneficiary_id, national_id, first_name, last_name, birth_date,
            birth_place, residence_place, father_name, mother_name, mother_last_name,
            created_by, updated_by
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          spouseId,
          id,
          spouseData.nationalId,
          spouseData.firstName,
          spouseData.lastName,
          spouseData.birthDate,
          spouseData.birthPlace,
          spouseData.residencePlace,
          spouseData.fatherName,
          spouseData.motherName,
          spouseData.motherLastName,
          userId,
          userId
        ]);
      }
    } else if (maritalStatus === 'عازب') {
      // Delete spouse if exists
      await connection.query(
        'DELETE FROM spouses WHERE beneficiary_id = ?',
        [id]
      );
    }

    await connection.commit();

    // Get the updated beneficiary with all details
    const [updatedBeneficiary] = await connection.query(`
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
        b.phone,
        b.email,
        b.occupation,
        b.education_level as educationLevel,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status,
        DATE_FORMAT(b.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        d.id as decisionId,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        d.subject as decisionSubject,
        d.file_path as decisionFilePath,
        a.id as areaId,
        a.name as areaName,
        a.size as areaSize,
        a.type as areaType
      FROM beneficiaries b
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE b.id = ?
    `, [id]);

    // Get spouse if married
    let spouseData = null;
    if (maritalStatus === 'متزوج') {
      const [spouseResult] = await connection.query(`
        SELECT 
          id,
          national_id as nationalId,
          first_name as firstName,
          last_name as lastName,
          DATE_FORMAT(birth_date, '%Y-%m-%d') as birthDate,
          birth_place as birthPlace,
          residence_place as residencePlace,
          father_name as fatherName,
          mother_name as motherName,
          mother_last_name as motherLastName
        FROM spouses
        WHERE beneficiary_id = ?
      `, [id]);

      if (spouseResult.length > 0) {
        spouseData = spouseResult[0];
      }
    }

    const b = updatedBeneficiary[0];
    res.json({
      success: true,
      data: {
        id: b.id,
        nationalId: b.nationalId,
        firstName: b.firstName,
        lastName: b.lastName,
        birthDate: b.birthDate,
        birthPlace: b.birthPlace,
        residencePlace: b.residencePlace,
        fatherName: b.fatherName,
        motherName: b.motherName,
        motherLastName: b.motherLastName,
        maritalStatus: b.maritalStatus,
        phone: b.phone,
        email: b.email,
        occupation: b.occupation,
        educationLevel: b.educationLevel,
        plotNumber: b.plotNumber,
        plotArea: b.plotArea,
        status: b.status,
        createdAt: b.createdAt,
        googleMapsUrl: googleMapsUrl,
        spouse: spouseData,
        decision: {
          id: b.decisionId,
          number: b.decisionNumber,
          date: b.decisionDate,
          type: b.decisionType,
          subject: b.decisionSubject,
          filePath: b.decisionFilePath
        },
        area: {
          id: b.areaId,
          name: b.areaName,
          size: b.areaSize,
          type: b.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating beneficiary:', error);

    // Delete uploaded files if they exist
    if (req.files) {
      for (const fileArray of Object.values(req.files)) {
        for (const file of fileArray) {
          try {
            await unlink(file.path);
          } catch (unlinkError) {
            logger.error('Error deleting file:', unlinkError);
          }
        }
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error updating beneficiary',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Delete beneficiary
export const deleteBeneficiary = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Get beneficiary and related files
    const [beneficiary] = await pool.query(`
      SELECT b.*, d.id as decision_id, d.file_path as decision_file
      FROM beneficiaries b
      LEFT JOIN decisions d ON b.decision_id = d.id
      WHERE b.id = ?
    `, [id]);

    if (!beneficiary.length) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    // Check if there are any related records that would prevent deletion
    const [relatedRecords] = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM cc4_records WHERE beneficiary_id = ?) +
        (SELECT COUNT(*) FROM land_registry_records WHERE beneficiary_id = ?) +
        (SELECT COUNT(*) FROM resolutive_contracts WHERE beneficiary_id = ?) +
        (SELECT COUNT(*) FROM document_verification WHERE beneficiary_id = ?) +
        (SELECT COUNT(*) FROM decision_modifications WHERE beneficiary_id = ?) +
        (SELECT COUNT(*) FROM decision_cancellations WHERE beneficiary_id = ?) as total
    `, [id, id, id, id, id, id]);

    if (relatedRecords[0].total > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete beneficiary with related records. Please delete related records first.'
      });
    }

    // Delete spouse if exists
    await connection.query(
      'DELETE FROM spouses WHERE beneficiary_id = ?',
      [id]
    );

    // Delete beneficiary
    await connection.query(
      'DELETE FROM beneficiaries WHERE id = ?',
      [id]
    );

    // Delete decision if it exists and no other beneficiaries are using it
    if (beneficiary[0].decision_id) {
      const [otherBeneficiaries] = await connection.query(
        'SELECT COUNT(*) as count FROM beneficiaries WHERE decision_id = ? AND id != ?',
        [beneficiary[0].decision_id, id]
      );

      if (otherBeneficiaries[0].count === 0) {
        await connection.query(
          'DELETE FROM decisions WHERE id = ?',
          [beneficiary[0].decision_id]
        );

        // Delete decision file if exists
        if (beneficiary[0].decision_file) {
          try {
            await unlink(beneficiary[0].decision_file);
          } catch (unlinkError) {
            logger.error('Error deleting decision file:', unlinkError);
          }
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
    logger.error('Error deleting beneficiary:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting beneficiary'
    });
  } finally {
    connection.release();
  }
};

// Search beneficiaries by decision
export const searchByDecision = async (req, res) => {
  try {
    const { decisionNumber, decisionDate } = req.query;

    if (!decisionNumber || !decisionDate) {
      return res.status(400).json({
        success: false,
        message: 'Decision number and date are required'
      });
    }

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
        b.phone,
        b.email,
        b.occupation,
        b.education_level as educationLevel,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status,
        d.id as decisionId,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        d.subject as decisionSubject,
        a.id as areaId,
        a.name as areaName,
        a.size as areaSize,
        a.type as areaType
      FROM beneficiaries b
      JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE d.number = ? AND d.date = ?
    `, [decisionNumber, decisionDate]);

    if (!beneficiaries.length) {
      return res.status(404).json({
        success: false,
        message: 'No beneficiaries found for the given decision'
      });
    }

    // Get spouse information for married beneficiaries
    const beneficiariesWithSpouses = await Promise.all(
      beneficiaries.map(async (beneficiary) => {
        if (beneficiary.maritalStatus === 'متزوج') {
          const [spouses] = await pool.query(`
            SELECT 
              id,
              national_id as nationalId,
              first_name as firstName,
              last_name as lastName,
              DATE_FORMAT(birth_date, '%Y-%m-%d') as birthDate,
              birth_place as birthPlace,
              residence_place as residencePlace,
              father_name as fatherName,
              mother_name as motherName,
              mother_last_name as motherLastName
            FROM spouses
            WHERE beneficiary_id = ?
          `, [beneficiary.id]);

          return {
            ...beneficiary,
            spouse: spouses.length > 0 ? spouses[0] : null
          };
        }

        return beneficiary;
      })
    );

    // Format the response
    const formattedBeneficiaries = beneficiariesWithSpouses.map(b => {
      return {
        id: b.id,
        nationalId: b.nationalId,
        firstName: b.firstName,
        lastName: b.lastName,
        birthDate: b.birthDate,
        birthPlace: b.birthPlace,
        residencePlace: b.residencePlace,
        fatherName: b.fatherName,
        motherName: b.motherName,
        motherLastName: b.motherLastName,
        maritalStatus: b.maritalStatus,
        phone: b.phone,
        email: b.email,
        occupation: b.occupation,
        educationLevel: b.educationLevel,
        plotNumber: b.plotNumber,
        plotArea: b.plotArea,
        status: b.status,
        spouse: b.spouse,
        decision: {
          id: b.decisionId,
          number: b.decisionNumber,
          date: b.decisionDate,
          type: b.decisionType,
          subject: b.decisionSubject
        },
        area: {
          id: b.areaId,
          name: b.areaName,
          size: b.areaSize,
          type: b.areaType
        }
      };
    });

    res.json({
      success: true,
      data: formattedBeneficiaries
    });
  } catch (error) {
    logger.error('Error searching beneficiaries:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching beneficiaries'
    });
  }
};

// Search beneficiaries by national ID
export const searchByNationalId = async (req, res) => {
  try {
    const { nationalId } = req.query;

    if (!nationalId) {
      return res.status(400).json({
        success: false,
        message: 'National ID is required'
      });
    }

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
        b.phone,
        b.email,
        b.occupation,
        b.education_level as educationLevel,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status,
        d.id as decisionId,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        d.subject as decisionSubject,
        a.id as areaId,
        a.name as areaName,
        a.size as areaSize,
        a.type as areaType
      FROM beneficiaries b
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE b.national_id = ?
    `, [nationalId]);

    if (!beneficiaries.length) {
      return res.status(404).json({
        success: false,
        message: 'No beneficiary found with the given national ID'
      });
    }

    // Get spouse information for married beneficiaries
    const beneficiariesWithSpouses = await Promise.all(
      beneficiaries.map(async (beneficiary) => {
        if (beneficiary.maritalStatus === 'متزوج') {
          const [spouses] = await pool.query(`
            SELECT 
              id,
              national_id as nationalId,
              first_name as firstName,
              last_name as lastName,
              DATE_FORMAT(birth_date, '%Y-%m-%d') as birthDate,
              birth_place as birthPlace,
              residence_place as residencePlace,
              father_name as fatherName,
              mother_name as motherName,
              mother_last_name as motherLastName
            FROM spouses
            WHERE beneficiary_id = ?
          `, [beneficiary.id]);

          return {
            ...beneficiary,
            spouse: spouses.length > 0 ? spouses[0] : null
          };
        }

        return beneficiary;
      })
    );

    // Format the response
    const formattedBeneficiaries = beneficiariesWithSpouses.map(b => {
      return {
        id: b.id,
        nationalId: b.nationalId,
        firstName: b.firstName,
        lastName: b.lastName,
        birthDate: b.birthDate,
        birthPlace: b.birthPlace,
        residencePlace: b.residencePlace,
        fatherName: b.fatherName,
        motherName: b.motherName,
        motherLastName: b.motherLastName,
        maritalStatus: b.maritalStatus,
        phone: b.phone,
        email: b.email,
        occupation: b.occupation,
        educationLevel: b.educationLevel,
        plotNumber: b.plotNumber,
        plotArea: b.plotArea,
        status: b.status,
        spouse: b.spouse,
        decision: {
          id: b.decisionId,
          number: b.decisionNumber,
          date: b.decisionDate,
          type: b.decisionType,
          subject: b.decisionSubject
        },
        area: {
          id: b.areaId,
          name: b.areaName,
          size: b.areaSize,
          type: b.areaType
        }
      };
    });

    res.json({
      success: true,
      data: formattedBeneficiaries
    });
  } catch (error) {
    logger.error('Error searching beneficiaries by national ID:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching beneficiaries'
    });
  }
};

// Advanced search for beneficiaries
export const advancedSearch = async (req, res) => {
  try {
    const {
      name,
      nationalId,
      areaId,
      decisionType,
      status,
      fromDate,
      toDate
    } = req.query;
    
    let sql = `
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
        b.phone,
        b.email,
        b.plot_number as plotNumber,
        b.plot_area as plotArea,
        b.status,
        d.id as decisionId,
        d.number as decisionNumber,
        DATE_FORMAT(d.date, '%Y-%m-%d') as decisionDate,
        d.type as decisionType,
        a.id as areaId,
        a.name as areaName,
        a.type as areaType
      FROM beneficiaries b
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE 1=1
    `;
    
    const params = [];
    
    // Add search conditions
    if (name) {
      sql += ` AND (b.first_name LIKE ? OR b.last_name LIKE ?)`;
      params.push(`%${name}%`, `%${name}%`);
    }
    
    if (nationalId) {
      sql += ` AND b.national_id LIKE ?`;
      params.push(`%${nationalId}%`);
    }
    
    if (areaId) {
      sql += ` AND a.id = ?`;
      params.push(areaId);
    }
    
    if (decisionType) {
      sql += ` AND d.type = ?`;
      params.push(decisionType);
    }
    
    if (status) {
      sql += ` AND b.status = ?`;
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
    
    sql += ` ORDER BY b.created_at DESC`;
    
    const [beneficiaries] = await pool.query(sql, params);
    
    // Format the response
    const formattedBeneficiaries = beneficiaries.map(b => {
      return {
        id: b.id,
        nationalId: b.nationalId,
        firstName: b.firstName,
        lastName: b.lastName,
        birthDate: b.birthDate,
        birthPlace: b.birthPlace,
        residencePlace: b.residencePlace,
        fatherName: b.fatherName,
        motherName: b.motherName,
        motherLastName: b.motherLastName,
        maritalStatus: b.maritalStatus,
        phone: b.phone,
        email: b.email,
        plotNumber: b.plotNumber,
        plotArea: b.plotArea,
        status: b.status,
        decision: {
          id: b.decisionId,
          number: b.decisionNumber,
          date: b.decisionDate,
          type: b.decisionType
        },
        area: {
          id: b.areaId,
          name: b.areaName,
          type: b.areaType
        }
      };
    });
    
    res.json({
      success: true,
      data: formattedBeneficiaries
    });
  } catch (error) {
    logger.error('Error in advanced search for beneficiaries:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching beneficiaries'
    });
  }
};

export default {
  getBeneficiaries,
  getBeneficiary,
  createBeneficiary,
  updateBeneficiary,
  deleteBeneficiary,
  searchByDecision,
  searchByNationalId,
  advancedSearch
};