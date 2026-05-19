package com.example.demo.controller;

import com.example.demo.model.QualityCharacteristic;
import com.example.demo.model.QualityModel;
import com.example.demo.model.StandardCharacteristic;
import com.example.demo.repository.QualityCharacteristicRepository;
import com.example.demo.repository.QualityModelRepository;
import com.example.demo.repository.StandardCharacteristicRepository;
import java.math.BigDecimal;
import java.util.Optional;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/quality-characteristics")
@CrossOrigin("*")
public class QualityCharacteristicController {

    private final QualityCharacteristicRepository qualityCharacteristicRepository;
    private final QualityModelRepository qualityModelRepository;
    private final StandardCharacteristicRepository standardCharacteristicRepository;

    public QualityCharacteristicController(
            QualityCharacteristicRepository qualityCharacteristicRepository,
            QualityModelRepository qualityModelRepository,
            StandardCharacteristicRepository standardCharacteristicRepository) {
        this.qualityCharacteristicRepository = qualityCharacteristicRepository;
        this.qualityModelRepository = qualityModelRepository;
        this.standardCharacteristicRepository = standardCharacteristicRepository;
    }

    @PostMapping
    public ResponseEntity<QualityCharacteristic> createQualityCharacteristic(
            @RequestBody QualityCharacteristicRequest request) {
        Optional<QualityModel> modelOpt = qualityModelRepository.findById(request.getParentModelId());
        if (modelOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        QualityCharacteristic qualityCharacteristic = new QualityCharacteristic();
        qualityCharacteristic.setCharacteristicId(request.getCharacteristicId());
        qualityCharacteristic.setParentModel(modelOpt.get());
        qualityCharacteristic.setName(request.getName());
        qualityCharacteristic.setDescription(request.getDescription());
        qualityCharacteristic.setWeight(request.getWeight());
        qualityCharacteristic.setDisplayOrder(request.getDisplayOrder());

        if (request.getStandardCharId() != null) {
            standardCharacteristicRepository.findById(request.getStandardCharId())
                    .ifPresent(qualityCharacteristic::setStandardCharacteristic);
        }

        QualityCharacteristic saved = qualityCharacteristicRepository.save(qualityCharacteristic);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QualityCharacteristicRequest {
        private String characteristicId;
        private String parentModelId;
        private String name;
        private String description;
        private BigDecimal weight;
        private String standardCharId;
        private Integer displayOrder;
    }
}
