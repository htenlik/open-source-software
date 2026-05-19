package com.example.demo.controller;

import com.example.demo.model.QualityCharacteristic;
import com.example.demo.model.QualityModel;
import com.example.demo.model.QualitySubcharacteristic;
import com.example.demo.model.User;
import com.example.demo.repository.QualityModelRepository;
import com.example.demo.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api")
@CrossOrigin("*")
public class ModelController {

    private final QualityModelRepository qualityModelRepository;
    private final UserRepository userRepository;

    public ModelController(QualityModelRepository qualityModelRepository, UserRepository userRepository) {
        this.qualityModelRepository = qualityModelRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/models")
    public List<QualityModelResponse> getPublishedModels() {
        return qualityModelRepository.findDetailedByStatus("published").stream()
                .map(ModelController::toResponse)
                .collect(Collectors.toList());
    }

    @GetMapping("/my-models/{userId}")
    public List<QualityModelResponse> getModelsByUser(@PathVariable Integer userId) {
        return qualityModelRepository.findDetailedByAuthor_Id(userId).stream()
                .map(ModelController::toResponse)
                .collect(Collectors.toList());
    }

    @GetMapping("/models/{modelId}")
    public ResponseEntity<QualityModelResponse> getModelDetails(@PathVariable String modelId) {
        return qualityModelRepository.findDetailedByQualityModelId(modelId)
                .map(model -> ResponseEntity.ok(toResponse(model)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/models")
    public ResponseEntity<QualityModel> createModel(@RequestBody QualityModelRequest request) {
        Optional<User> authorOpt = userRepository.findById(request.getAuthorId());
        if (authorOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        LocalDateTime now = LocalDateTime.now();
        QualityModel model = new QualityModel();
        model.setQualityModelId(request.getQualityModelId());
        model.setModelName(request.getModelName());
        model.setDescription(request.getDescription());
        model.setVersion(request.getVersion());
        model.setAuthor(authorOpt.get());
        model.setCreationDate(now);
        model.setLastModifiedDate(now);
        model.setIsPublic(request.getIsPublic() != null && request.getIsPublic());
        model.setStatus(request.getStatus() != null ? request.getStatus() : "draft");

        QualityModel saved = qualityModelRepository.save(model);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/models/{modelId}")
    public ResponseEntity<QualityModel> updateModel(
            @PathVariable String modelId, @RequestBody QualityModelRequest request) {
        Optional<QualityModel> existingOpt = qualityModelRepository.findById(modelId);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        QualityModel existing = existingOpt.get();
        if (request.getModelName() != null) {
            existing.setModelName(request.getModelName());
        }
        if (request.getDescription() != null) {
            existing.setDescription(request.getDescription());
        }
        if (request.getVersion() != null) {
            existing.setVersion(request.getVersion());
        }
        if (request.getIsPublic() != null) {
            existing.setIsPublic(request.getIsPublic());
        }
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
        }
        if (request.getAuthorId() != null) {
            userRepository.findById(request.getAuthorId()).ifPresent(existing::setAuthor);
        }
        existing.setLastModifiedDate(LocalDateTime.now());

        QualityModel saved = qualityModelRepository.save(existing);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/models/{modelId}")
    public ResponseEntity<Void> deleteModel(@PathVariable String modelId) {
        if (!qualityModelRepository.existsById(modelId)) {
            return ResponseEntity.notFound().build();
        }
        qualityModelRepository.deleteById(modelId);
        return ResponseEntity.noContent().build();
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QualityModelRequest {
        private String qualityModelId;
        private String modelName;
        private String description;
        private String version;
        private Integer authorId;
        private Boolean isPublic;
        private String status;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QualityModelResponse {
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

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QualityCharacteristicResponse {
        private String characteristicId;
        private String name;
        private String description;
        private BigDecimal weight;
        private String standardCharId;
        private Integer displayOrder;
        private List<QualitySubcharacteristicResponse> subcharacteristics;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QualitySubcharacteristicResponse {
        private String subcharacteristicId;
        private String name;
        private String description;
        private BigDecimal weight;
        private String standardCharId;
        private Integer displayOrder;
    }

    private static QualityModelResponse toResponse(QualityModel model) {
        List<QualityCharacteristicResponse> characteristics =
                model.getQualityCharacteristics() == null
                        ? List.of()
                        : model.getQualityCharacteristics().stream()
                                .map(ModelController::toResponse)
                                .collect(Collectors.toList());

        return new QualityModelResponse(
                model.getQualityModelId(),
                model.getModelName(),
                model.getDescription(),
                model.getVersion(),
                model.getAuthor() != null ? model.getAuthor().getId() : null,
                model.getCreationDate(),
                model.getLastModifiedDate(),
                model.getIsPublic(),
                model.getStatus(),
                characteristics);
    }

    private static QualityCharacteristicResponse toResponse(QualityCharacteristic characteristic) {
        List<QualitySubcharacteristicResponse> subcharacteristics =
                characteristic.getSubcharacteristics() == null
                        ? List.of()
                        : characteristic.getSubcharacteristics().stream()
                                .map(ModelController::toResponse)
                                .collect(Collectors.toList());

        return new QualityCharacteristicResponse(
                characteristic.getCharacteristicId(),
                characteristic.getName(),
                characteristic.getDescription(),
                characteristic.getWeight(),
                characteristic.getStandardCharacteristic() != null
                        ? characteristic.getStandardCharacteristic().getStandardCharId()
                        : null,
                characteristic.getDisplayOrder(),
                subcharacteristics);
    }

    private static QualitySubcharacteristicResponse toResponse(
            QualitySubcharacteristic subcharacteristic) {
        return new QualitySubcharacteristicResponse(
                subcharacteristic.getSubcharacteristicId(),
                subcharacteristic.getName(),
                subcharacteristic.getDescription(),
                subcharacteristic.getWeight(),
                subcharacteristic.getStandardCharacteristic() != null
                        ? subcharacteristic.getStandardCharacteristic().getStandardCharId()
                        : null,
                subcharacteristic.getDisplayOrder());
    }
}
