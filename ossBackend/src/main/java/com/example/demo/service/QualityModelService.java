package com.example.demo.service;

import com.example.demo.dto.model.QualityModelRequest;
import com.example.demo.dto.model.QualityModelResponse;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.NotFoundException;
import com.example.demo.mapper.QualityModelMapper;
import com.example.demo.model.QualityModel;
import com.example.demo.model.User;
import com.example.demo.repository.EntityMeasurableRelationRepository;
import com.example.demo.repository.EntityRecordRepository;
import com.example.demo.repository.MeasurableConceptRepository;
import com.example.demo.repository.MeasureMeasurableRepository;
import com.example.demo.repository.ModelSharingRepository;
import com.example.demo.repository.ModelVersionRepository;
import com.example.demo.repository.QualityCharacteristicRepository;
import com.example.demo.repository.QualityModelRepository;
import com.example.demo.repository.QualitySubcharacteristicRepository;
import com.example.demo.repository.RelationImpactRepository;
import com.example.demo.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class QualityModelService {

    private static final String DEFAULT_STATUS = "draft";
    private static final String PUBLISHED_STATUS = "published";

    private final QualityModelRepository qualityModelRepository;
    private final UserRepository userRepository;
    private final QualityModelMapper mapper;
    private final RelationImpactRepository relationImpactRepository;
    private final EntityMeasurableRelationRepository entityMeasurableRelationRepository;
    private final EntityRecordRepository entityRecordRepository;
    private final MeasureMeasurableRepository measureMeasurableRepository;
    private final MeasurableConceptRepository measurableConceptRepository;
    private final QualitySubcharacteristicRepository qualitySubcharacteristicRepository;
    private final QualityCharacteristicRepository qualityCharacteristicRepository;
    private final ModelVersionRepository modelVersionRepository;
    private final ModelSharingRepository modelSharingRepository;

    public QualityModelService(
            QualityModelRepository qualityModelRepository,
            UserRepository userRepository,
            QualityModelMapper mapper,
            RelationImpactRepository relationImpactRepository,
            EntityMeasurableRelationRepository entityMeasurableRelationRepository,
            EntityRecordRepository entityRecordRepository,
            MeasureMeasurableRepository measureMeasurableRepository,
            MeasurableConceptRepository measurableConceptRepository,
            QualitySubcharacteristicRepository qualitySubcharacteristicRepository,
            QualityCharacteristicRepository qualityCharacteristicRepository,
            ModelVersionRepository modelVersionRepository,
            ModelSharingRepository modelSharingRepository) {
        this.qualityModelRepository = qualityModelRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
        this.relationImpactRepository = relationImpactRepository;
        this.entityMeasurableRelationRepository = entityMeasurableRelationRepository;
        this.entityRecordRepository = entityRecordRepository;
        this.measureMeasurableRepository = measureMeasurableRepository;
        this.measurableConceptRepository = measurableConceptRepository;
        this.qualitySubcharacteristicRepository = qualitySubcharacteristicRepository;
        this.qualityCharacteristicRepository = qualityCharacteristicRepository;
        this.modelVersionRepository = modelVersionRepository;
        this.modelSharingRepository = modelSharingRepository;
    }

    @Transactional(readOnly = true)
    public List<QualityModelResponse> getPublishedModels() {
        return qualityModelRepository.findDetailedByStatus(PUBLISHED_STATUS).stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QualityModelResponse> getModelsByUser(Integer userId) {
        return qualityModelRepository.findDetailedByAuthor_Id(userId).stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public QualityModelResponse getModelDetails(String modelId) {
        QualityModel model = qualityModelRepository.findDetailedByQualityModelId(modelId)
                .orElseThrow(() -> new NotFoundException("Quality model not found: " + modelId));
        return mapper.toResponse(model);
    }

    @Transactional
    public QualityModelResponse createModel(QualityModelRequest request) {
        requireText(request.getQualityModelId(), "Quality model id is required");
        requireText(request.getModelName(), "Model name is required");
        requireText(request.getVersion(), "Version is required");
        if (request.getAuthorId() == null) {
            throw new BadRequestException("Author id is required");
        }
        if (qualityModelRepository.existsById(request.getQualityModelId())) {
            throw new BadRequestException("Quality model already exists: " + request.getQualityModelId());
        }

        User author = userRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new BadRequestException("Author not found: " + request.getAuthorId()));

        LocalDateTime now = LocalDateTime.now();
        QualityModel model = new QualityModel();
        model.setQualityModelId(request.getQualityModelId());
        model.setModelName(request.getModelName());
        model.setDescription(request.getDescription());
        model.setVersion(request.getVersion());
        model.setAuthor(author);
        model.setCreationDate(now);
        model.setLastModifiedDate(now);
        model.setIsPublic(Boolean.TRUE.equals(request.getIsPublic()));
        model.setStatus(StringUtils.hasText(request.getStatus()) ? request.getStatus() : DEFAULT_STATUS);

        return mapper.toResponse(qualityModelRepository.save(model));
    }

    @Transactional
    public QualityModelResponse updateModel(String modelId, QualityModelRequest request) {
        QualityModel existing = qualityModelRepository.findById(modelId)
                .orElseThrow(() -> new NotFoundException("Quality model not found: " + modelId));

        if (request.getModelName() != null) {
            requireText(request.getModelName(), "Model name cannot be blank");
            existing.setModelName(request.getModelName());
        }
        if (request.getDescription() != null) {
            existing.setDescription(request.getDescription());
        }
        if (request.getVersion() != null) {
            requireText(request.getVersion(), "Version cannot be blank");
            existing.setVersion(request.getVersion());
        }
        if (request.getIsPublic() != null) {
            existing.setIsPublic(request.getIsPublic());
        }
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
        }
        if (request.getAuthorId() != null) {
            User author = userRepository.findById(request.getAuthorId())
                    .orElseThrow(() -> new BadRequestException("Author not found: " + request.getAuthorId()));
            existing.setAuthor(author);
        }
        existing.setLastModifiedDate(LocalDateTime.now());

        return mapper.toResponse(qualityModelRepository.save(existing));
    }

    @Transactional
    public void deleteModel(String modelId) {
        if (!qualityModelRepository.existsById(modelId)) {
            throw new NotFoundException("Quality model not found: " + modelId);
        }
        relationImpactRepository.deleteBySourceMeasurable_ParentModel_QualityModelId(modelId);
        entityMeasurableRelationRepository.deleteByMeasurableConcept_ParentModel_QualityModelId(modelId);
        entityRecordRepository.deleteByAssociatedCharacteristic_ParentModel_QualityModelId(modelId);
        measureMeasurableRepository.deleteByMeasurableConcept_ParentModel_QualityModelId(modelId);
        measurableConceptRepository.deleteByParentModel_QualityModelId(modelId);
        qualitySubcharacteristicRepository.deleteByParentCharacteristic_ParentModel_QualityModelId(modelId);
        qualityCharacteristicRepository.deleteByParentModel_QualityModelId(modelId);
        modelVersionRepository.deleteByQualityModel_QualityModelId(modelId);
        modelSharingRepository.deleteByQualityModel_QualityModelId(modelId);
        qualityModelRepository.deleteById(modelId);
    }

    private void requireText(String value, String message) {
        if (!StringUtils.hasText(value)) {
            throw new BadRequestException(message);
        }
    }
}
