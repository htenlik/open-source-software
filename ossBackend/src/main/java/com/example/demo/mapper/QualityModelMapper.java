package com.example.demo.mapper;

import com.example.demo.dto.model.QualityCharacteristicResponse;
import com.example.demo.dto.model.QualityModelResponse;
import com.example.demo.dto.model.QualitySubcharacteristicResponse;
import com.example.demo.model.QualityCharacteristic;
import com.example.demo.model.QualityModel;
import com.example.demo.model.QualitySubcharacteristic;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class QualityModelMapper {

    public QualityModelResponse toResponse(QualityModel model) {
        List<QualityCharacteristicResponse> characteristics =
                model.getQualityCharacteristics() == null
                        ? List.of()
                        : model.getQualityCharacteristics().stream()
                                .sorted(Comparator.comparing(
                                        QualityCharacteristic::getDisplayOrder,
                                        Comparator.nullsLast(Integer::compareTo)))
                                .map(this::toResponse)
                                .toList();

        return new QualityModelResponse(
                model.getQualityModelId(),
                model.getModelName(),
                model.getDescription(),
                model.getVersion(),
                model.getAuthor() != null ? model.getAuthor().getId() : null,
                model.getCreationDate(),
                model.getLastModifiedDate(),
                model.getIsPublic(),
                model.getStatus(),
                characteristics);
    }

    private QualityCharacteristicResponse toResponse(QualityCharacteristic characteristic) {
        List<QualitySubcharacteristicResponse> subcharacteristics =
                characteristic.getSubcharacteristics() == null
                        ? List.of()
                        : characteristic.getSubcharacteristics().stream()
                                .sorted(Comparator.comparing(
                                        QualitySubcharacteristic::getDisplayOrder,
                                        Comparator.nullsLast(Integer::compareTo)))
                                .map(this::toResponse)
                                .toList();

        return new QualityCharacteristicResponse(
                characteristic.getCharacteristicId(),
                characteristic.getName(),
                characteristic.getDescription(),
                characteristic.getWeight(),
                characteristic.getStandardCharacteristic() != null
                        ? characteristic.getStandardCharacteristic().getStandardCharId()
                        : null,
                characteristic.getDisplayOrder(),
                subcharacteristics);
    }

    private QualitySubcharacteristicResponse toResponse(QualitySubcharacteristic subcharacteristic) {
        return new QualitySubcharacteristicResponse(
                subcharacteristic.getSubcharacteristicId(),
                subcharacteristic.getName(),
                subcharacteristic.getDescription(),
                subcharacteristic.getWeight(),
                subcharacteristic.getStandardCharacteristic() != null
                        ? subcharacteristic.getStandardCharacteristic().getStandardCharId()
                        : null,
                subcharacteristic.getDisplayOrder());
    }
}
