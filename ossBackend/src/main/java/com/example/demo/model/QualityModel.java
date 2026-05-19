package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "QUALITY_MODEL")
public class QualityModel {

    @Id
    @Column(name = "quality_model_id", length = 50)
    @EqualsAndHashCode.Include
    private String qualityModelId;

    @Column(name = "model_name", nullable = false, length = 100)
    private String modelName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "version", nullable = false, length = 20)
    private String version;

    @ManyToOne
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(name = "creation_date", nullable = false)
    private LocalDateTime creationDate;

    @Column(name = "last_modified_date", nullable = false)
    private LocalDateTime lastModifiedDate;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic;

    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @JsonIgnore
    @OneToMany(mappedBy = "qualityModel")
    private List<ModelVersion> modelVersions;

    @JsonIgnore
    @OneToMany(mappedBy = "qualityModel")
    private List<ModelSharing> modelSharings;

    @JsonIgnore
    @OneToMany(mappedBy = "parentModel")
    private Set<QualityCharacteristic> qualityCharacteristics;

    @JsonIgnore
    @OneToMany(mappedBy = "parentModel")
    private List<MeasurableConcept> measurableConcepts;
}
