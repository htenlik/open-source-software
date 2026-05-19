package com.example.demo.repository;

import com.example.demo.model.MeasureMeasurable;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasureMeasurableRepository extends JpaRepository<MeasureMeasurable, Integer> {

    List<MeasureMeasurable> findByMeasurableConcept_ParentModel_QualityModelId(String modelId);
    void deleteByMeasurableConcept_ParentModel_QualityModelId(String modelId);

}
