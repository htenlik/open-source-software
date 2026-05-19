package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "OSS_ASPECT")
public class OssAspect {

    @Id
    @Column(name = "oss_aspect_id", length = 10)
    private String ossAspectId;

    @Column(name = "aspect_name", length = 100)
    private String aspectName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "weight", precision = 3, scale = 2)
    private BigDecimal weight;

    @Column(name = "code_based")
    private Boolean codeBased;

    @JsonIgnore
    @OneToMany(mappedBy = "ossAspect")
    private List<MeasurableConcept> measurableConcepts;
}
