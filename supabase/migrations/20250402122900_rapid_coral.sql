-- Create database
CREATE DATABASE IF NOT EXISTS agricultural_management;
USE agricultural_management;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'daira', 'secretariat', 'agriculture', 'survey', 'properties') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Agricultural areas table
CREATE TABLE IF NOT EXISTS agricultural_areas (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  size DECIMAL(10,2) NOT NULL,
  date DATE NOT NULL,
  google_maps_url TEXT,
  type ENUM('امتياز', 'حيازة') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Decisions table
CREATE TABLE IF NOT EXISTS decisions (
  id VARCHAR(36) PRIMARY KEY,
  number VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  type ENUM('امتياز فلاحي', 'حيازة على الملكية العقارية') NOT NULL,
  subject TEXT NOT NULL,
  area_id VARCHAR(36),
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (area_id) REFERENCES agricultural_areas(id)
);

-- District records table
CREATE TABLE IF NOT EXISTS district_records (
  id VARCHAR(36) PRIMARY KEY,
  number VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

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
  decision_id VARCHAR(36),
  district_record_id VARCHAR(36),
  plot_number VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (decision_id) REFERENCES decisions(id),
  FOREIGN KEY (district_record_id) REFERENCES district_records(id)
);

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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
);

-- CC4 records table
CREATE TABLE IF NOT EXISTS cc4_records (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  status ENUM('موجب', 'سالب') NOT NULL,
  number VARCHAR(50),
  date DATE,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
);

-- Land registry records table
CREATE TABLE IF NOT EXISTS land_registry_records (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  contract_number VARCHAR(50) NOT NULL,
  contract_date DATE NOT NULL,
  registration_date DATE NOT NULL,
  volume_number VARCHAR(50) NOT NULL,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
);

-- Resolutive contracts table
CREATE TABLE IF NOT EXISTS resolutive_contracts (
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
);

-- Document verification table
CREATE TABLE IF NOT EXISTS document_verification (
  id VARCHAR(36) PRIMARY KEY,
  beneficiary_id VARCHAR(36) NOT NULL,
  decision_subject TEXT NOT NULL,
  has_decision BOOLEAN DEFAULT FALSE,
  has_resolutive_decision BOOLEAN DEFAULT FALSE,
  has_administrative_contract BOOLEAN DEFAULT FALSE,
  has_land_registry BOOLEAN DEFAULT FALSE,
  has_resolutive_contract BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
);

-- Insert default admin user
INSERT INTO users (id, username, password, name, role)
VALUES (UUID(), 'admin', '$2a$10$your_hashed_password', 'مدير النظام', 'admin');