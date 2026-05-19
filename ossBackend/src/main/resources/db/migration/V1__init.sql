CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('Admin', 'Expert', 'User')),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

CREATE TABLE quality_model (
  quality_model_id VARCHAR(50) PRIMARY KEY,
  model_name VARCHAR(100) NOT NULL,
  description TEXT CHECK (length(description) <= 500),
  version VARCHAR(20) NOT NULL,
  author_id INTEGER NOT NULL,
  creation_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_modified_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_public BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(20) NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'draft'
);

CREATE TABLE model_version (
  version_id SERIAL PRIMARY KEY,
  quality_model_id VARCHAR(50) NOT NULL,
  version VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by INTEGER NOT NULL,
  change_notes TEXT,
  model_snapshot JSONB NOT NULL
);

CREATE TABLE model_sharing (
  sharing_id SERIAL PRIMARY KEY,
  quality_model_id VARCHAR(50) NOT NULL,
  shared_with_user_id INTEGER NOT NULL,
  permission_level VARCHAR(20) NOT NULL CHECK (permission_level IN ('view', 'edit', 'admin')),
  shared_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  shared_by INTEGER NOT NULL
);

CREATE TABLE standard_characteristic (
  standard_char_id VARCHAR(50) PRIMARY KEY,
  parent_standard_char_id VARCHAR(50),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  standard_name VARCHAR(100) NOT NULL,
  standard_version VARCHAR(20),
  is_active BOOLEAN NOT NULL DEFAULT true,
  characteristic_level VARCHAR(20) CHECK (characteristic_level IN ('characteristic', 'sub-characteristic'))
);

CREATE TABLE quality_characteristic (
  characteristic_id VARCHAR(50) PRIMARY KEY,
  parent_model_id VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  weight DECIMAL(5,2) CHECK (weight >= 0 AND weight <= 100),
  standard_char_id VARCHAR(50),
  display_order INTEGER
);

CREATE TABLE quality_subcharacteristic (
  subcharacteristic_id VARCHAR(50) PRIMARY KEY,
  parent_characteristic_id VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  weight DECIMAL(5,2) NOT NULL CHECK (weight >= 0 AND weight <= 100),
  standard_char_id VARCHAR(50),
  display_order INTEGER
);

CREATE TABLE information_need (
  information_need_id VARCHAR(50) PRIMARY KEY,
  viewpoint TEXT NOT NULL,
  quality_requirement TEXT NOT NULL,
  description TEXT,
  expected_output_type VARCHAR(50)
);

CREATE TABLE measurable_concept (
  measurable_concept_id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  definition TEXT,
  information_need_id VARCHAR(50) NOT NULL,
  parent_model_id VARCHAR(50) NOT NULL,
  oss_aspect_id VARCHAR(10)
);

CREATE TABLE oss_aspect (
  oss_aspect_id VARCHAR(10) PRIMARY KEY,
  aspect_name VARCHAR(100),
  description TEXT,
  weight DECIMAL(3,2),
  code_based BOOLEAN
);

CREATE TABLE entity (
  entity_id VARCHAR(50) PRIMARY KEY,
  entity_type VARCHAR(50) NOT NULL,
  entity_name VARCHAR(100) NOT NULL,
  description TEXT,
  data_source TEXT,
  associated_characteristic_id VARCHAR(50) NOT NULL
);

CREATE TABLE entity_measurable_relation (
  relation_id SERIAL PRIMARY KEY,
  entity_id VARCHAR(50) NOT NULL,
  measurable_concept_id VARCHAR(50) NOT NULL,
  relation_type VARCHAR(50)
);

CREATE TABLE measure (
  measure_id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  definition TEXT
);

CREATE TABLE measure_measurable (
  relation_id SERIAL PRIMARY KEY,
  measure_id VARCHAR(50) NOT NULL,
  measurable_concept_id VARCHAR(50) NOT NULL
);

CREATE TABLE relation_impact (
  impact_id VARCHAR(50) PRIMARY KEY,
  source_measurable_id VARCHAR(50) NOT NULL,
  target_subchar_id VARCHAR(50) NOT NULL,
  impact_value VARCHAR(10) NOT NULL CHECK (impact_value IN ('+', '-', '0', '++', '--')),
  rationale TEXT
);

CREATE INDEX idx_model_author ON quality_model (author_id);
CREATE INDEX idx_model_status ON quality_model (status);
CREATE UNIQUE INDEX ux_model_sharing_model_user ON model_sharing (quality_model_id, shared_with_user_id);
CREATE INDEX idx_quality_char_model ON quality_characteristic (parent_model_id);
CREATE INDEX idx_quality_subchar_parent ON quality_subcharacteristic (parent_characteristic_id);
CREATE INDEX idx_measurable_model ON measurable_concept (parent_model_id);
CREATE UNIQUE INDEX ux_entity_measurable_relation_entity_concept ON entity_measurable_relation (entity_id, measurable_concept_id);
CREATE UNIQUE INDEX ux_measure_measure_id ON measure (measure_id);
CREATE UNIQUE INDEX ux_measure_measurable_measure_concept ON measure_measurable (measure_id, measurable_concept_id);

ALTER TABLE quality_model
  ADD FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE CASCADE;

ALTER TABLE entity
  ADD FOREIGN KEY (associated_characteristic_id) REFERENCES quality_characteristic (characteristic_id);

ALTER TABLE model_version
  ADD FOREIGN KEY (quality_model_id) REFERENCES quality_model (quality_model_id) ON DELETE CASCADE;

ALTER TABLE model_version
  ADD FOREIGN KEY (created_by) REFERENCES users (id);

ALTER TABLE model_sharing
  ADD FOREIGN KEY (quality_model_id) REFERENCES quality_model (quality_model_id) ON DELETE CASCADE;

ALTER TABLE model_sharing
  ADD FOREIGN KEY (shared_with_user_id) REFERENCES users (id) ON DELETE CASCADE;

ALTER TABLE model_sharing
  ADD FOREIGN KEY (shared_by) REFERENCES users (id);

ALTER TABLE standard_characteristic
  ADD FOREIGN KEY (parent_standard_char_id) REFERENCES standard_characteristic (standard_char_id) ON DELETE CASCADE;

ALTER TABLE quality_characteristic
  ADD FOREIGN KEY (parent_model_id) REFERENCES quality_model (quality_model_id) ON DELETE CASCADE;

ALTER TABLE quality_characteristic
  ADD FOREIGN KEY (standard_char_id) REFERENCES standard_characteristic (standard_char_id) ON DELETE SET NULL;

ALTER TABLE quality_subcharacteristic
  ADD FOREIGN KEY (parent_characteristic_id) REFERENCES quality_characteristic (characteristic_id) ON DELETE CASCADE;

ALTER TABLE quality_subcharacteristic
  ADD FOREIGN KEY (standard_char_id) REFERENCES standard_characteristic (standard_char_id) ON DELETE SET NULL;

ALTER TABLE measurable_concept
  ADD FOREIGN KEY (information_need_id) REFERENCES information_need (information_need_id) ON DELETE CASCADE;

ALTER TABLE measurable_concept
  ADD FOREIGN KEY (parent_model_id) REFERENCES quality_model (quality_model_id) ON DELETE CASCADE;

ALTER TABLE entity_measurable_relation
  ADD FOREIGN KEY (entity_id) REFERENCES entity (entity_id) ON DELETE CASCADE;

ALTER TABLE entity_measurable_relation
  ADD FOREIGN KEY (measurable_concept_id) REFERENCES measurable_concept (measurable_concept_id) ON DELETE CASCADE;

ALTER TABLE measurable_concept
  ADD FOREIGN KEY (oss_aspect_id) REFERENCES oss_aspect (oss_aspect_id);

ALTER TABLE measure_measurable
  ADD FOREIGN KEY (measure_id) REFERENCES measure (measure_id) ON DELETE CASCADE;

ALTER TABLE measure_measurable
  ADD FOREIGN KEY (measurable_concept_id) REFERENCES measurable_concept (measurable_concept_id) ON DELETE CASCADE;

ALTER TABLE relation_impact
  ADD FOREIGN KEY (source_measurable_id) REFERENCES measurable_concept (measurable_concept_id) ON DELETE CASCADE;

ALTER TABLE relation_impact
  ADD FOREIGN KEY (target_subchar_id) REFERENCES quality_subcharacteristic (subcharacteristic_id) ON DELETE CASCADE;
