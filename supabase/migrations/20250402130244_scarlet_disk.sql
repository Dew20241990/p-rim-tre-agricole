-- Create agricultural areas table
CREATE TABLE IF NOT EXISTS agricultural_areas (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  size DECIMAL(10,2) NOT NULL,
  date DATE NOT NULL,
  google_maps_url TEXT,
  type ENUM('امتياز', 'حيازة') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create decisions table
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create beneficiaries table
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
  plot_number VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (decision_id) REFERENCES decisions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create decision_modifications table
CREATE TABLE IF NOT EXISTS decision_modifications (
  id VARCHAR(36) PRIMARY KEY,
  decision_number VARCHAR(50) NOT NULL,
  decision_date DATE NOT NULL,
  beneficiary_id VARCHAR(36) NOT NULL,
  meeting_record_number VARCHAR(50) NOT NULL,
  meeting_record_date DATE NOT NULL,
  modification_reason TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create decision_cancellations table
CREATE TABLE IF NOT EXISTS decision_cancellations (
  id VARCHAR(36) PRIMARY KEY,
  decision_number VARCHAR(50) NOT NULL,
  decision_date DATE NOT NULL,
  beneficiary_id VARCHAR(36) NOT NULL,
  meeting_record_number VARCHAR(50) NOT NULL,
  meeting_record_date DATE NOT NULL,
  cancellation_reason TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create indexes
CREATE INDEX idx_decision_modifications_beneficiary ON decision_modifications(beneficiary_id);
CREATE INDEX idx_decision_cancellations_beneficiary ON decision_cancellations(beneficiary_id);
CREATE INDEX idx_decision_modifications_number ON decision_modifications(decision_number);
CREATE INDEX idx_decision_cancellations_number ON decision_cancellations(decision_number);
CREATE INDEX idx_beneficiaries_decision ON beneficiaries(decision_id);
CREATE INDEX idx_decisions_area ON decisions(area_id);