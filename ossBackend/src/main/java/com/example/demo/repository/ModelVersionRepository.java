package com.example.demo.repository;

import com.example.demo.model.ModelVersion;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ModelVersionRepository extends JpaRepository<ModelVersion, Integer> {
    Optional<ModelVersion> findTopByQualityModel_QualityModelIdOrderByVersionIdDesc(String qualityModelId);

    void deleteByQualityModel_QualityModelId(String qualityModelId);
}
