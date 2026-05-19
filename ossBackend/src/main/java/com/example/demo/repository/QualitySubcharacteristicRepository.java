package com.example.demo.repository;

import com.example.demo.model.QualitySubcharacteristic;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QualitySubcharacteristicRepository extends JpaRepository<QualitySubcharacteristic, String> {
    List<QualitySubcharacteristic> findByParentCharacteristic_ParentModel_QualityModelId(String qualityModelId);

    void deleteByParentCharacteristic_ParentModel_QualityModelId(String qualityModelId);
}
