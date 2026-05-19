package com.example.demo.repository;

import com.example.demo.model.QualityModel;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QualityModelRepository extends JpaRepository<QualityModel, String> {
    List<QualityModel> findByStatus(String status);

    List<QualityModel> findByAuthor_Id(Integer authorId);

    @EntityGraph(attributePaths = {"qualityCharacteristics", "qualityCharacteristics.subcharacteristics"})
    Optional<QualityModel> findDetailedByQualityModelId(String qualityModelId);

    @EntityGraph(attributePaths = {"qualityCharacteristics", "qualityCharacteristics.subcharacteristics"})
    List<QualityModel> findDetailedByAuthor_Id(Integer authorId);

    @EntityGraph(attributePaths = {"qualityCharacteristics", "qualityCharacteristics.subcharacteristics"})
    List<QualityModel> findDetailedByStatus(String status);
}
