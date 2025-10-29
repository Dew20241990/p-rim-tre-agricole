import { v4 as uuidv4 } from 'uuid';
import { unlink } from 'fs/promises';
import path from 'path';
import pool from '../config/db.js';
import { logger } from '../index.js';

// Get all district records
export const getRecords = async (req, res) => {
  try {
    // First get all district records
    const [records] = await pool.query(`
      SELECT 
        id,
        number,
        date,
        subject,
        file_path as filePath,
        status,
        notes,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM district_records
      ORDER BY created_at DESC
    `);

    // Then get beneficiaries for each record
    const recordsWithBeneficiaries = await Promise.all(records.map(async (record) => {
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
          db.status,
          db.notes
        FROM district_beneficiaries db
        JOIN beneficiaries b ON db.beneficiary_id = b.id
        WHERE db.district_record_id = ?
      `, [record.id]);

      // For each beneficiary, check if they have a spouse
      const beneficiariesWithSpouses = await Promise.all(beneficiaries.map(async (beneficiary) => {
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
      }));

      return {
        ...record,
        beneficiaries: beneficiariesWithSpouses
      };
    }));

    res.json({
      success: true,
      data: recordsWithBeneficiaries
    });
  } catch (error) {
    logger.error('Error getting district records:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting district records',
      error: error.message
    });
  }
};

// Get single district record
export const getRecord = async (req, res) => {
  try {
    // Get the district record
    const [record] = await pool.query(`
      SELECT 
        id,
        number,
        date,
        subject,
        file_path as filePath,
        status,
        notes,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM district_records
      WHERE id = ?
    `, [req.params.id]);

    if (!record.length) {
      return res.status(404).json({
        success: false,
        message: 'District record not found'
      });
    }

    // Get beneficiaries for the record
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
        db.status,
        db.notes
      FROM district_beneficiaries db
      JOIN beneficiaries b ON db.beneficiary_id = b.id
      WHERE db.district_record_id = ?
    `, [req.params.id]);

    // For each beneficiary, check if they have a spouse
    const beneficiariesWithSpouses = await Promise.all(beneficiaries.map(async (beneficiary) => {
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
    }));

    res.json({
      success: true,
      data: {
        ...record[0],
        beneficiaries: beneficiariesWithSpouses
      }
    });
  } catch (error) {
    logger.error('Error getting district record:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting district record',
      error: error.message
    });
  }
};

// Create district record
export const createRecord = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Parse the request body
    const { number, date, subject, notes, status } = req.body;
    let beneficiaries = [];
    
    // Parse beneficiaries from JSON string if it exists
    if (req.body.beneficiaries) {
      try {
        if (typeof req.body.beneficiaries === 'string') {
          beneficiaries = JSON.parse(req.body.beneficiaries);
        } else {
          beneficiaries = req.body.beneficiaries;
        }
      } catch (e) {
        logger.error('Error parsing beneficiaries JSON:', e);
        return res.status(400).json({
          success: false,
          message: 'Invalid beneficiaries data format'
        });
      }
    }

    // Validate required fields
    if (!number || !date || !subject) {
      return res.status(400).json({
        success: false,
        message: 'المعلومات الأساسية للمحضر مطلوبة: الرقم، التاريخ، والموضوع'
      });
    }

    const id = uuidv4();
    const userId = req.user?.id || '1'; // Default to '1' if user not available
    const filePath = req.file ? req.file.path : null;

    // Create district record
    await connection.query(`
      INSERT INTO district_records (
        id, number, date, subject, file_path, status, notes, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id, 
      number, 
      date, 
      subject, 
      filePath,
      status || 'جديد',
      notes || null,
      userId,
      userId
    ]);

    // Create beneficiaries and link them to the district record if any are provided
    if (beneficiaries && beneficiaries.length > 0) {
      for (const beneficiary of beneficiaries) {
        // Create beneficiary
        const beneficiaryId = uuidv4();
        await connection.query(`
          INSERT INTO beneficiaries (
            id, national_id, first_name, last_name, birth_date,
            birth_place, residence_place, father_name, mother_name,
            mother_last_name, marital_status, created_by, updated_by
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          beneficiaryId,
          beneficiary.nationalId,
          beneficiary.firstName,
          beneficiary.lastName,
          beneficiary.birthDate,
          beneficiary.birthPlace,
          beneficiary.residencePlace,
          beneficiary.fatherName,
          beneficiary.motherName,
          beneficiary.motherLastName,
          beneficiary.maritalStatus || 'عازب',
          userId,
          userId
        ]);

        // Create spouse if beneficiary is married
        if (beneficiary.maritalStatus === 'متزوج' && beneficiary.spouse) {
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
            beneficiary.spouse.nationalId,
            beneficiary.spouse.firstName,
            beneficiary.spouse.lastName,
            beneficiary.spouse.birthDate,
            beneficiary.spouse.birthPlace,
            beneficiary.spouse.residencePlace,
            beneficiary.spouse.fatherName,
            beneficiary.spouse.motherName,
            beneficiary.spouse.motherLastName,
            userId,
            userId
          ]);
        }

        // Link beneficiary to district record
        const linkId = uuidv4();
        await connection.query(`
          INSERT INTO district_beneficiaries (
            id, district_record_id, beneficiary_id, status, notes, created_by, updated_by
          )
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
          linkId, 
          id, 
          beneficiaryId, 
          beneficiary.status || 'قيد المعالجة', 
          beneficiary.notes || null, 
          userId, 
          userId
        ]);
      }
    }

    await connection.commit();

    // Get the created record with beneficiaries
    const [createdRecord] = await connection.query(`
      SELECT 
        id,
        number,
        date,
        subject,
        file_path as filePath,
        status,
        notes,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM district_records
      WHERE id = ?
    `, [id]);

    // Get beneficiaries if any were added
    let beneficiariesWithSpouses = [];
    if (beneficiaries && beneficiaries.length > 0) {
      const [createdBeneficiaries] = await connection.query(`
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
          db.status,
          db.notes
        FROM district_beneficiaries db
        JOIN beneficiaries b ON db.beneficiary_id = b.id
        WHERE db.district_record_id = ?
      `, [id]);

      // For each beneficiary, check if they have a spouse
      beneficiariesWithSpouses = await Promise.all(createdBeneficiaries.map(async (beneficiary) => {
        if (beneficiary.maritalStatus === 'متزوج') {
          const [spouses] = await connection.query(`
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
      }));
    }

    res.status(201).json({
      success: true,
      data: {
        ...createdRecord[0],
        beneficiaries: beneficiariesWithSpouses
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating district record:', error);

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
      message: 'Error creating district record',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Update district record
export const updateRecord = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { number, date, subject, notes, status } = req.body;
    let beneficiaries = [];
    
    // Parse beneficiaries from JSON string if it exists
    if (req.body.beneficiaries) {
      try {
        if (typeof req.body.beneficiaries === 'string') {
          beneficiaries = JSON.parse(req.body.beneficiaries);
        } else {
          beneficiaries = req.body.beneficiaries;
        }
      } catch (e) {
        logger.error('Error parsing beneficiaries JSON:', e);
        return res.status(400).json({
          success: false,
          message: 'Invalid beneficiaries data format'
        });
      }
    }

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if record exists
    const [record] = await connection.query(
      'SELECT * FROM district_records WHERE id = ?',
      [id]
    );

    if (!record.length) {
      return res.status(404).json({
        success: false,
        message: 'District record not found'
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

    // Update district record
    await connection.query(`
      UPDATE district_records
      SET number = ?, date = ?, subject = ?, file_path = ?, status = ?, notes = ?, updated_by = ?
      WHERE id = ?
    `, [number, date, subject, filePath, status || record[0].status, notes, userId, id]);

    // Update beneficiaries
    if (beneficiaries && beneficiaries.length > 0) {
      // Get existing beneficiary links
      const [existingLinks] = await connection.query(
        'SELECT beneficiary_id FROM district_beneficiaries WHERE district_record_id = ?',
        [id]
      );
      
      const existingBeneficiaryIds = existingLinks.map(link => link.beneficiary_id);
      
      // Process each beneficiary
      for (const beneficiary of beneficiaries) {
        if (beneficiary.id) {
          // Existing beneficiary - update
          await connection.query(`
            UPDATE beneficiaries
            SET national_id = ?, first_name = ?, last_name = ?, birth_date = ?,
                birth_place = ?, residence_place = ?, father_name = ?, mother_name = ?,
                mother_last_name = ?, marital_status = ?, updated_by = ?
            WHERE id = ?
          `, [
            beneficiary.nationalId,
            beneficiary.firstName,
            beneficiary.lastName,
            beneficiary.birthDate,
            beneficiary.birthPlace,
            beneficiary.residencePlace,
            beneficiary.fatherName,
            beneficiary.motherName,
            beneficiary.motherLastName,
            beneficiary.maritalStatus || 'عازب',
            userId,
            beneficiary.id
          ]);
          
          // Update spouse if beneficiary is married
          if (beneficiary.maritalStatus === 'متزوج' && beneficiary.spouse) {
            // Check if spouse exists
            const [existingSpouse] = await connection.query(
              'SELECT id FROM spouses WHERE beneficiary_id = ?',
              [beneficiary.id]
            );
            
            if (existingSpouse.length > 0) {
              // Update existing spouse
              await connection.query(`
                UPDATE spouses
                SET national_id = ?, first_name = ?, last_name = ?, birth_date = ?,
                    birth_place = ?, residence_place = ?, father_name = ?, mother_name = ?,
                    mother_last_name = ?, updated_by = ?
                WHERE beneficiary_id = ?
              `, [
                beneficiary.spouse.nationalId,
                beneficiary.spouse.firstName,
                beneficiary.spouse.lastName,
                beneficiary.spouse.birthDate,
                beneficiary.spouse.birthPlace,
                beneficiary.spouse.residencePlace,
                beneficiary.spouse.fatherName,
                beneficiary.spouse.motherName,
                beneficiary.spouse.motherLastName,
                userId,
                beneficiary.id
              ]);
            } else {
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
                beneficiary.id,
                beneficiary.spouse.nationalId,
                beneficiary.spouse.firstName,
                beneficiary.spouse.lastName,
                beneficiary.spouse.birthDate,
                beneficiary.spouse.birthPlace,
                beneficiary.spouse.residencePlace,
                beneficiary.spouse.fatherName,
                beneficiary.spouse.motherName,
                beneficiary.spouse.motherLastName,
                userId,
                userId
              ]);
            }
          } else if (beneficiary.maritalStatus === 'عازب') {
            // Delete spouse if exists
            await connection.query(
              'DELETE FROM spouses WHERE beneficiary_id = ?',
              [beneficiary.id]
            );
          }
          
          // Update link if exists
          const [existingLink] = await connection.query(
            'SELECT id FROM district_beneficiaries WHERE district_record_id = ? AND beneficiary_id = ?',
            [id, beneficiary.id]
          );
          
          if (existingLink.length > 0) {
            await connection.query(`
              UPDATE district_beneficiaries
              SET status = ?, notes = ?, updated_by = ?
              WHERE district_record_id = ? AND beneficiary_id = ?
            `, [
              beneficiary.status || 'قيد المعالجة',
              beneficiary.notes || null,
              userId,
              id,
              beneficiary.id
            ]);
          } else {
            // Create new link
            const linkId = uuidv4();
            await connection.query(`
              INSERT INTO district_beneficiaries (
                id, district_record_id, beneficiary_id, status, notes, created_by, updated_by
              )
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
              linkId,
              id,
              beneficiary.id,
              beneficiary.status || 'قيد المعالجة',
              beneficiary.notes || null,
              userId,
              userId
            ]);
          }
        } else {
          // New beneficiary - create
          const beneficiaryId = uuidv4();
          await connection.query(`
            INSERT INTO beneficiaries (
              id, national_id, first_name, last_name, birth_date,
              birth_place, residence_place, father_name, mother_name,
              mother_last_name, marital_status, created_by, updated_by
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            beneficiaryId,
            beneficiary.nationalId,
            beneficiary.firstName,
            beneficiary.lastName,
            beneficiary.birthDate,
            beneficiary.birthPlace,
            beneficiary.residencePlace,
            beneficiary.fatherName,
            beneficiary.motherName,
            beneficiary.motherLastName,
            beneficiary.maritalStatus || 'عازب',
            userId,
            userId
          ]);
          
          // Create spouse if beneficiary is married
          if (beneficiary.maritalStatus === 'متزوج' && beneficiary.spouse) {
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
              beneficiary.spouse.nationalId,
              beneficiary.spouse.firstName,
              beneficiary.spouse.lastName,
              beneficiary.spouse.birthDate,
              beneficiary.spouse.birthPlace,
              beneficiary.spouse.residencePlace,
              beneficiary.spouse.fatherName,
              beneficiary.spouse.motherName,
              beneficiary.spouse.motherLastName,
              userId,
              userId
            ]);
          }
          
          // Create link
          const linkId = uuidv4();
          await connection.query(`
            INSERT INTO district_beneficiaries (
              id, district_record_id, beneficiary_id, status, notes, created_by, updated_by
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [
            linkId,
            id,
            beneficiaryId,
            beneficiary.status || 'قيد المعالجة',
            beneficiary.notes || null,
            userId,
            userId
          ]);
        }
      }
      
      // Get current beneficiary IDs
      const currentBeneficiaryIds = beneficiaries
        .filter(b => b.id)
        .map(b => b.id);
      
      // Find beneficiaries to remove
      const beneficiariesToRemove = existingBeneficiaryIds.filter(
        id => !currentBeneficiaryIds.includes(id)
      );
      
      // Remove links for removed beneficiaries
      for (const beneficiaryId of beneficiariesToRemove) {
        await connection.query(
          'DELETE FROM district_beneficiaries WHERE district_record_id = ? AND beneficiary_id = ?',
          [id, beneficiaryId]
        );
      }
    }

    await connection.commit();

    // Get the updated record with beneficiaries
    const [updatedRecord] = await connection.query(`
      SELECT 
        id,
        number,
        date,
        subject,
        file_path as filePath,
        status,
        notes,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
        DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') as updatedAt
      FROM district_records
      WHERE id = ?
    `, [id]);

    // Get beneficiaries if any exist
    let updatedBeneficiaries = [];
    const [beneficiaryCount] = await connection.query(
      'SELECT COUNT(*) as count FROM district_beneficiaries WHERE district_record_id = ?',
      [id]
    );
    
    if (beneficiaryCount[0].count > 0) {
      const [beneficiaryData] = await connection.query(`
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
          db.status,
          db.notes
        FROM district_beneficiaries db
        JOIN beneficiaries b ON db.beneficiary_id = b.id
        WHERE db.district_record_id = ?
      `, [id]);
      
      updatedBeneficiaries = beneficiaryData;

      // For each beneficiary, check if they have a spouse
      updatedBeneficiaries = await Promise.all(updatedBeneficiaries.map(async (beneficiary) => {
        if (beneficiary.maritalStatus === 'متزوج') {
          const [spouses] = await connection.query(`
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
      }));
    }

    res.json({
      success: true,
      data: {
        ...updatedRecord[0],
        beneficiaries: updatedBeneficiaries
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating district record:', error);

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
      message: 'Error updating district record',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Delete district record
export const deleteRecord = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Get current record to check file path
    const [record] = await connection.query(
      'SELECT file_path FROM district_records WHERE id = ?',
      [id]
    );

    if (!record.length) {
      return res.status(404).json({
        success: false,
        message: 'District record not found'
      });
    }

    // Get beneficiary IDs linked to this record
    const [beneficiaryLinks] = await connection.query(
      'SELECT beneficiary_id FROM district_beneficiaries WHERE district_record_id = ?',
      [id]
    );
    
    const beneficiaryIds = beneficiaryLinks.map(link => link.beneficiary_id);

    // Delete beneficiary links first
    await connection.query(
      'DELETE FROM district_beneficiaries WHERE district_record_id = ?',
      [id]
    );

    // Delete beneficiaries that are only linked to this record
    for (const beneficiaryId of beneficiaryIds) {
      // Check if beneficiary is linked to other records
      const [otherLinks] = await connection.query(
        'SELECT COUNT(*) as count FROM district_beneficiaries WHERE beneficiary_id = ?',
        [beneficiaryId]
      );
      
      if (otherLinks[0].count === 0) {
        // Delete spouse if exists
        await connection.query(
          'DELETE FROM spouses WHERE beneficiary_id = ?',
          [beneficiaryId]
        );
        
        // Delete beneficiary if not linked to other records
        await connection.query(
          'DELETE FROM beneficiaries WHERE id = ?',
          [beneficiaryId]
        );
      }
    }

    // Delete district record
    await connection.query(
      'DELETE FROM district_records WHERE id = ?',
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
    logger.error('Error deleting district record:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting district record',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Search beneficiaries
export const searchBeneficiaries = async (req, res) => {
  try {
    const { recordNumber, recordDate } = req.query;

    if (!recordNumber || !recordDate) {
      return res.status(400).json({
        success: false,
        message: 'Record number and date are required'
      });
    }

    logger.info(`Searching for district record with number: ${recordNumber}, date: ${recordDate}`);

    // Get district record ID
    const [districtRecord] = await pool.query(`
      SELECT id FROM district_records
      WHERE number = ? AND DATE(date) = DATE(?)
    `, [recordNumber, recordDate]);

    if (!districtRecord.length) {
      logger.warn(`District record not found for number: ${recordNumber}, date: ${recordDate}`);
      return res.status(404).json({
        success: false,
        message: 'District record not found'
      });
    }

    const districtRecordId = districtRecord[0].id;
    logger.info(`Found district record with ID: ${districtRecordId}`);

    // Get beneficiaries for the record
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
        db.status,
        db.notes
      FROM district_beneficiaries db
      JOIN beneficiaries b ON db.beneficiary_id = b.id
      WHERE db.district_record_id = ?
    `, [districtRecordId]);

    logger.info(`Found ${beneficiaries.length} beneficiaries for district record ID: ${districtRecordId}`);

    // For each beneficiary, check if they have a spouse
    const beneficiariesWithSpouses = await Promise.all(beneficiaries.map(async (beneficiary) => {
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
    }));

    if (!beneficiaries.length) {
      logger.warn(`No beneficiaries found for district record ID: ${districtRecordId}`);
      return res.json({
        success: true,
        data: []
      });
    }

    res.json({
      success: true,
      data: beneficiariesWithSpouses
    });
  } catch (error) {
    logger.error('Error searching beneficiaries:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching beneficiaries',
      error: error.message
    });
  }
};

export default {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
  searchBeneficiaries
};