import { apiClient } from "./apiClient";
import {
  Characteristic,
  Entity,
  ExtendedMeasurableConcept,
  InformationNeed,
  OssAspectWeight,
  QualityModel,
  RelationImpact,
  SubCharacteristic,
} from "../types";

type BackendEntity = {
  entityId: string;
  entityType: string;
  entityName?: string;
  description?: string;
  dataSource?: string;
  relationType?: string;
};

type BackendMeasure = {
  measureId: string;
  name: string;
  definition?: string;
  unit?: string;
  weight?: number;
};

type BackendMeasurableConcept = {
  measurableConceptId: string;
  name: string;
  definition?: string;
  ossAspectId?: string;
  measures?: BackendMeasure[];
  entities?: BackendEntity[];
};

type BackendImpact = {
  impactId: string;
  sourceMeasurableId: string;
  targetSubcharId: string;
  impactValue: "+" | "-" | "0" | "++" | "--";
  rationale?: string;
};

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

type BackendInformationNeed = {
  informationNeedId?: string;
  viewpoint?: string;
  qualityRequirement?: string;
  description?: string;
  expectedOutputType?: string;
};

type BackendOssAspect = {
  ossAspectId: string;
  aspectName: string;
  weight?: number;
  codeBased?: boolean;
};

type BackendFullModel = {
  qualityModelId: string;
  modelName: string;
  description?: string;
  version: string;
  authorId: number;
  creationDate?: string;
  lastModifiedDate?: string;
  isPublic: boolean;
  status: "draft" | "published" | "archived";
  informationNeed?: BackendInformationNeed;
  ossAspects?: BackendOssAspect[];
  measurableConcepts?: BackendMeasurableConcept[];
  impacts?: BackendImpact[];
  purpose?: string;
  scope?: string;
  characteristics?: BackendCharacteristic[];
};

type BackendCreateResponse = {
  message: string;
  qualityModelId: string;
};

type BackendDslParseResponse = BackendFullModel;

type DslParseRequest = {
  dsl: string;
  authorId?: number;
};

export async function getMyModels(userId: string): Promise<QualityModel[]> {
  const models = await apiClient<BackendFullModel[]>(`/my-models-full/${userId}`);
  return models.map(toFrontendModel);
}

export async function getFullModel(modelId: string): Promise<QualityModel> {
  const model = await apiClient<BackendFullModel>(`/models-full/${modelId}`);
  return toFrontendModel(model);
}

export async function getPublishedFullModels(): Promise<QualityModel[]> {
  const models = await apiClient<BackendFullModel[]>("/models-full");
  return models.map(toFrontendModel);
}

export async function createFullModel(model: QualityModel, authorId: string): Promise<void> {
  await apiClient<BackendCreateResponse>("/models-full", {
    method: "POST",
    body: toFullModelRequest(model, Number(authorId)),
  });
}

export async function updateFullModel(model: QualityModel, authorId: string): Promise<void> {
  await apiClient<BackendCreateResponse>(`/models-full/${model.quality_model_id || model.id}`, {
    method: "PUT",
    body: toFullModelRequest(model, Number(authorId)),
  });
}

export async function deleteModel(modelId: string): Promise<void> {
  await apiClient<void>(`/models/${modelId}`, { method: "DELETE" });
}

export async function parseDslModel(dsl: string, authorId?: string): Promise<QualityModel> {
  const parsed = await apiClient<BackendDslParseResponse>("/models/dsl/parse", {
    method: "POST",
    body: {
      dsl,
      authorId: authorId ? Number(authorId) : undefined,
    } satisfies DslParseRequest,
  });
  return toFrontendModel(parsed);
}

export function toFrontendModel(model: BackendFullModel): QualityModel {
  const characteristics = (model.characteristics ?? []).map((characteristic) =>
    toFrontendCharacteristic(characteristic, model.impacts ?? [])
  );
  const measurableConcepts = (model.measurableConcepts ?? []).map(toFrontendMeasurableConcept);
  const totalMeasures = measurableConcepts.reduce(
    (total, concept) => total + (concept.measures?.length ?? 0),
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
    purpose: model.purpose ?? model.informationNeed?.qualityRequirement ?? "",
    scope: model.scope ?? model.informationNeed?.viewpoint ?? "",
    informationNeed: toFrontendInformationNeed(model.informationNeed),
    ossAspects: (model.ossAspects ?? []).map(toFrontendAspect),
    measurableConcepts,
    impacts: (model.impacts ?? []).map(toFrontendImpact),
  };
}

function toFrontendCharacteristic(
  characteristic: BackendCharacteristic,
  impacts: BackendImpact[]
): Characteristic {
  const subCharacteristics = (characteristic.subcharacteristics ?? []).map((subcharacteristic) =>
    toFrontendSubcharacteristic(subcharacteristic, impacts)
  );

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

function toFrontendSubcharacteristic(
  subcharacteristic: BackendSubcharacteristic,
  impacts: BackendImpact[]
): SubCharacteristic {
  const linkedConcepts = impacts
    .filter((impact) => impact.targetSubcharId === subcharacteristic.subcharacteristicId)
    .map((impact) => ({
      measurable_concept_id: impact.sourceMeasurableId,
      impact_value: impact.impactValue,
      rationale: impact.rationale,
    }));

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
    linkedConcepts,
  } as SubCharacteristic;
}

function toFrontendInformationNeed(informationNeed?: BackendInformationNeed): InformationNeed | undefined {
  if (!informationNeed) {
    return undefined;
  }

  return {
    information_need_id: informationNeed.informationNeedId ?? "derived-information-need",
    viewpoint: informationNeed.viewpoint ?? "",
    quality_requirement: informationNeed.qualityRequirement ?? "",
    description: informationNeed.description ?? "",
    expected_output_type: informationNeed.expectedOutputType ?? "",
  };
}

function toFrontendAspect(aspect: BackendOssAspect): OssAspectWeight {
  return {
    oss_aspect_id: aspect.ossAspectId,
    aspect_name: aspect.aspectName,
    weight: aspect.weight,
    code_based: aspect.codeBased,
  };
}

function toFrontendMeasurableConcept(concept: BackendMeasurableConcept): ExtendedMeasurableConcept {
  return {
    measurable_concept_id: concept.measurableConceptId,
    name: concept.name,
    definition: concept.definition ?? "",
    information_need_id: "derived-information-need",
    parent_model_id: "",
    oss_aspect_id: concept.ossAspectId,
    oss_aspect: concept.ossAspectId === "COMM" ? "community-based" : "code-based",
    measures: (concept.measures ?? []).map((measure) => ({
      id: measure.measureId,
      measure_id: measure.measureId,
      name: measure.name,
      description: measure.definition ?? "",
      weight: measure.weight ?? 1,
      unit: measure.unit ?? "",
    })),
    entities: (concept.entities ?? []).map((entity) => ({
      entity_id: entity.entityId,
      entity_type: entity.entityType,
      entity_name: entity.entityName ?? entity.dataSource ?? "",
      description: entity.description ?? "",
      data_source: entity.dataSource ?? "",
      associated_characteristic_id: "",
      parent_model_id: "",
    })),
  };
}

function toFrontendImpact(impact: BackendImpact): RelationImpact {
  return {
    impact_id: impact.impactId,
    source_measurable_id: impact.sourceMeasurableId,
    target_subchar_id: impact.targetSubcharId,
    impact_value: impact.impactValue,
    rationale: impact.rationale,
  };
}

function toFullModelRequest(model: QualityModel, authorId: number): BackendFullModel {
  const modelId = model.quality_model_id || model.id || generateId("model");
  const measurableConcepts = (model.measurableConcepts ?? []).map((concept) => ({
    measurableConceptId: concept.measurable_concept_id || generateId("mc"),
    name: concept.name,
    definition: concept.definition,
    ossAspectId: resolveAspectId(concept.oss_aspect, concept.oss_aspect_id),
    measures: (concept.measures ?? []).map((measure) => ({
      measureId: measure.measure_id || measure.id || generateId("measure"),
      name: measure.name,
      definition: measure.description,
      unit: measure.unit,
      weight: measure.weight,
    })),
    entities: (concept.entities ?? []).map((entity: Entity) => ({
      entityId: entity.entity_id || generateId("entity"),
      entityType: entity.entity_type,
      entityName: entity.entity_name || entity.data_source || "Data Source",
      description: entity.description,
      dataSource: entity.data_source,
      relationType: "measured-by",
    })),
  }));

  const impacts = model.impacts?.length
    ? model.impacts.map((impact) => ({
        impactId: impact.impact_id || generateId("impact"),
        sourceMeasurableId: impact.source_measurable_id,
        targetSubcharId: impact.target_subchar_id,
        impactValue: impact.impact_value,
        rationale: impact.rationale,
      }))
    : collectImpactsFromCharacteristics(model.characteristics ?? []);

  const informationNeed = model.informationNeed
    ? {
        informationNeedId: model.informationNeed.information_need_id,
        viewpoint: model.informationNeed.viewpoint,
        qualityRequirement: model.informationNeed.quality_requirement,
        description: model.informationNeed.description,
        expectedOutputType: model.informationNeed.expected_output_type,
      }
    : {
        informationNeedId: `IN_${modelId}`,
        viewpoint: model.scope || "OSS projects",
        qualityRequirement: model.purpose || model.description || "Assess OSS quality",
        description: model.description,
        expectedOutputType: "evaluation",
      };

  const ossAspects = (model.ossAspects?.length
    ? model.ossAspects
    : defaultOssAspects(model.measurableConcepts ?? [])
  ).map((aspect) => ({
    ossAspectId: aspect.oss_aspect_id,
    aspectName: aspect.aspect_name,
    weight: normalizeAspectWeight(aspect.weight),
    codeBased: aspect.code_based,
  }));

  return {
    qualityModelId: modelId,
    modelName: model.model_name || model.name || "Untitled Model",
    description: model.description,
    version: model.version || "1.0",
    authorId,
    isPublic: Boolean(model.is_public),
    status: model.status || "draft",
    informationNeed,
    ossAspects,
    measurableConcepts,
    impacts,
    purpose: model.purpose,
    scope: model.scope,
    characteristics: (model.characteristics ?? []).map((characteristic, index) => ({
      characteristicId: characteristic.characteristic_id || characteristic.id || generateId("char"),
      name: characteristic.name,
      description: characteristic.description,
      weight: characteristic.weight,
      standardCharId: characteristic.standard_char_id,
      displayOrder: characteristic.display_order ?? index,
      subcharacteristics: (characteristic.subCharacteristics ?? []).map((subcharacteristic, subIndex) => ({
        subcharacteristicId:
          subcharacteristic.subcharacteristic_id || subcharacteristic.id || generateId("sub"),
        name: subcharacteristic.name,
        description: subcharacteristic.description,
        weight: subcharacteristic.weight ?? 1,
        standardCharId: subcharacteristic.standard_char_id,
        displayOrder: subcharacteristic.display_order ?? subIndex,
      })),
    })),
  };
}

function collectImpactsFromCharacteristics(characteristics: Characteristic[]): BackendImpact[] {
  const impacts: BackendImpact[] = [];

  for (const characteristic of characteristics) {
    for (const subcharacteristic of characteristic.subCharacteristics ?? []) {
      const links = (subcharacteristic as SubCharacteristic & {
        linkedConcepts?: Array<{
          measurable_concept_id: string;
          impact_value: "+" | "-" | "0" | "++" | "--";
          rationale?: string;
        }>;
      }).linkedConcepts;

      for (const link of links ?? []) {
        impacts.push({
          impactId: generateId("impact"),
          sourceMeasurableId: link.measurable_concept_id,
          targetSubcharId: subcharacteristic.subcharacteristic_id || subcharacteristic.id || "",
          impactValue: link.impact_value,
          rationale: link.rationale,
        });
      }
    }
  }

  return impacts;
}

function defaultOssAspects(measurableConcepts: ExtendedMeasurableConcept[]): OssAspectWeight[] {
  const codeCount = measurableConcepts.filter((concept) => concept.oss_aspect === "code-based").length;
  const communityCount = measurableConcepts.filter((concept) => concept.oss_aspect === "community-based").length;
  const total = codeCount + communityCount || 1;
  const codeWeight = codeCount / total;

  return [
    {
      oss_aspect_id: "CODE",
      aspect_name: "Code-based",
      weight: codeWeight,
      code_based: true,
    },
    {
      oss_aspect_id: "COMM",
      aspect_name: "Community-based",
      weight: 1 - codeWeight,
      code_based: false,
    },
  ];
}

function resolveAspectId(
  aspect?: "code-based" | "community-based",
  existingId?: string
): string | undefined {
  if (existingId) {
    return existingId;
  }
  if (aspect === "community-based") {
    return "COMM";
  }
  if (aspect === "code-based") {
    return "CODE";
  }
  return undefined;
}

function normalizeAspectWeight(weight?: number): number | undefined {
  if (weight === undefined || weight === null || Number.isNaN(weight)) {
    return undefined;
  }
  return weight > 1 ? weight / 100 : weight;
}

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
