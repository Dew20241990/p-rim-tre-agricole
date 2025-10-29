/*
  # State Properties Schema Update

  1. New Tables
    - `state_property_land_registry`
      - `id` (uuid, primary key)
      - `beneficiary_id` (uuid, foreign key)
      - `contract_number` (text)
      - `contract_date` (date)
      - `registration_date` (date)
      - `volume_number` (text)
      - `file_path` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `state_property_resolutive_contracts`
      - `id` (uuid, primary key)
      - `beneficiary_id` (uuid, foreign key)
      - `contract_number` (text)
      - `contract_date` (date)
      - `status` (enum: مشهر, غير مشهر, قيد الاشهار)
      - `registration_date` (date, nullable)
      - `volume` (text, nullable)
      - `notes` (text, nullable)
      - `file_path` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
*/

-- Create state_property_land_registry table
CREATE TABLE IF NOT EXISTS state_property_land_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  beneficiary_id uuid NOT NULL REFERENCES beneficiaries(id),
  contract_number text NOT NULL,
  contract_date date NOT NULL,
  registration_date date NOT NULL,
  volume_number text NOT NULL,
  file_path text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create state_property_resolutive_contracts table
CREATE TABLE IF NOT EXISTS state_property_resolutive_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  beneficiary_id uuid NOT NULL REFERENCES beneficiaries(id),
  contract_number text NOT NULL,
  contract_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('مشهر', 'غير مشهر', 'قيد الاشهار')),
  registration_date date,
  volume text,
  notes text,
  file_path text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE state_property_land_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE state_property_resolutive_contracts ENABLE ROW LEVEL SECURITY;

-- Create policies for state_property_land_registry
CREATE POLICY "Users can view land registry records"
  ON state_property_land_registry
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Properties department can manage land registry records"
  ON state_property_land_registry
  FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'properties');

-- Create policies for state_property_resolutive_contracts
CREATE POLICY "Users can view resolutive contracts"
  ON state_property_resolutive_contracts
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Properties department can manage resolutive contracts"
  ON state_property_resolutive_contracts
  FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'properties');

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_land_registry_beneficiary ON state_property_land_registry(beneficiary_id);
CREATE INDEX IF NOT EXISTS idx_resolutive_contracts_beneficiary ON state_property_resolutive_contracts(beneficiary_id);
CREATE INDEX IF NOT EXISTS idx_land_registry_contract_number ON state_property_land_registry(contract_number);
CREATE INDEX IF NOT EXISTS idx_resolutive_contracts_contract_number ON state_property_resolutive_contracts(contract_number);
CREATE INDEX IF NOT EXISTS idx_resolutive_contracts_status ON state_property_resolutive_contracts(status);