package com.example.demo.repository;

import com.example.demo.model.ModelSharing;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ModelSharingRepository extends JpaRepository<ModelSharing, Integer> {
    void deleteByQualityModel_QualityModelId(String qualityModelId);
}
