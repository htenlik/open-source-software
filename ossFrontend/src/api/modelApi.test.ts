import { beforeEach, describe, expect, it, vi } from "vitest";
import type { QualityModel } from "../types";
import {
  createFullModel,
  getFullModel,
  getMyModels,
  parseDslModel,
} from "./modelApi";
import { apiClient } from "./apiClient";

vi.mock("./apiClient", () => ({
  apiClient: vi.fn(),
}));

describe("modelApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps full backend models into the frontend structure", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce([
      {
        qualityModelId: "qm-1",
        modelName: "Demo Model",
        description: "Backend full model",
        version: "1.0",
        authorId: 12,
        creationDate: "2026-05-20T10:00:00Z",
        lastModifiedDate: "2026-05-20T11:00:00Z",
        isPublic: false,
        status: "draft",
        informationNeed: {
          informationNeedId: "IN_qm-1",
          viewpoint: "Repository maintainers",
          qualityRequirement: "Assess maintainability",
          description: "Need maintainability view",
          expectedOutputType: "evaluation",
        },
        ossAspects: [
          { ossAspectId: "CODE", aspectName: "Code-based", weight: 0.7, codeBased: true },
        ],
        measurableConcepts: [
          {
            measurableConceptId: "mc-1",
            name: "Complexity",
            definition: "Cyclomatic complexity",
            ossAspectId: "CODE",
            measures: [
              {
                measureId: "m-1",
                name: "Cyclomatic Complexity",
                definition: "Average CC",
                unit: "score",
                weight: 0.6,
              },
            ],
            entities: [
              {
                entityId: "e-1",
                entityType: "Repository",
                entityName: "OSS-QMET",
                dataSource: "GitHub API",
                relationType: "measured-by",
              },
            ],
          },
        ],
        impacts: [
          {
            impactId: "imp-1",
            sourceMeasurableId: "mc-1",
            targetSubcharId: "sub-1",
            impactValue: "+",
            rationale: "Higher signal supports analyzability",
          },
        ],
        purpose: "Assess maintainability",
        scope: "Open-source repositories",
        characteristics: [
          {
            characteristicId: "char-1",
            name: "Maintainability",
            description: "Main category",
            weight: 1,
            displayOrder: 0,
            subcharacteristics: [
              {
                subcharacteristicId: "sub-1",
                name: "Analyzability",
                description: "Ease of analysis",
                weight: 0.8,
                displayOrder: 0,
              },
            ],
          },
        ],
      },
    ]);

    const models = await getMyModels("12");

    expect(apiClient).toHaveBeenCalledWith("/my-models-full/12");
    expect(models).toHaveLength(1);
    expect(models[0]).toMatchObject({
      id: "qm-1",
      name: "Demo Model",
      purpose: "Assess maintainability",
      scope: "Open-source repositories",
      totalMeasures: 1,
    });
    expect(models[0].characteristics?.[0].subCharacteristics?.[0]).toMatchObject({
      name: "Analyzability",
      linkedConcepts: [
        {
          measurable_concept_id: "mc-1",
          impact_value: "+",
          rationale: "Higher signal supports analyzability",
        },
      ],
    });
    expect(models[0].measurableConcepts?.[0].measures?.[0]).toMatchObject({
      measure_id: "m-1",
      unit: "score",
      weight: 0.6,
    });
  });

  it("builds the full-model request body from frontend state when saving", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce({ message: "created", qualityModelId: "qm-2" });

    const model: QualityModel = {
      quality_model_id: "qm-2",
      model_name: "Saved Model",
      description: "Request payload test",
      version: "2.0",
      author_id: 5,
      creation_date: new Date("2026-05-20T10:00:00Z"),
      last_modified_date: new Date("2026-05-20T10:30:00Z"),
      is_public: false,
      status: "draft",
      id: "qm-2",
      name: "Saved Model",
      author: "Expert User",
      purpose: "Assess security posture",
      scope: "Web frameworks",
      characteristics: [
        {
          characteristic_id: "char-2",
          parent_model_id: "qm-2",
          id: "char-2",
          name: "Security",
          description: "Security category",
          weight: 1,
          subCharacteristics: [
            {
              subcharacteristic_id: "sub-2",
              parent_characteristic_id: "char-2",
              id: "sub-2",
              name: "Vulnerability Management",
              description: "Tracks vulnerabilities",
              weight: 1,
              linkedConcepts: [
                {
                  measurable_concept_id: "mc-2",
                  impact_value: "+",
                  rationale: "More coverage helps the sub-characteristic",
                },
              ],
            } as QualityModel["characteristics"][number]["subCharacteristics"][number],
          ],
          source: "custom",
        },
      ],
      measurableConcepts: [
        {
          measurable_concept_id: "mc-2",
          information_need_id: "IN_qm-2",
          parent_model_id: "qm-2",
          name: "Static Analysis Coverage",
          definition: "Percent of files analyzed",
          oss_aspect: "code-based",
          measures: [
            {
              id: "measure-2",
              measure_id: "measure-2",
              name: "Analyzed Files %",
              description: "Coverage value",
              weight: 0.5,
              unit: "%",
            },
          ],
          entities: [
            {
              entity_id: "entity-2",
              entity_type: "Repository",
              entity_name: "OSS-QMET",
              description: "Repository source",
              data_source: "GitHub",
              parent_model_id: "qm-2",
              associated_characteristic_id: "char-2",
            },
          ],
        },
      ],
      informationNeed: {
        information_need_id: "IN_qm-2",
        viewpoint: "Maintainers",
        quality_requirement: "Assess security posture",
        description: "Need security evaluation",
        expected_output_type: "evaluation",
      },
      ossAspects: [
        {
          oss_aspect_id: "CODE",
          aspect_name: "Code-based",
          weight: 75,
          code_based: true,
        },
      ],
      totalMeasures: 1,
      impacts: [],
      createdBy: "5",
      createdAt: new Date("2026-05-20T10:00:00Z"),
      isCustom: true,
    };

    await createFullModel(model, "5");

    expect(apiClient).toHaveBeenCalledWith(
      "/models-full",
      expect.objectContaining({
        method: "POST",
        body: expect.objectContaining({
          qualityModelId: "qm-2",
          modelName: "Saved Model",
          authorId: 5,
          purpose: "Assess security posture",
          scope: "Web frameworks",
          informationNeed: expect.objectContaining({
            informationNeedId: "IN_qm-2",
            viewpoint: "Maintainers",
          }),
          ossAspects: [
            expect.objectContaining({
              ossAspectId: "CODE",
              weight: 0.75,
            }),
          ],
          measurableConcepts: [
            expect.objectContaining({
              measurableConceptId: "mc-2",
              measures: [
                expect.objectContaining({
                  measureId: "measure-2",
                  unit: "%",
                }),
              ],
              entities: [
                expect.objectContaining({
                  entityId: "entity-2",
                  relationType: "measured-by",
                }),
              ],
            }),
          ],
          impacts: [
            expect.objectContaining({
              sourceMeasurableId: "mc-2",
              targetSubcharId: "sub-2",
              impactValue: "+",
            }),
          ],
        }),
      })
    );
  });

  it("parses DSL through the backend and maps the preview model", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce({
      qualityModelId: "dsl-1",
      modelName: "DslPreview",
      description: "Parsed DSL model",
      version: "1.0",
      authorId: 9,
      creationDate: "2026-05-20T10:00:00Z",
      lastModifiedDate: "2026-05-20T10:00:00Z",
      isPublic: false,
      status: "draft",
      informationNeed: {
        informationNeedId: "IN_dsl-1",
        viewpoint: "Developers",
        qualityRequirement: "Assess maintainability",
      },
      characteristics: [
        {
          characteristicId: "char-dsl",
          name: "Maintainability",
          subcharacteristics: [
            { subcharacteristicId: "sub-dsl", name: "Testability", weight: 1 },
          ],
        },
      ],
      measurableConcepts: [],
      impacts: [],
      ossAspects: [],
    });

    const preview = await parseDslModel("model DslPreview {}", "9");

    expect(apiClient).toHaveBeenCalledWith(
      "/models/dsl/parse",
      expect.objectContaining({
        method: "POST",
        body: { dsl: "model DslPreview {}", authorId: 9 },
      })
    );
    expect(preview).toMatchObject({
      id: "dsl-1",
      name: "DslPreview",
      scope: "Developers",
      purpose: "Assess maintainability",
    });
  });

  it("loads a full model by id for the details and edit flows", async () => {
    vi.mocked(apiClient).mockResolvedValueOnce({
      qualityModelId: "full-1",
      modelName: "Details Model",
      description: "Full details",
      version: "1.1",
      authorId: 4,
      creationDate: "2026-05-20T10:00:00Z",
      lastModifiedDate: "2026-05-20T12:00:00Z",
      isPublic: true,
      status: "published",
      characteristics: [],
      measurableConcepts: [],
      impacts: [],
      ossAspects: [],
    });

    const model = await getFullModel("full-1");

    expect(apiClient).toHaveBeenCalledWith("/models-full/full-1");
    expect(model).toMatchObject({
      id: "full-1",
      name: "Details Model",
      status: "published",
    });
  });
});
