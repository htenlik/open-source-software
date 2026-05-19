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
@Table(name = "ENTITY")
public class EntityRecord {

    @Id
    @Column(name = "entity_id", length = 50)
    private String entityId;

    @Column(name = "entity_type", nullable = false, length = 50)
    private String entityType;

    @Column(name = "entity_name", nullable = false, length = 100)
    private String entityName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "data_source", columnDefinition = "TEXT")
    private String dataSource;

    @ManyToOne
    @JoinColumn(name = "associated_characteristic_id", nullable = false)
    private QualityCharacteristic associatedCharacteristic;

    @JsonIgnore
    @OneToMany(mappedBy = "entity")
    private List<EntityMeasurableRelation> measurableRelations;
}
