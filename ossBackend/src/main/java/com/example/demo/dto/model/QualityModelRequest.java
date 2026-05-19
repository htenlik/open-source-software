package com.example.demo.dto.model;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QualityModelRequest {

    @Size(max = 50, message = "Quality model id must be at most 50 characters")
    private String qualityModelId;

    @Size(max = 100, message = "Model name must be at most 100 characters")
    private String modelName;

    @Size(max = 500, message = "Description must be at most 500 characters")
    private String description;

    @Size(max = 20, message = "Version must be at most 20 characters")
    private String version;

    private Integer authorId;
    private Boolean isPublic;

    @Pattern(regexp = "draft|published|archived", message = "Status must be draft, published, or archived")
    private String status;
}
