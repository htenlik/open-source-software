package com.example.demo.repository;

import com.example.demo.model.QualityCharacteristic;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QualityCharacteristicRepository extends JpaRepository<QualityCharacteristic, String> {
    List<QualityCharacteristic> findByParentModel_QualityModelId(String qualityModelId);

    void deleteByParentModel_QualityModelId(String qualityModelId);
}
