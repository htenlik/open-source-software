package com.example.demo.repository;

import com.example.demo.model.EntityRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EntityRecordRepository extends JpaRepository<EntityRecord, String> {
    List<EntityRecord> findByAssociatedCharacteristic_ParentModel_QualityModelId(String qualityModelId);

    void deleteByAssociatedCharacteristic_ParentModel_QualityModelId(String qualityModelId);
}
