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
@Table(name = "STANDARD_CHARACTERISTIC")
public class StandardCharacteristic {

    @Id
    @Column(name = "standard_char_id", length = 50)
    private String standardCharId;

    @ManyToOne
    @JoinColumn(name = "parent_standard_char_id")
    private StandardCharacteristic parentStandardCharacteristic;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "standard_name", nullable = false, length = 100)
    private String standardName;

    @Column(name = "standard_version", length = 20)
    private String standardVersion;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @Column(name = "characteristic_level", length = 20)
    private String characteristicLevel;

    @JsonIgnore
    @OneToMany(mappedBy = "parentStandardCharacteristic")
    private List<StandardCharacteristic> children;
}
