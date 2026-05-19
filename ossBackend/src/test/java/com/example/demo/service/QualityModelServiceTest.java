package com.example.demo.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

class QualityModelServiceTest {

    @Mock
    private QualityModelRepository qualityModelRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private RelationImpactRepository relationImpactRepository;

    @Mock
    private EntityMeasurableRelationRepository entityMeasurableRelationRepository;

    @Mock
    private EntityRecordRepository entityRecordRepository;

    @Mock
    private MeasureMeasurableRepository measureMeasurableRepository;

    @Mock
    private MeasurableConceptRepository measurableConceptRepository;

    @Mock
    private QualitySubcharacteristicRepository qualitySubcharacteristicRepository;

    @Mock
    private QualityCharacteristicRepository qualityCharacteristicRepository;

    @Mock
    private ModelVersionRepository modelVersionRepository;

    @Mock
    private ModelSharingRepository modelSharingRepository;

    private QualityModelService qualityModelService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        qualityModelService = new QualityModelService(
                qualityModelRepository,
                userRepository,
                new QualityModelMapper(),
                relationImpactRepository,
                entityMeasurableRelationRepository,
                entityRecordRepository,
                measureMeasurableRepository,
                measurableConceptRepository,
                qualitySubcharacteristicRepository,
                qualityCharacteristicRepository,
                modelVersionRepository,
                modelSharingRepository);
    }

    @Test
    void getPublishedModelsMapsRepositoryResultsToDtos() {
        QualityModel model = model("qm-1", "Demo Model", "published", author(1));
        when(qualityModelRepository.findDetailedByStatus("published")).thenReturn(List.of(model));

        List<QualityModelResponse> responses = qualityModelService.getPublishedModels();

        assertThat(responses).hasSize(1);
        assertThat(responses.get(0).getQualityModelId()).isEqualTo("qm-1");
        assertThat(responses.get(0).getAuthorId()).isEqualTo(1);
    }

    @Test
    void createModelPersistsValidRequestWithDefaults() {
        User author = author(7);
        QualityModelRequest request = new QualityModelRequest(
                "qm-new",
                "New Model",
                "Useful description",
                "1.0",
                7,
                null,
                null);
        when(qualityModelRepository.existsById("qm-new")).thenReturn(false);
        when(userRepository.findById(7)).thenReturn(Optional.of(author));
        when(qualityModelRepository.save(any(QualityModel.class))).thenAnswer(invocation -> invocation.getArgument(0));

        QualityModelResponse response = qualityModelService.createModel(request);

        assertThat(response.getQualityModelId()).isEqualTo("qm-new");
        assertThat(response.getStatus()).isEqualTo("draft");
        assertThat(response.getIsPublic()).isFalse();

        ArgumentCaptor<QualityModel> modelCaptor = ArgumentCaptor.forClass(QualityModel.class);
        verify(qualityModelRepository).save(modelCaptor.capture());
        QualityModel saved = modelCaptor.getValue();
        assertThat(saved.getAuthor()).isSameAs(author);
        assertThat(saved.getCreationDate()).isNotNull();
        assertThat(saved.getLastModifiedDate()).isNotNull();
    }

    @Test
    void createModelRejectsMissingAuthor() {
        QualityModelRequest request = new QualityModelRequest(
                "qm-new",
                "New Model",
                null,
                "1.0",
                404,
                false,
                "draft");
        when(qualityModelRepository.existsById("qm-new")).thenReturn(false);
        when(userRepository.findById(404)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> qualityModelService.createModel(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Author not found: 404");
        verify(qualityModelRepository, never()).save(any(QualityModel.class));
    }

    @Test
    void updateModelMutatesOnlyProvidedFields() {
        User existingAuthor = author(1);
        QualityModel existing = model("qm-1", "Old Name", "draft", existingAuthor);
        LocalDateTime originalCreatedAt = existing.getCreationDate();
        QualityModelRequest request = new QualityModelRequest(
                null,
                "Updated Name",
                null,
                null,
                null,
                true,
                "published");
        when(qualityModelRepository.findById("qm-1")).thenReturn(Optional.of(existing));
        when(qualityModelRepository.save(existing)).thenReturn(existing);

        QualityModelResponse response = qualityModelService.updateModel("qm-1", request);

        assertThat(response.getModelName()).isEqualTo("Updated Name");
        assertThat(response.getIsPublic()).isTrue();
        assertThat(response.getStatus()).isEqualTo("published");
        assertThat(existing.getCreationDate()).isEqualTo(originalCreatedAt);
        assertThat(existing.getLastModifiedDate()).isAfter(originalCreatedAt);
        verify(qualityModelRepository).save(existing);
    }

    @Test
    void deleteModelRejectsUnknownId() {
        when(qualityModelRepository.existsById("missing")).thenReturn(false);

        assertThatThrownBy(() -> qualityModelService.deleteModel("missing"))
                .isInstanceOf(NotFoundException.class)
                .hasMessage("Quality model not found: missing");

        verify(qualityModelRepository, never()).deleteById("missing");
    }

    private QualityModel model(String id, String name, String status, User author) {
        LocalDateTime now = LocalDateTime.now().minusDays(1);
        QualityModel model = new QualityModel();
        model.setQualityModelId(id);
        model.setModelName(name);
        model.setVersion("1.0");
        model.setAuthor(author);
        model.setCreationDate(now);
        model.setLastModifiedDate(now);
        model.setIsPublic(false);
        model.setStatus(status);
        return model;
    }

    private User author(Integer id) {
        User user = new User();
        user.setId(id);
        user.setUsername("author-" + id);
        user.setEmail("author-" + id + "@example.com");
        user.setPasswordHash("hash");
        user.setRole("Expert");
        user.setCreatedAt(LocalDateTime.now());
        return user;
    }
}
