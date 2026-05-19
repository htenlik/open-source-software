package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "INFORMATION_NEED")
public class InformationNeed {

    @Id
    @Column(name = "information_need_id", length = 50)
    private String informationNeedId;

    @Column(name = "viewpoint", nullable = false, columnDefinition = "TEXT")
    private String viewpoint;

    @Column(name = "quality_requirement", nullable = false, columnDefinition = "TEXT")
    private String qualityRequirement;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "expected_output_type", length = 50)
    private String expectedOutputType;

    @JsonIgnore
    @OneToMany(mappedBy = "informationNeed")
    private List<MeasurableConcept> measurableConcepts;
}
