// Type definitions for the OSS Quality Assessment Tool

// ============================================================
// DATABASE SCHEMA TYPES (Specification Layer)
// ============================================================

// User Management
export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: 'Admin' | 'Expert' | 'User';
  created_at: Date;
  last_login?: Date;
}

// Quality Model (main container)
export interface QualityModel {
  quality_model_id: string;
  model_name: string;
  description?: string;
  version: string;
  author_id: number;
  creation_date: Date;
  last_modified_date: Date;
  is_public: boolean;
  status: 'draft' | 'published' | 'archived';
  
  // Virtual fields for UI (not in DB)
  id?: string; // Alias for quality_model_id
  name?: string; // Alias for model_name
  characteristics?: Characteristic[];
  totalMeasures?: number;
  featured?: boolean;
  author?: string; // User's name for display
  createdDate?: Date; // Alias for creation_date
  lastModified?: Date; // Alias for last_modified_date
  isCustom?: boolean;
  createdBy?: string;
  createdAt?: Date;
  purpose?: string;
  scope?: string;
  informationNeed?: InformationNeed;
  ossAspects?: OssAspectWeight[];
  measurableConcepts?: ExtendedMeasurableConcept[];
  impacts?: RelationImpact[];
}

// Model Version History
export interface ModelVersion {
  version_id: number;
  quality_model_id: string;
  version: string;
  created_at: Date;
  created_by: number;
  change_notes?: string;
  model_snapshot: any; // JSONB
}

// Model Sharing/Permissions
export interface ModelSharing {
  sharing_id: number;
  quality_model_id: string;
  shared_with_user_id: number;
  permission_level: 'view' | 'edit' | 'admin';
  shared_at: Date;
  shared_by: number;
}

// ISO 25010 and other standard characteristics
export interface StandardCharacteristic {
  standard_char_id: string;
  parent_standard_char_id?: string;
  name: string;
  description?: string;
  standard_name: string;
  standard_version?: string;
  is_active: boolean;
  characteristic_level?: 'characteristic' | 'sub-characteristic';
}

// Quality Characteristics (top-level)
export interface Characteristic {
  characteristic_id: string;
  parent_model_id: string;
  name: string;
  description?: string;
  weight?: number;
  standard_char_id?: string;
  display_order?: number;
  
  // Virtual fields for UI (not in DB)
  id?: string; // Alias for characteristic_id
  subCharacteristics?: SubCharacteristic[];
  measures?: Measure[];
  evaluationMethod?: EvaluationMethod;
  source?: 'custom' | 'iso25010' | 'openbrr' | 'qsos';
}

// Quality Sub-characteristics
export interface SubCharacteristic {
  subcharacteristic_id: string;
  parent_characteristic_id: string;
  name: string;
  description?: string;
  weight: number;
  standard_char_id?: string;
  display_order?: number;
  
  // Virtual fields for UI (not in DB)
  id?: string; // Alias for subcharacteristic_id
  measures?: Measure[];
  source?: 'custom' | 'iso25010' | 'openbrr' | 'qsos';
}

// Information Need (stakeholder requirements)
export interface InformationNeed {
  information_need_id: string;
  viewpoint: string;
  quality_requirement: string;
  description?: string;
  expected_output_type?: string;
}

// Measurable Concept (bridge between characteristics and measures)
export interface MeasurableConcept {
  measurable_concept_id: string;
  name: string;
  definition?: string;
  information_need_id: string;
  parent_model_id: string;
  oss_aspect_id?: string;
}

// Entity (concrete/abstract objects to be measured)
export interface Entity {
  entity_id: string;
  entity_type: string;
  entity_name: string;
  description?: string;
  data_source?: string;
  parent_model_id?: string;
  associated_characteristic_id: string;
}

// Entity-Measurable Concept Relationship
export interface EntityMeasurableRelation {
  relation_id: number;
  entity_id: string;
  measurable_concept_id: string;
  relation_type?: string;
}

// Impact Relation between Measurable Concepts and Sub-characteristics
export interface RelationImpact {
  impact_id: string;
  source_measurable_id: string;
  target_subchar_id: string;
  impact_value: '+' | '-' | '0' | '++' | '--';
  rationale?: string;
}

export interface OssAspectWeight {
  oss_aspect_id: string;
  aspect_name: string;
  weight?: number;
  code_based?: boolean;
}

export interface ExtendedMeasure extends Measure {
  measure_id?: string;
}

export interface ExtendedMeasurableConcept extends MeasurableConcept {
  oss_aspect?: 'code-based' | 'community-based';
  measures?: ExtendedMeasure[];
  entities?: Entity[];
}

// ============================================================
// MEASUREMENT LAYER TYPES (for UI, not yet in DB schema)
// ============================================================

export interface Measure {
  id: string;
  name: string;
  description: string;
  weight: number;
  unit?: string;
  type?: 'quantitative' | 'qualitative' | 'binary';
  calculationMethod?: string;
  dataSource?: DataSource;
  scale?: Scale;
  threshold?: Threshold;
}

export interface EvaluationMethod {
  id: string;
  type: 'automated' | 'manual' | 'hybrid';
  procedure?: string;
  tools?: string[];
}

export interface DataSource {
  id: string;
  type: 'repository' | 'documentation' | 'community' | 'manual';
  location?: string;
  apiEndpoint?: string;
}

export interface Scale {
  id: string;
  type: 'numeric' | 'ordinal' | 'nominal';
  minValue?: number;
  maxValue?: number;
  labels?: string[];
}

export interface Threshold {
  id: string;
  value: number;
  condition: 'greater_than' | 'less_than' | 'equals' | 'range';
  interpretation?: string;
}

export interface OSSProject {
  id: string;
  name: string;
  repository: string;
  description?: string;
  language?: string;
  stars?: number;
  forks?: number;
}

export interface AssessmentResult {
  projectId: string;
  modelId: string;
  overallScore: number;
  categoryScores: CategoryScore[];
  metricValues: MetricValue[];
  timestamp: Date;
}

export interface CategoryScore {
  categoryId: string;
  categoryName: string;
  score: number;
  weightedScore: number;
}

export interface MetricValue {
  metricId: string;
  metricName: string;
  categoryId: string;
  value: number;
  normalizedValue: number;
  weight: number;
}

// Legacy type aliases for backward compatibility
export type ModelCategory = Characteristic;
export type Metric = Measure;
export type SubCriterion = SubCharacteristic;
