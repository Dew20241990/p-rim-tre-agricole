-- Create state_property_land_registry table
CREATE TABLE IF NOT EXISTS state_property_land_registry (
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

-- Create state_property_resolutive_contracts table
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
);

-- Create indexes
CREATE INDEX idx_land_registry_beneficiary ON state_property_land_registry(beneficiary_id);
CREATE INDEX idx_resolutive_contracts_beneficiary ON state_property_resolutive_contracts(beneficiary_id);
CREATE INDEX idx_land_registry_contract_number ON state_property_land_registry(contract_number);
CREATE INDEX idx_resolutive_contracts_contract_number ON state_property_resolutive_contracts(contract_number);
CREATE INDEX idx_resolutive_contracts_status ON state_property_resolutive_contracts(status);