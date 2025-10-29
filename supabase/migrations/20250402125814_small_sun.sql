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