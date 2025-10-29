-- Create document_verification table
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

-- Create indexes
CREATE INDEX idx_document_verification_beneficiary ON document_verification(beneficiary_id);