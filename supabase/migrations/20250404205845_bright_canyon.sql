-- Create database
CREATE DATABASE IF NOT EXISTS agricultural_management;
USE agricultural_management;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(100) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  role ENUM('admin', 'waly', 'sg', 'daira', 'secretariat', 'agriculture', 'survey', 'properties') NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  last_login DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Agricultural areas table
CREATE TABLE IF NOT EXISTS agricultural_areas (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  size DECIMAL(10,2) NOT NULL,
  date DATE NOT NULL,
  google_maps_url TEXT,
  type ENUM('امتياز', 'حيازة') NOT NULL,
  description TEXT,
  total_plots INT,
  allocated_plots INT DEFAULT 0,
  status ENUM('متاح', 'مكتمل', 'معلق') DEFAULT 'متاح',
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Decisions table
CREATE TABLE IF NOT EXISTS decisions (
  id VARCHAR(36) PRIMARY KEY,
  number VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  type ENUM('امتياز فلاحي', 'حيازة على الملكية العقارية') NOT NULL,
  subject TEXT NOT NULL,
  area_id VARCHAR(36),
  file_path VARCHAR(255),
  status ENUM('ساري', 'معدل', 'ملغى') DEFAULT 'ساري',
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (area_id) REFERENCES agricultural_areas(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Beneficiaries table
CREATE TABLE IF NOT EXISTS beneficiaries (
  id VARCHAR(36) PRIMARY KEY,
  national_id VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  birth_date DATE NOT NULL,
  birth_place VARCHAR(100) NOT NULL,
  residence_place VARCHAR(100) NOT NULL,
  father_name VARCHAR(50) NOT NULL,
  mother_name VARCHAR(50) NOT NULL,
  mother_last_name VARCHAR(50) NOT NULL,
  marital_status ENUM('متزوج', 'عازب') NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  occupation VARCHAR(100),
  education_level VARCHAR(50),
  decision_id VARCHAR(36),
  plot_number VARCHAR(50),
  plot_area DECIMAL(10,2),
  status ENUM('نشط', 'معلق', 'ملغى') DEFAULT 'نشط',
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (decision_id) REFERENCES decisions(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Spouses table
CREATE TABLE IF NOT EXISTS spouses (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  national_id VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  birth_date DATE NOT NULL,
  birth_place VARCHAR(100) NOT NULL,
  residence_place VARCHAR(100) NOT NULL,
  father_name VARCHAR(50) NOT NULL,
  mother_name VARCHAR(50) NOT NULL,
  mother_last_name VARCHAR(50) NOT NULL,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- District records table
CREATE TABLE IF NOT EXISTS district_records (
  id VARCHAR(36) PRIMARY KEY,
  number VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  subject TEXT NOT NULL,
  file_path VARCHAR(255),
  status ENUM('جديد', 'قيد المعالجة', 'مكتمل') DEFAULT 'جديد',
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- District beneficiaries table
CREATE TABLE IF NOT EXISTS district_beneficiaries (
  id VARCHAR(36) PRIMARY KEY,
  district_record_id VARCHAR(36) NOT NULL,
  beneficiary_id VARCHAR(36) NOT NULL,
  status ENUM('معالج', 'قيد المعالجة', 'مرفوض') DEFAULT 'قيد المعالجة',
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (district_record_id) REFERENCES district_records(id),
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CC4 records table
CREATE TABLE IF NOT EXISTS cc4_records (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  status ENUM('موجب', 'سالب') NOT NULL,
  number VARCHAR(50),
  date DATE,
  file_path VARCHAR(255),
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Land registry records table
CREATE TABLE IF NOT EXISTS land_registry_records (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  contract_number VARCHAR(50) NOT NULL,
  contract_date DATE NOT NULL,
  registration_date DATE NOT NULL,
  volume_number VARCHAR(50) NOT NULL,
  file_path VARCHAR(255),
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Resolutive contracts table
CREATE TABLE IF NOT EXISTS resolutive_contracts (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  contract_number VARCHAR(50) NOT NULL,
  contract_date DATE NOT NULL,
  status ENUM('مشهر', 'غير مشهر', 'قيد الاشهار') NOT NULL,
  registration_date DATE,
  volume VARCHAR(50),
  file_path VARCHAR(255),
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Document verification table
CREATE TABLE IF NOT EXISTS document_verification (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  decision_subject TEXT NOT NULL,
  verification_date DATE NOT NULL,
  has_decision BOOLEAN DEFAULT FALSE,
  has_resolutive_decision BOOLEAN DEFAULT FALSE,
  has_administrative_contract BOOLEAN DEFAULT FALSE,
  has_land_registry BOOLEAN DEFAULT FALSE,
  has_resolutive_contract BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Decision modifications table
CREATE TABLE IF NOT EXISTS decision_modifications (
  id VARCHAR(36) PRIMARY KEY,
  decision_number VARCHAR(50) NOT NULL,
  decision_date DATE NOT NULL,
  beneficiary_id VARCHAR(36) NOT NULL,
  meeting_record_number VARCHAR(50) NOT NULL,
  meeting_record_date DATE NOT NULL,
  modification_reason TEXT NOT NULL,
  file_path VARCHAR(255),
  status ENUM('معلق', 'مقبول', 'مرفوض') DEFAULT 'معلق',
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Decision cancellations table
CREATE TABLE IF NOT EXISTS decision_cancellations (
  id VARCHAR(36) PRIMARY KEY,
  decision_number VARCHAR(50) NOT NULL,
  decision_date DATE NOT NULL,
  beneficiary_id VARCHAR(36) NOT NULL,
  meeting_record_number VARCHAR(50) NOT NULL,
  meeting_record_date DATE NOT NULL,
  cancellation_reason TEXT NOT NULL,
  file_path VARCHAR(255),
  status ENUM('معلق', 'مقبول', 'مرفوض') DEFAULT 'معلق',
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Resolutive condition removals table
CREATE TABLE IF NOT EXISTS resolutive_condition_removals (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  decision_number VARCHAR(50) NOT NULL,
  decision_date DATE NOT NULL,
  removal_number VARCHAR(50) NOT NULL,
  removal_date DATE NOT NULL,
  removal_decision_subject TEXT NOT NULL,
  meeting_record_number VARCHAR(50) NOT NULL,
  meeting_record_date DATE NOT NULL,
  status ENUM('معلق', 'مقبول', 'مرفوض') DEFAULT 'معلق',
  notes TEXT,
  file_path VARCHAR(255),
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- State property land registry table
CREATE TABLE IF NOT EXISTS state_property_land_registry (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  contract_number VARCHAR(50) NOT NULL,
  contract_date DATE NOT NULL,
  registration_date DATE NOT NULL,
  volume_number VARCHAR(50) NOT NULL,
  notes TEXT,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- State property resolutive contracts table
CREATE TABLE IF NOT EXISTS state_property_resolutive_contracts (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  contract_number VARCHAR(50) NOT NULL,
  contract_date DATE NOT NULL,
  status ENUM('مشهر', 'غير مشهر', 'قيد الاشهار') NOT NULL,
  registration_date DATE,
  volume VARCHAR(50),
  notes TEXT,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create indexes
CREATE INDEX idx_areas_name ON agricultural_areas(name);
CREATE INDEX idx_areas_type ON agricultural_areas(type);
CREATE INDEX idx_areas_status ON agricultural_areas(status);
CREATE INDEX idx_decisions_number ON decisions(number);
CREATE INDEX idx_decisions_date ON decisions(date);
CREATE INDEX idx_decisions_type ON decisions(type);
CREATE INDEX idx_decisions_status ON decisions(status);
CREATE INDEX idx_beneficiaries_national_id ON beneficiaries(national_id);
CREATE INDEX idx_beneficiaries_name ON beneficiaries(first_name, last_name);
CREATE INDEX idx_beneficiaries_decision ON beneficiaries(decision_id);
CREATE INDEX idx_beneficiaries_status ON beneficiaries(status);
CREATE INDEX idx_spouses_beneficiary ON spouses(beneficiary_id);
CREATE INDEX idx_district_records_number ON district_records(number);
CREATE INDEX idx_district_records_date ON district_records(date);
CREATE INDEX idx_district_records_status ON district_records(status);
CREATE INDEX idx_district_beneficiaries_record ON district_beneficiaries(district_record_id);
CREATE INDEX idx_district_beneficiaries_beneficiary ON district_beneficiaries(beneficiary_id);
CREATE INDEX idx_cc4_beneficiary ON cc4_records(beneficiary_id);
CREATE INDEX idx_cc4_status ON cc4_records(status);
CREATE INDEX idx_land_registry_beneficiary ON land_registry_records(beneficiary_id);
CREATE INDEX idx_land_registry_contract ON land_registry_records(contract_number);
CREATE INDEX idx_resolutive_contracts_beneficiary ON resolutive_contracts(beneficiary_id);
CREATE INDEX idx_resolutive_contracts_status ON resolutive_contracts(status);
CREATE INDEX idx_document_verification_beneficiary ON document_verification(beneficiary_id);
CREATE INDEX idx_decision_modifications_beneficiary ON decision_modifications(beneficiary_id);
CREATE INDEX idx_decision_modifications_status ON decision_modifications(status);
CREATE INDEX idx_decision_cancellations_beneficiary ON decision_cancellations(beneficiary_id);
CREATE INDEX idx_decision_cancellations_status ON decision_cancellations(status);
CREATE INDEX idx_resolutive_condition_beneficiary ON resolutive_condition_removals(beneficiary_id);
CREATE INDEX idx_resolutive_condition_status ON resolutive_condition_removals(status);
CREATE INDEX idx_state_land_registry_beneficiary ON state_property_land_registry(beneficiary_id);
CREATE INDEX idx_state_resolutive_beneficiary ON state_property_resolutive_contracts(beneficiary_id);