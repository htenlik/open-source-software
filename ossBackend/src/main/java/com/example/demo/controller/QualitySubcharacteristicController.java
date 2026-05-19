package com.example.demo.controller;

import com.example.demo.model.QualityCharacteristic;
import com.example.demo.model.QualitySubcharacteristic;
import com.example.demo.repository.QualityCharacteristicRepository;
import com.example.demo.repository.QualitySubcharacteristicRepository;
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
@RequestMapping("/api/quality-sub-characteristics")
@CrossOrigin("*")
public class QualitySubcharacteristicController {

    private final QualitySubcharacteristicRepository qualitySubcharacteristicRepository;
    private final QualityCharacteristicRepository qualityCharacteristicRepository;
    private final StandardCharacteristicRepository standardCharacteristicRepository;

    public QualitySubcharacteristicController(
            QualitySubcharacteristicRepository qualitySubcharacteristicRepository,
            QualityCharacteristicRepository qualityCharacteristicRepository,
            StandardCharacteristicRepository standardCharacteristicRepository) {
        this.qualitySubcharacteristicRepository = qualitySubcharacteristicRepository;
        this.qualityCharacteristicRepository = qualityCharacteristicRepository;
        this.standardCharacteristicRepository = standardCharacteristicRepository;
    }

    @PostMapping
    public ResponseEntity<?> createQualitySubcharacteristic(
            @RequestBody QualitySubcharacteristicRequest request) {
        if (request.getSubcharacteristicId() == null || request.getSubcharacteristicId().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("subcharacteristicId is required");
        }
        if (request.getParentCharacteristicId() == null
                || request.getParentCharacteristicId().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("parentCharacteristicId is required");
        }

        Optional<QualityCharacteristic> parentOpt =
                qualityCharacteristicRepository.findById(request.getParentCharacteristicId());
        if (parentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("parentCharacteristicId not found");
        }

        QualitySubcharacteristic subcharacteristic = new QualitySubcharacteristic();
        subcharacteristic.setSubcharacteristicId(request.getSubcharacteristicId());
        subcharacteristic.setParentCharacteristic(parentOpt.get());
        subcharacteristic.setName(request.getName());
        subcharacteristic.setDescription(request.getDescription());
        subcharacteristic.setWeight(request.getWeight());
        subcharacteristic.setDisplayOrder(request.getDisplayOrder());

        if (request.getStandardCharId() != null) {
            standardCharacteristicRepository.findById(request.getStandardCharId())
                    .ifPresent(subcharacteristic::setStandardCharacteristic);
        }

        QualitySubcharacteristic saved = qualitySubcharacteristicRepository.save(subcharacteristic);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QualitySubcharacteristicRequest {
        private String subcharacteristicId;
        private String parentCharacteristicId;
        private String name;
        private String description;
        private BigDecimal weight;
        private String standardCharId;
        private Integer displayOrder;
    }
}
