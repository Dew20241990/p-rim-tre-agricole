-- Migration script for beneficiaries table and related tables
-- This script updates the database structure to be compatible with the Beneficiaries.tsx component

-- Ensure we're using the correct database
USE agricultural_management;

-- Check if beneficiaries table exists and modify it if needed
ALTER TABLE beneficiaries
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NULL,
ADD COLUMN IF NOT EXISTS email VARCHAR(100) NULL,
ADD COLUMN IF NOT EXISTS occupation VARCHAR(100) NULL,
ADD COLUMN IF NOT EXISTS education_level VARCHAR(50) NULL,
ADD COLUMN IF NOT EXISTS plot_area DECIMAL(10,2) NULL,
ADD COLUMN IF NOT EXISTS status ENUM('نشط', 'معلق', 'ملغى') DEFAULT 'نشط' NULL;

-- Ensure the marital_status field has the correct enum values
ALTER TABLE beneficiaries 
MODIFY COLUMN marital_status ENUM('متزوج', 'عازب') NOT NULL;

-- Ensure the decisions table has the correct fields
ALTER TABLE decisions
ADD COLUMN IF NOT EXISTS status ENUM('ساري', 'معدل', 'ملغى') DEFAULT 'ساري' NULL,
ADD COLUMN IF NOT EXISTS subject TEXT NULL;

-- Ensure the agricultural_areas table has the correct fields
ALTER TABLE agricultural_areas
ADD COLUMN IF NOT EXISTS description TEXT NULL,
ADD COLUMN IF NOT EXISTS total_plots INT NULL,
ADD COLUMN IF NOT EXISTS allocated_plots INT DEFAULT 0 NULL,
ADD COLUMN IF NOT EXISTS status ENUM('متاح', 'مكتمل', 'معلق') DEFAULT 'متاح' NULL;

-- Ensure the spouses table exists and has the correct structure
CREATE TABLE IF NOT EXISTS spouses (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  national_id VARCHAR(50) NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  birth_date DATE NOT NULL,
  birth_place VARCHAR(100) NOT NULL,
  residence_place VARCHAR(100) NOT NULL,
  father_name VARCHAR(50) NOT NULL,
  mother_name VARCHAR(50) NOT NULL,
  mother_last_name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id) ON DELETE CASCADE
);

-- Add tracking fields for all tables if they don't exist
ALTER TABLE beneficiaries
ADD COLUMN IF NOT EXISTS created_by VARCHAR(36) NULL,
ADD COLUMN IF NOT EXISTS updated_by VARCHAR(36) NULL;

ALTER TABLE decisions
ADD COLUMN IF NOT EXISTS created_by VARCHAR(36) NULL,
ADD COLUMN IF NOT EXISTS updated_by VARCHAR(36) NULL;

ALTER TABLE agricultural_areas
ADD COLUMN IF NOT EXISTS created_by VARCHAR(36) NULL,
ADD COLUMN IF NOT EXISTS updated_by VARCHAR(36) NULL;

ALTER TABLE spouses
ADD COLUMN IF NOT EXISTS created_by VARCHAR(36) NULL,
ADD COLUMN IF NOT EXISTS updated_by VARCHAR(36) NULL;

-- Create indexes to improve query performance
CREATE INDEX IF NOT EXISTS idx_beneficiaries_national_id ON beneficiaries(national_id);
CREATE INDEX IF NOT EXISTS idx_beneficiaries_name ON beneficiaries(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_beneficiaries_decision ON beneficiaries(decision_id);
CREATE INDEX IF NOT EXISTS idx_beneficiaries_status ON beneficiaries(status);
CREATE INDEX IF NOT EXISTS idx_spouses_beneficiary ON spouses(beneficiary_id);
CREATE INDEX IF NOT EXISTS idx_decisions_number ON decisions(number);
CREATE INDEX IF NOT EXISTS idx_decisions_date ON decisions(date);
CREATE INDEX IF NOT EXISTS idx_decisions_type ON decisions(type);
CREATE INDEX IF NOT EXISTS idx_areas_name ON agricultural_areas(name);
CREATE INDEX IF NOT EXISTS idx_areas_type ON agricultural_areas(type);

-- Create a stored procedure to get beneficiary with spouse
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS GetBeneficiaryWithSpouse(IN beneficiary_id VARCHAR(36))
BEGIN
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
    WHERE b.id = beneficiary_id;
    
    -- Get spouse if exists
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
    WHERE beneficiary_id = beneficiary_id;
END //
DELIMITER ;

-- Create a stored procedure for advanced search
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS SearchBeneficiaries(
    IN p_name VARCHAR(100),
    IN p_nationalId VARCHAR(50),
    IN p_areaId VARCHAR(36),
    IN p_decisionType VARCHAR(50),
    IN p_status VARCHAR(20),
    IN p_fromDate DATE,
    IN p_toDate DATE
)
BEGIN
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
        AND (p_name IS NULL OR p_name = '' OR b.first_name LIKE CONCAT('%', p_name, '%') OR b.last_name LIKE CONCAT('%', p_name, '%'))
        AND (p_nationalId IS NULL OR p_nationalId = '' OR b.national_id LIKE CONCAT('%', p_nationalId, '%'))
        AND (p_areaId IS NULL OR p_areaId = '' OR a.id = p_areaId)
        AND (p_decisionType IS NULL OR p_decisionType = '' OR d.type = p_decisionType)
        AND (p_status IS NULL OR p_status = '' OR b.status = p_status)
        AND (p_fromDate IS NULL OR d.date >= p_fromDate)
        AND (p_toDate IS NULL OR d.date <= p_toDate)
    ORDER BY b.created_at DESC;
END //
DELIMITER ;

-- Create a trigger to update allocated_plots in agricultural_areas when a beneficiary is added
DELIMITER //
CREATE TRIGGER IF NOT EXISTS after_beneficiary_insert
AFTER INSERT ON beneficiaries
FOR EACH ROW
BEGIN
    DECLARE area_id VARCHAR(36);
    
    -- Get the area_id from the decision
    SELECT area_id INTO area_id FROM decisions WHERE id = NEW.decision_id;
    
    -- Update the allocated_plots count
    IF area_id IS NOT NULL THEN
        UPDATE agricultural_areas
        SET allocated_plots = allocated_plots + 1
        WHERE id = area_id;
    END IF;
END //
DELIMITER ;

-- Create a trigger to update allocated_plots in agricultural_areas when a beneficiary is deleted
DELIMITER //
CREATE TRIGGER IF NOT EXISTS after_beneficiary_delete
AFTER DELETE ON beneficiaries
FOR EACH ROW
BEGIN
    DECLARE area_id VARCHAR(36);
    
    -- Get the area_id from the decision
    SELECT area_id INTO area_id FROM decisions WHERE id = OLD.decision_id;
    
    -- Update the allocated_plots count
    IF area_id IS NOT NULL THEN
        UPDATE agricultural_areas
        SET allocated_plots = GREATEST(allocated_plots - 1, 0)
        WHERE id = area_i