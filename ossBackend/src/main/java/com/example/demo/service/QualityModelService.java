package com.example.demo.service;

import com.example.demo.dto.model.QualityModelRequest;
import com.example.demo.dto.model.QualityModelResponse;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.NotFoundException;
import com.example.demo.mapper.QualityModelMapper;
import com.example.demo.model.QualityModel;
import com.example.demo.model.User;
import com.example.demo.repository.QualityModelRepository;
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

    public QualityModelService(
            QualityModelRepository qualityModelRepository,
            UserRepository userRepository,
            QualityModelMapper mapper) {
        this.qualityModelRepository = qualityModelRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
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
        qualityModelRepository.deleteById(modelId);
    }

    private void requireText(String value, String message) {
        if (!StringUtils.hasText(value)) {
            throw new BadRequestException(message);
        }
    }
}
