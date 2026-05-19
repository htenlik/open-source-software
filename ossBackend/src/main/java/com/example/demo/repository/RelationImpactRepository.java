package com.example.demo.repository;

import com.example.demo.model.RelationImpact;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RelationImpactRepository extends JpaRepository<RelationImpact, String> {

    List<RelationImpact> findBySourceMeasurable_ParentModel_QualityModelId(String modelId);

    void deleteBySourceMeasurable_ParentModel_QualityModelId(String modelId);
}
