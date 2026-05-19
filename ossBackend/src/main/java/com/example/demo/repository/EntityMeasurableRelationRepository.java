package com.example.demo.repository;

import com.example.demo.model.EntityMeasurableRelation;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EntityMeasurableRelationRepository extends JpaRepository<EntityMeasurableRelation, Integer> {
    List<EntityMeasurableRelation> findByMeasurableConcept_ParentModel_QualityModelId(String qualityModelId);

    void deleteByMeasurableConcept_ParentModel_QualityModelId(String qualityModelId);
}
