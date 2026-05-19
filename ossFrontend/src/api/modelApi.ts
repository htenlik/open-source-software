import { apiClient } from "./apiClient";
import { Characteristic, QualityModel, SubCharacteristic } from "../types";

type BackendSubcharacteristic = {
  subcharacteristicId: string;
  name: string;
  description?: string;
  weight: number;
  standardCharId?: string;
  displayOrder?: number;
};

type BackendCharacteristic = {
  characteristicId: string;
  name: string;
  description?: string;
  weight?: number;
  standardCharId?: string;
  displayOrder?: number;
  subcharacteristics?: BackendSubcharacteristic[];
};

type BackendQualityModel = {
  qualityModelId: string;
  modelName: string;
  description?: string;
  version: string;
  authorId: number;
  creationDate: string;
  lastModifiedDate: string;
  isPublic: boolean;
  status: "draft" | "published" | "archived";
  characteristics?: BackendCharacteristic[];
};

type FullModelRequest = {
  qualityModelId: string;
  modelName: string;
  description?: string;
  version: string;
  authorId: number;
  isPublic: boolean;
  status: "draft" | "published" | "archived";
  characteristics: Array<{
    characteristicId: string;
    name: string;
    description?: string;
    weight?: number;
    displayOrder?: number;
    subcharacteristics: Array<{
      subcharacteristicId: string;
      name: string;
      description?: string;
      weight: number;
      displayOrder?: number;
    }>;
  }>;
};

export async function getMyModels(userId: string): Promise<QualityModel[]> {
  const models = await apiClient<BackendQualityModel[]>(`/my-models/${userId}`);
  return models.map(toFrontendModel);
}

export async function createFullModel(model: QualityModel, authorId: string): Promise<void> {
  await apiClient<{ message: string; qualityModelId: string }>("/models-full", {
    method: "POST",
    body: toFullModelRequest(model, Number(authorId)),
  });
}

export async function updateFullModel(model: QualityModel, authorId: string): Promise<void> {
  await apiClient<{ message: string; qualityModelId: string }>(`/models-full/${model.quality_model_id || model.id}`, {
    method: "PUT",
    body: toFullModelRequest(model, Number(authorId)),
  });
}

export async function deleteModel(modelId: string): Promise<void> {
  await apiClient<void>(`/models/${modelId}`, { method: "DELETE" });
}

export function toFrontendModel(model: BackendQualityModel): QualityModel {
  const characteristics = (model.characteristics ?? []).map(toFrontendCharacteristic);
  const totalMeasures = characteristics.reduce(
    (total, characteristic) =>
      total +
      (characteristic.measures?.length ?? 0) +
      (characteristic.subCharacteristics?.reduce(
        (subTotal, sub) => subTotal + (sub.measures?.length ?? 0),
        0
      ) ?? 0),
    0
  );

  return {
    quality_model_id: model.qualityModelId,
    model_name: model.modelName,
    description: model.description ?? "",
    version: model.version,
    author_id: model.authorId,
    creation_date: new Date(model.creationDate),
    last_modified_date: new Date(model.lastModifiedDate),
    is_public: model.isPublic,
    status: model.status,
    id: model.qualityModelId,
    name: model.modelName,
    characteristics,
    totalMeasures,
    author: `User ${model.authorId}`,
    createdDate: new Date(model.creationDate),
    lastModified: new Date(model.lastModifiedDate),
    isCustom: true,
    createdBy: String(model.authorId),
    createdAt: new Date(model.creationDate),
  };
}

function toFrontendCharacteristic(characteristic: BackendCharacteristic): Characteristic {
  const subCharacteristics = (characteristic.subcharacteristics ?? []).map(toFrontendSubcharacteristic);
  return {
    characteristic_id: characteristic.characteristicId,
    parent_model_id: "",
    name: characteristic.name,
    description: characteristic.description ?? "",
    weight: characteristic.weight,
    standard_char_id: characteristic.standardCharId,
    display_order: characteristic.displayOrder,
    id: characteristic.characteristicId,
    subCharacteristics,
    source: "custom",
  };
}

function toFrontendSubcharacteristic(subcharacteristic: BackendSubcharacteristic): SubCharacteristic {
  return {
    subcharacteristic_id: subcharacteristic.subcharacteristicId,
    parent_characteristic_id: "",
    name: subcharacteristic.name,
    description: subcharacteristic.description ?? "",
    weight: subcharacteristic.weight,
    standard_char_id: subcharacteristic.standardCharId,
    display_order: subcharacteristic.displayOrder,
    id: subcharacteristic.subcharacteristicId,
    source: "custom",
  };
}

function toFullModelRequest(model: QualityModel, authorId: number): FullModelRequest {
  const modelId = model.quality_model_id || model.id || generateId("model");
  return {
    qualityModelId: modelId,
    modelName: model.model_name || model.name || "Untitled Model",
    description: model.description,
    version: model.version || "1.0",
    authorId,
    isPublic: Boolean(model.is_public),
    status: model.status || "draft",
    characteristics: (model.characteristics ?? []).map((characteristic, index) => ({
      characteristicId: characteristic.characteristic_id || characteristic.id || generateId("char"),
      name: characteristic.name,
      description: characteristic.description,
      weight: characteristic.weight,
      displayOrder: characteristic.display_order ?? index,
      subcharacteristics: (characteristic.subCharacteristics ?? []).map((subcharacteristic, subIndex) => ({
        subcharacteristicId:
          subcharacteristic.subcharacteristic_id || subcharacteristic.id || generateId("sub"),
        name: subcharacteristic.name,
        description: subcharacteristic.description,
        weight: subcharacteristic.weight ?? 0,
        displayOrder: subcharacteristic.display_order ?? subIndex,
      })),
    })),
  };
}

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
