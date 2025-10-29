/*
  # Decisions Schema Update

  1. New Tables
    - `decision_modifications`
      - `id` (uuid, primary key)
      - `decision_number` (text)
      - `decision_date` (date)
      - `beneficiary_id` (uuid, foreign key)
      - `meeting_record_number` (text)
      - `meeting_record_date` (date)
      - `modification_reason` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `decision_cancellations`
      - `id` (uuid, primary key)
      - `decision_number` (text)
      - `decision_date` (date)
      - `beneficiary_id` (uuid, foreign key)
      - `meeting_record_number` (text)
      - `meeting_record_date` (date)
      - `cancellation_reason` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
*/

-- Create decision_modifications table
CREATE TABLE IF NOT EXISTS decision_modifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_number text NOT NULL,
  decision_date date NOT NULL,
  beneficiary_id uuid NOT NULL REFERENCES beneficiaries(id),
  meeting_record_number text NOT NULL,
  meeting_record_date date NOT NULL,
  modification_reason text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create decision_cancellations table
CREATE TABLE IF NOT EXISTS decision_cancellations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_number text NOT NULL,
  decision_date date NOT NULL,
  beneficiary_id uuid NOT NULL REFERENCES beneficiaries(id),
  meeting_record_number text NOT NULL,
  meeting_record_date date NOT NULL,
  cancellation_reason text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE decision_modifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE decision_cancellations ENABLE ROW LEVEL SECURITY;

-- Create policies for decision_modifications
CREATE POLICY "Users can view decision modifications"
  ON decision_modifications
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Agriculture department can manage decision modifications"
  ON decision_modifications
  FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'agriculture');

-- Create policies for decision_cancellations
CREATE POLICY "Users can view decision cancellations"
  ON decision_cancellations
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Agriculture department can manage decision cancellations"
  ON decision_cancellations
  FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'agriculture');

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_decision_modifications_beneficiary ON decision_modifications(beneficiary_id);
CREATE INDEX IF NOT EXISTS idx_decision_cancellations_beneficiary ON decision_cancellations(beneficiary_id);
CREATE INDEX IF NOT EXISTS idx_decision_modifications_number ON decision_modifications(decision_number);
CREATE INDEX IF NOT EXISTS idx_decision_cancellations_number ON decision_cancellations(decision_number);