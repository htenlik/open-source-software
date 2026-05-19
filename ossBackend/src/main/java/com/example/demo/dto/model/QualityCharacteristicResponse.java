package com.example.demo.dto.model;

import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QualityCharacteristicResponse {
    private String characteristicId;
    private String name;
    private String description;
    private BigDecimal weight;
    private String standardCharId;
    private Integer displayOrder;
    private List<QualitySubcharacteristicResponse> subcharacteristics;
}
