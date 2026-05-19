package com.example.demo.controller.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QualityModelFullDto {

    // Base model fields
    private String qualityModelId;
    private String modelName;
    private String description;
    private String version;
    private Integer authorId;
    private LocalDateTime creationDate;
    private LocalDateTime lastModifiedDate;
    private Boolean isPublic;
    private String status;

    // Visual editor fields
    private InformationNeedDto informationNeed;
    private List<OssAspectWeightDto> ossAspects;
    private List<MeasurableConceptDto> measurableConcepts;
    private List<ImpactDto> impacts;
    private String purpose;
    private String scope;

    // Existing nested fields
    private List<CharacteristicDto> characteristics;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InformationNeedDto {
        private String informationNeedId;
        private String viewpoint;
        private String qualityRequirement;
        private String description;
        private String expectedOutputType;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OssAspectWeightDto {
        private String ossAspectId;
        private String aspectName;
        private BigDecimal weight;
        private Boolean codeBased;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MeasurableConceptDto {
        private String measurableConceptId;
        private String name;
        private String definition;
        private String ossAspectId;
        private List<MeasureDto> measures;
        private List<EntityDto> entities;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MeasureDto {
        private String measureId;
        private String name;
        private String definition;
        private String unit;
        private BigDecimal weight;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EntityDto {
        private String entityId;
        private String entityType;
        private String entityName;
        private String description;
        private String dataSource;
        private String relationType;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImpactDto {
        private String impactId;
        private String sourceMeasurableId;
        private String targetSubcharId;
        private String impactValue;
        private String rationale;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CharacteristicDto {
        private String characteristicId;
        private String name;
        private String description;
        private BigDecimal weight;
        private String standardCharId;
        private Integer displayOrder;
        private List<SubcharacteristicDto> subcharacteristics;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubcharacteristicDto {
        private String subcharacteristicId;
        private String name;
        private String description;
        private BigDecimal weight;
        private String standardCharId;
        private Integer displayOrder;
    }
}
