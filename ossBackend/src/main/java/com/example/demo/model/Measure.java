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
@Table(name = "MEASURE")
public class Measure {

    @Id
    @Column(name = "measure_id", length = 50)
    private String measureId;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "definition", columnDefinition = "TEXT")
    private String definition;

    @JsonIgnore
    @OneToMany(mappedBy = "measure")
    private List<MeasureMeasurable> measurableRelations;
}
