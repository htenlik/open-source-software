package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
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
@Table(name = "MEASURABLE_CONCEPT")
public class MeasurableConcept {

    @Id
    @Column(name = "measurable_concept_id", length = 50)
    private String measurableConceptId;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "definition", columnDefinition = "TEXT")
    private String definition;

    @ManyToOne
    @JoinColumn(name = "information_need_id", nullable = false)
    private InformationNeed informationNeed;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "parent_model_id", nullable = false)
    private QualityModel parentModel;

    @ManyToOne
    @JoinColumn(name = "oss_aspect_id")
    private OssAspect ossAspect;

    @JsonIgnore
    @OneToMany(mappedBy = "measurableConcept")
    private List<EntityMeasurableRelation> entityRelations;

    @JsonIgnore
    @OneToMany(mappedBy = "measurableConcept")
    private List<MeasureMeasurable> measureRelations;

    @JsonIgnore
    @OneToMany(mappedBy = "sourceMeasurable")
    private List<RelationImpact> relationImpacts;
}
