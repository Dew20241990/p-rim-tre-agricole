import { v4 as uuidv4 } from 'uuid';
import pool from '../config/db.js';
import { logger } from '../index.js';

// Get all document verifications
export const getDocuments = async (req, res) => {
  try {
    const [documents] = await pool.query(`
      SELECT 
        dv.id,
        dv.decision_subject as decisionSubject,
        DATE_FORMAT(dv.verification_date, '%Y-%m-%d') as verificationDate,
        dv.has_decision as hasDecision,
        dv.has_resolutive_decision as hasResolutiveDecision,
        dv.has_administrative_contract as hasAdministrativeContract,
        dv.has_land_registry as hasLandRegistry,
        dv.has_resolutive_contract as hasResolutiveContract,
        dv.notes,
        DATE_FORMAT(dv.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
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
      FROM document_verification dv
      JOIN beneficiaries b ON dv.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      ORDER BY dv.created_at DESC
    `);

    res.json({
      success: true,
      data: documents.map(doc => ({
        id: doc.id,
        decisionSubject: doc.decisionSubject,
        verificationDate: doc.verificationDate,
        documents: {
          decision: doc.hasDecision === 1,
          resolutiveDecision: doc.hasResolutiveDecision === 1,
          administrativeContract: doc.hasAdministrativeContract === 1,
          landRegistry: doc.hasLandRegistry === 1,
          resolutiveContract: doc.hasResolutiveContract === 1
        },
        notes: doc.notes,
        createdAt: doc.createdAt,
        beneficiary: {
          id: doc.beneficiaryId,
          nationalId: doc.beneficiaryNationalId,
          firstName: doc.beneficiaryFirstName,
          lastName: doc.beneficiaryLastName,
          plotNumber: doc.beneficiaryPlotNumber,
          decisionNumber: doc.decisionNumber,
          decisionDate: doc.decisionDate,
          decisionType: doc.decisionType,
          areaName: doc.areaName,
          areaType: doc.areaType
        }
      }))
    });
  } catch (error) {
    logger.error('Error getting document verifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting document verifications'
    });
  }
};

// Get single document verification
export const getDocument = async (req, res) => {
  try {
    const [document] = await pool.query(`
      SELECT 
        dv.id,
        dv.decision_subject as decisionSubject,
        DATE_FORMAT(dv.verification_date, '%Y-%m-%d') as verificationDate,
        dv.has_decision as hasDecision,
        dv.has_resolutive_decision as hasResolutiveDecision,
        dv.has_administrative_contract as hasAdministrativeContract,
        dv.has_land_registry as hasLandRegistry,
        dv.has_resolutive_contract as hasResolutiveContract,
        dv.notes,
        DATE_FORMAT(dv.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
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
      FROM document_verification dv
      JOIN beneficiaries b ON dv.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dv.id = ?
    `, [req.params.id]);

    if (!document.length) {
      return res.status(404).json({
        success: false,
        message: 'Document verification not found'
      });
    }

    const doc = document[0];
    res.json({
      success: true,
      data: {
        id: doc.id,
        decisionSubject: doc.decisionSubject,
        verificationDate: doc.verificationDate,
        documents: {
          decision: doc.hasDecision === 1,
          resolutiveDecision: doc.hasResolutiveDecision === 1,
          administrativeContract: doc.hasAdministrativeContract === 1,
          landRegistry: doc.hasLandRegistry === 1,
          resolutiveContract: doc.hasResolutiveContract === 1
        },
        notes: doc.notes,
        createdAt: doc.createdAt,
        beneficiary: {
          id: doc.beneficiaryId,
          nationalId: doc.beneficiaryNationalId,
          firstName: doc.beneficiaryFirstName,
          lastName: doc.beneficiaryLastName,
          birthDate: doc.beneficiaryBirthDate,
          birthPlace: doc.beneficiaryBirthPlace,
          residencePlace: doc.beneficiaryResidencePlace,
          fatherName: doc.beneficiaryFatherName,
          motherName: doc.beneficiaryMotherName,
          motherLastName: doc.beneficiaryMotherLastName,
          plotNumber: doc.beneficiaryPlotNumber,
          decisionNumber: doc.decisionNumber,
          decisionDate: doc.decisionDate,
          decisionType: doc.decisionType,
          area: {
            id: doc.areaId,
            name: doc.areaName,
            type: doc.areaType,
            size: doc.areaSize
          }
        }
      }
    });
  } catch (error) {
    logger.error('Error getting document verification:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting document verification'
    });
  }
};

// Create document verification
export const createDocument = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const {
      beneficiaryId,
      decisionSubject,
      verificationDate,
      documents,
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

    // Check if a verification already exists for this beneficiary
    const [existingVerification] = await connection.query(
      'SELECT * FROM document_verification WHERE beneficiary_id = ?',
      [beneficiaryId]
    );

    if (existingVerification.length) {
      return res.status(400).json({
        success: false,
        message: 'Document verification already exists for this beneficiary'
      });
    }

    const id = uuidv4();

    // Create document verification
    await connection.query(`
      INSERT INTO document_verification (
        id, beneficiary_id, decision_subject, verification_date,
        has_decision, has_resolutive_decision,
        has_administrative_contract, has_land_registry,
        has_resolutive_contract, notes, created_by, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      beneficiaryId,
      decisionSubject,
      verificationDate,
      documents.decision,
      documents.resolutiveDecision,
      documents.administrativeContract,
      documents.landRegistry,
      documents.resolutiveContract,
      notes,
      userId,
      userId
    ]);

    await connection.commit();

    // Get the created verification with beneficiary details
    const [verification] = await connection.query(`
      SELECT 
        dv.id,
        dv.decision_subject as decisionSubject,
        DATE_FORMAT(dv.verification_date, '%Y-%m-%d') as verificationDate,
        dv.has_decision as hasDecision,
        dv.has_resolutive_decision as hasResolutiveDecision,
        dv.has_administrative_contract as hasAdministrativeContract,
        dv.has_land_registry as hasLandRegistry,
        dv.has_resolutive_contract as hasResolutiveContract,
        dv.notes,
        DATE_FORMAT(dv.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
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
      FROM document_verification dv
      JOIN beneficiaries b ON dv.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dv.id = ?
    `, [id]);

    const doc = verification[0];
    res.status(201).json({
      success: true,
      data: {
        id: doc.id,
        decisionSubject: doc.decisionSubject,
        verificationDate: doc.verificationDate,
        documents: {
          decision: doc.hasDecision === 1,
          resolutiveDecision: doc.hasResolutiveDecision === 1,
          administrativeContract: doc.hasAdministrativeContract === 1,
          landRegistry: doc.hasLandRegistry === 1,
          resolutiveContract: doc.hasResolutiveContract === 1
        },
        notes: doc.notes,
        createdAt: doc.createdAt,
        beneficiary: {
          id: doc.beneficiaryId,
          nationalId: doc.beneficiaryNationalId,
          firstName: doc.beneficiaryFirstName,
          lastName: doc.beneficiaryLastName,
          plotNumber: doc.beneficiaryPlotNumber,
          decisionNumber: doc.decisionNumber,
          decisionDate: doc.decisionDate,
          decisionType: doc.decisionType,
          areaName: doc.areaName,
          areaType: doc.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error creating document verification:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating document verification'
    });
  } finally {
    connection.release();
  }
};

// Update document verification
export const updateDocument = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      decisionSubject,
      verificationDate,
      documents,
      notes
    } = req.body;

    const userId = req.user?.id || '1'; // Default to '1' if user not available

    // Check if document verification exists
    const [verification] = await connection.query(
      'SELECT * FROM document_verification WHERE id = ?',
      [id]
    );

    if (!verification.length) {
      return res.status(404).json({
        success: false,
        message: 'Document verification not found'
      });
    }

    // Update document verification
    await connection.query(`
      UPDATE document_verification
      SET decision_subject = ?,
          verification_date = ?,
          has_decision = ?,
          has_resolutive_decision = ?,
          has_administrative_contract = ?,
          has_land_registry = ?,
          has_resolutive_contract = ?,
          notes = ?,
          updated_by = ?
      WHERE id = ?
    `, [
      decisionSubject,
      verificationDate,
      documents.decision,
      documents.resolutiveDecision,
      documents.administrativeContract,
      documents.landRegistry,
      documents.resolutiveContract,
      notes,
      userId,
      id
    ]);

    await connection.commit();

    // Get the updated verification
    const [updatedVerification] = await connection.query(`
      SELECT 
        dv.id,
        dv.decision_subject as decisionSubject,
        DATE_FORMAT(dv.verification_date, '%Y-%m-%d') as verificationDate,
        dv.has_decision as hasDecision,
        dv.has_resolutive_decision as hasResolutiveDecision,
        dv.has_administrative_contract as hasAdministrativeContract,
        dv.has_land_registry as hasLandRegistry,
        dv.has_resolutive_contract as hasResolutiveContract,
        dv.notes,
        DATE_FORMAT(dv.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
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
      FROM document_verification dv
      JOIN beneficiaries b ON dv.beneficiary_id = b.id
      LEFT JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE dv.id = ?
    `, [id]);

    const doc = updatedVerification[0];
    res.json({
      success: true,
      data: {
        id: doc.id,
        decisionSubject: doc.decisionSubject,
        verificationDate: doc.verificationDate,
        documents: {
          decision: doc.hasDecision === 1,
          resolutiveDecision: doc.hasResolutiveDecision === 1,
          administrativeContract: doc.hasAdministrativeContract === 1,
          landRegistry: doc.hasLandRegistry === 1,
          resolutiveContract: doc.hasResolutiveContract === 1
        },
        notes: doc.notes,
        createdAt: doc.createdAt,
        beneficiary: {
          id: doc.beneficiaryId,
          nationalId: doc.beneficiaryNationalId,
          firstName: doc.beneficiaryFirstName,
          lastName: doc.beneficiaryLastName,
          plotNumber: doc.beneficiaryPlotNumber,
          decisionNumber: doc.decisionNumber,
          decisionDate: doc.decisionDate,
          decisionType: doc.decisionType,
          areaName: doc.areaName,
          areaType: doc.areaType
        }
      }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error updating document verification:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating document verification'
    });
  } finally {
    connection.release();
  }
};

// Delete document verification
export const deleteDocument = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Check if document verification exists
    const [verification] = await connection.query(
      'SELECT * FROM document_verification WHERE id = ?',
      [id]
    );

    if (!verification.length) {
      return res.status(404).json({
        success: false,
        message: 'Document verification not found'
      });
    }

    // Delete document verification
    await connection.query(
      'DELETE FROM document_verification WHERE id = ?',
      [id]
    );

    await connection.commit();

    res.json({
      success: true,
      data: { id }
    });
  } catch (error) {
    await connection.rollback();
    logger.error('Error deleting document verification:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting document verification'
    });
  } finally {
    connection.release();
  }
};

// Search document verification
export const searchDocument = async (req, res) => {
  try {
    const { decisionNumber, decisionDate } = req.query;

    if (!decisionNumber || !decisionDate) {
      return res.status(400).json({
        success: false,
        message: 'Decision number and date are required'
      });
    }

    const [documents] = await pool.query(`
      SELECT 
        dv.id,
        dv.decision_subject as decisionSubject,
        DATE_FORMAT(dv.verification_date, '%Y-%m-%d') as verificationDate,
        dv.has_decision as hasDecision,
        dv.has_resolutive_decision as hasResolutiveDecision,
        dv.has_administrative_contract as hasAdministrativeContract,
        dv.has_land_registry as hasLandRegistry,
        dv.has_resolutive_contract as hasResolutiveContract,
        dv.notes,
        DATE_FORMAT(dv.created_at, '%Y-%m-%d %H:%i:%s') as createdAt,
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
      FROM document_verification dv
      JOIN beneficiaries b ON dv.beneficiary_id = b.id
      JOIN decisions d ON b.decision_id = d.id
      LEFT JOIN agricultural_areas a ON d.area_id = a.id
      WHERE d.number = ? AND d.date = ?
    `, [decisionNumber, decisionDate]);

    if (!documents.length) {
      return res.status(404).json({
        success: false,
        message: 'No document verifications found'
      });
    }

    const doc = documents[0];
    res.json({
      success: true,
      data: {
        id: doc.id,
        decisionSubject: doc.decisionSubject,
        verificationDate: doc.verificationDate,
        documents: {
          decision: doc.hasDecision === 1,
          resolutiveDecision: doc.hasResolutiveDecision === 1,
          administrativeContract: doc.hasAdministrativeContract === 1,
          landRegistry: doc.hasLandRegistry === 1,
          resolutiveContract: doc.hasResolutiveContract === 1
        },
        notes: doc.notes,
        createdAt: doc.createdAt,
        beneficiary: {
          id: doc.beneficiaryId,
          nationalId: doc.beneficiaryNationalId,
          firstName: doc.beneficiaryFirstName,
          lastName: doc.beneficiaryLastName,
          plotNumber: doc.beneficiaryPlotNumber,
          decisionNumber: doc.decisionNumber,
          decisionDate: doc.decisionDate,
          decisionType: doc.decisionType,
          areaName: doc.areaName,
          areaType: doc.areaType
        }
      }
    });
  } catch (error) {
    logger.error('Error searching document verifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching document verifications'
    });
  }
};

export default {
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  searchDocument
};