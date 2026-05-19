package com.example.demo.dto.model;

import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QualityModelResponse {
    private String qualityModelId;
    private String modelName;
    private String description;
    private String version;
    private Integer authorId;
    private LocalDateTime creationDate;
    private LocalDateTime lastModifiedDate;
    private Boolean isPublic;
    private String status;
    private List<QualityCharacteristicResponse> characteristics;
}
