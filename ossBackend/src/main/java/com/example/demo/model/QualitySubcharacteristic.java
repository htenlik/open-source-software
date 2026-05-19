package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "QUALITY_SUBCHARACTERISTIC")
public class QualitySubcharacteristic {

    @Id
    @Column(name = "subcharacteristic_id", length = 50)
    @EqualsAndHashCode.Include
    private String subcharacteristicId;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "parent_characteristic_id", nullable = false)
    private QualityCharacteristic parentCharacteristic;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "weight", nullable = false, precision = 5, scale = 2)
    private BigDecimal weight;

    @ManyToOne
    @JoinColumn(name = "standard_char_id")
    private StandardCharacteristic standardCharacteristic;

    @Column(name = "display_order")
    private Integer displayOrder;

    @JsonIgnore
    @OneToMany(mappedBy = "targetSubcharacteristic")
    private List<RelationImpact> relationImpacts;
}
