-- Create database
CREATE DATABASE IF NOT EXISTS agricultural_management;
USE agricultural_management;

-- Users table
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('admin','waly','sg','daira','secretariat','agriculture','survey','properties') COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `is_archived` tinyint(1) DEFAULT '0',
  `email_verified` tinyint(1) DEFAULT '0',
  `phone_verified` tinyint(1) DEFAULT '0',
  `reset_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token_expires` datetime DEFAULT NULL,
  `last_login` datetime DEFAULT NULL,
  `failed_login_attempts` int(11) DEFAULT '0',
  `lockout_until` datetime DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  CONSTRAINT `users_ibfk_2` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default users
INSERT INTO `users` (`id`, `username`, `password`, `name`, `email`, `phone`, `role`, `is_active`, `is_archived`, `email_verified`, `phone_verified`, `reset_token`, `reset_token_expires`, `last_login`, `failed_login_attempts`, `lockout_until`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 'admin', 'admin123', 'مدير النظام', 'admin@example.com', NULL, 'admin', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38'),
(2, 'waly', 'admin123', 'الوالي', 'waly@example.com', NULL, 'waly', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38'),
(3, 'sg', 'admin123', 'الأمين العام', 'sg@example.com', NULL, 'sg', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38'),
(4, 'daira', 'admin123', 'مدير الدائرة', 'daira@example.com', NULL, 'daira', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38'),
(5, 'secretariat', 'admin123', 'مدير الأمانة العامة', 'secretariat@example.com', NULL, 'secretariat', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38'),
(6, 'agriculture', 'admin123', 'مدير الفلاحة', 'agriculture@example.com', NULL, 'agriculture', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38'),
(7, 'survey', 'admin123', 'مدير مسح الأراضي', 'survey@example.com', NULL, 'survey', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38'),
(8, 'properties', 'admin123', 'مدير أملاك الدولة', 'properties@example.com', NULL, 'properties', 1, 0, 1, 0, NULL, NULL, NULL, 0, NULL, NULL, NULL, '2025-03-07 19:20:38', '2025-03-07 19:20:38');

-- Agricultural areas table
CREATE TABLE agricultural_areas (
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
CREATE TABLE decisions (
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
CREATE TABLE district_records (
  id VARCHAR(36) PRIMARY KEY,
  number VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Beneficiaries table
CREATE TABLE beneficiaries (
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
CREATE TABLE spouses (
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
CREATE TABLE cc4_records (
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
CREATE TABLE land_registry_records (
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
CREATE TABLE resolutive_contracts (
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
CREATE TABLE document_verification (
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