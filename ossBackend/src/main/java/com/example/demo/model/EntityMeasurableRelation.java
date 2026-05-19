package com.example.demo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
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
@Table(name = "ENTITY_MEASURABLE_RELATION")
public class EntityMeasurableRelation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "relation_id")
    private Integer relationId;

    @ManyToOne
    @JoinColumn(name = "entity_id", nullable = false)
    private EntityRecord entity;

    @ManyToOne
    @JoinColumn(name = "measurable_concept_id", nullable = false)
    private MeasurableConcept measurableConcept;

    @Column(name = "relation_type", length = 50)
    private String relationType;
}
