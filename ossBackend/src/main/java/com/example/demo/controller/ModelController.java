package com.example.demo.controller;

import com.example.demo.dto.model.QualityModelRequest;
import com.example.demo.dto.model.QualityModelResponse;
import com.example.demo.service.QualityModelService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ModelController {

    private final QualityModelService qualityModelService;

    public ModelController(QualityModelService qualityModelService) {
        this.qualityModelService = qualityModelService;
    }

    @GetMapping("/models")
    public List<QualityModelResponse> getPublishedModels() {
        return qualityModelService.getPublishedModels();
    }

    @GetMapping("/my-models/{userId}")
    public List<QualityModelResponse> getModelsByUser(@PathVariable Integer userId) {
        return qualityModelService.getModelsByUser(userId);
    }

    @GetMapping("/models/{modelId}")
    public QualityModelResponse getModelDetails(@PathVariable String modelId) {
        return qualityModelService.getModelDetails(modelId);
    }

    @PostMapping("/models")
    public ResponseEntity<QualityModelResponse> createModel(
            @Valid @RequestBody QualityModelRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(qualityModelService.createModel(request));
    }

    @PutMapping("/models/{modelId}")
    public QualityModelResponse updateModel(
            @PathVariable String modelId, @Valid @RequestBody QualityModelRequest request) {
        return qualityModelService.updateModel(modelId, request);
    }

    @DeleteMapping("/models/{modelId}")
    public ResponseEntity<Void> deleteModel(@PathVariable String modelId) {
        qualityModelService.deleteModel(modelId);
        return ResponseEntity.noContent().build();
    }
}
