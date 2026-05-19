package com.example.demo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "RELATION_IMPACT")
public class RelationImpact {

    @Id
    @Column(name = "impact_id", length = 50)
    private String impactId;

    @ManyToOne
    @JoinColumn(name = "source_measurable_id", nullable = false)
    private MeasurableConcept sourceMeasurable;

    @ManyToOne
    @JoinColumn(name = "target_subchar_id", nullable = false)
    private QualitySubcharacteristic targetSubcharacteristic;

    @Column(name = "impact_value", nullable = false, length = 10)
    private String impactValue;

    @Column(name = "rationale", columnDefinition = "TEXT")
    private String rationale;
}
