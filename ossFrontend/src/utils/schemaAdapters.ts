/**
 * Schema Adapters
 * 
 * Utility functions to convert between database schema format
 * and UI-friendly format for the OSS Quality Assessment Tool
 */

import type {
  QualityModel,
  Characteristic,
  SubCharacteristic,
  User,
} from "../types";

/**
 * Converts a QualityModel from database format to UI format
 * Ensures both database fields and UI alias fields are populated
 */
export function adaptModelForUI(model: Partial<QualityModel>): QualityModel {
  return {
    // Database schema fields
    quality_model_id: model.quality_model_id || model.id || "",
    model_name: model.model_name || model.name || "",
    description: model.description,
    version: model.version || "1.0",
    author_id: model.author_id || 1,
    creation_date: model.creation_date || new Date(),
    last_modified_date: model.last_modified_date || new Date(),
    is_public: model.is_public ?? false,
    status: model.status || "draft",

    // UI alias fields
    id: model.id || model.quality_model_id || "",
    name: model.name || model.model_name || "",
    characteristics: model.characteristics || [],
    totalMeasures: model.totalMeasures,
    featured: model.featured,
    author: model.author,
    createdDate: model.createdDate || model.creation_date,
    lastModified: model.lastModified || model.last_modified_date,
    isCustom: model.isCustom,
    createdBy: model.createdBy,
    createdAt: model.createdAt,
  };
}

/**
 * Converts a QualityModel from UI format to database format
 * Prepares model for database insertion/update
 */
export function adaptModelForDB(
  model: Partial<QualityModel>,
  authorId: number
): Partial<QualityModel> {
  return {
    quality_model_id: model.quality_model_id || model.id,
    model_name: model.model_name || model.name,
    description: model.description,
    version: model.version,
    author_id: authorId,
    creation_date: model.creation_date || new Date(),
    last_modified_date: new Date(),
    is_public: model.is_public ?? false,
    status: model.status || "draft",
  };
}

/**
 * Adapts a Characteristic for UI display
 */
export function adaptCharacteristicForUI(
  char: Partial<Characteristic>
): Characteristic {
  return {
    // Database fields
    characteristic_id: char.characteristic_id || char.id || "",
    parent_model_id: char.parent_model_id || "",
    name: char.name || "",
    description: char.description,
    weight: char.weight,
    standard_char_id: char.standard_char_id,
    display_order: char.display_order,

    // UI alias fields
    id: char.id || char.characteristic_id || "",
    subCharacteristics: char.subCharacteristics,
    measures: char.measures,
    evaluationMethod: char.evaluationMethod,
    source: char.source,
  };
}

/**
 * Adapts a SubCharacteristic for UI display
 */
export function adaptSubCharacteristicForUI(
  subChar: Partial<SubCharacteristic>
): SubCharacteristic {
  return {
    // Database fields
    subcharacteristic_id: subChar.subcharacteristic_id || subChar.id || "",
    parent_characteristic_id: subChar.parent_characteristic_id || "",
    name: subChar.name || "",
    description: subChar.description,
    weight: subChar.weight || 0,
    standard_char_id: subChar.standard_char_id,
    display_order: subChar.display_order,

    // UI alias fields
    id: subChar.id || subChar.subcharacteristic_id || "",
    measures: subChar.measures,
    source: subChar.source,
  };
}

/**
 * Generates a unique ID for new entities
 */
export function generateId(prefix: string = ""): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 9);
  return prefix ? `${prefix}-${timestamp}-${randomStr}` : `${timestamp}-${randomStr}`;
}

/**
 * Validates model status
 */
export function isValidStatus(
  status: string
): status is "draft" | "published" | "archived" {
  return ["draft", "published", "archived"].includes(status);
}

/**
 * Validates user role
 */
export function isValidRole(
  role: string
): role is "Admin" | "Expert" | "User" {
  return ["Admin", "Expert", "User"].includes(role);
}

/**
 * Validates permission level
 */
export function isValidPermission(
  permission: string
): permission is "view" | "edit" | "admin" {
  return ["view", "edit", "admin"].includes(permission);
}

/**
 * Calculates total measures in a model
 */
export function calculateTotalMeasures(model: QualityModel): number {
  let total = 0;
  
  if (model.characteristics) {
    for (const char of model.characteristics) {
      // Count measures at characteristic level
      if (char.measures) {
        total += char.measures.length;
      }
      
      // Count measures at sub-characteristic level
      if (char.subCharacteristics) {
        for (const subChar of char.subCharacteristics) {
          if (subChar.measures) {
            total += subChar.measures.length;
          }
        }
      }
    }
  }
  
  return total;
}
