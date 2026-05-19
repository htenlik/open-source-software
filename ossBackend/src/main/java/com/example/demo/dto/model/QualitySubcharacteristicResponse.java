package com.example.demo.dto.model;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QualitySubcharacteristicResponse {
    private String subcharacteristicId;
    private String name;
    private String description;
    private BigDecimal weight;
    private String standardCharId;
    private Integer displayOrder;
}
