package com.example.demo.repository;

import com.example.demo.model.MeasurableConcept;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasurableConceptRepository extends JpaRepository<MeasurableConcept, String> {

List<MeasurableConcept> findByParentModel_QualityModelId(String modelId);

void deleteByParentModel_QualityModelId(String qualityModelId);

}