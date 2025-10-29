-- Create district records table with improved schema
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

-- Create district beneficiaries table for many-to-many relationship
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

-- Create indexes
CREATE INDEX idx_district_records_number ON district_records(number);
CREATE INDEX idx_district_records_date ON district_records(date);
CREATE INDEX idx_district_records_status ON district_records(status);
CREATE INDEX idx_district_beneficiaries_record ON district_beneficiaries(district_record_id);
CREATE INDEX idx_district_beneficiaries_beneficiary ON district_beneficiaries(beneficiary_id);
CREATE INDEX idx_district_beneficiaries_status ON district_beneficiaries(status);