package com.example.demo.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.demo.controller.dto.QualityModelFullDto;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.NotFoundException;
import com.example.demo.model.ModelVersion;
import com.example.demo.model.QualityModel;
import com.example.demo.model.User;
import com.example.demo.repository.EntityMeasurableRelationRepository;
import com.example.demo.repository.EntityRecordRepository;
import com.example.demo.repository.InformationNeedRepository;
import com.example.demo.repository.MeasurableConceptRepository;
import com.example.demo.repository.MeasureMeasurableRepository;
import com.example.demo.repository.MeasureRepository;
import com.example.demo.repository.ModelVersionRepository;
import com.example.demo.repository.OssAspectRepository;
import com.example.demo.repository.QualityCharacteristicRepository;
import com.example.demo.repository.QualityModelRepository;
import com.example.demo.repository.QualitySubcharacteristicRepository;
import com.example.demo.repository.RelationImpactRepository;
import com.example.demo.repository.UserRepository;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

class ModelFullServiceTest {

    @Mock
    private QualityModelRepository qualityModelRepository;

    @Mock
    private MeasurableConceptRepository measurableConceptRepository;

    @Mock
    private MeasureMeasurableRepository measureMeasurableRepository;

    @Mock
    private RelationImpactRepository relationImpactRepository;

    @Mock
    private EntityRecordRepository entityRecordRepository;

    @Mock
    private EntityMeasurableRelationRepository entityMeasurableRelationRepository;

    @Mock
    private OssAspectRepository ossAspectRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private InformationNeedRepository informationNeedRepository;

    @Mock
    private MeasureRepository measureRepository;

    @Mock
    private ModelVersionRepository modelVersionRepository;

    @Mock
    private QualityCharacteristicRepository qualityCharacteristicRepository;

    @Mock
    private QualitySubcharacteristicRepository qualitySubcharacteristicRepository;

    @Mock
    private EntityManager entityManager;

    private ModelFullService modelFullService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        modelFullService = new ModelFullService(
                qualityModelRepository,
                measurableConceptRepository,
                measureMeasurableRepository,
                relationImpactRepository,
                entityRecordRepository,
                entityMeasurableRelationRepository,
                ossAspectRepository,
                userRepository,
                informationNeedRepository,
                measureRepository,
                modelVersionRepository,
                qualityCharacteristicRepository,
                qualitySubcharacteristicRepository,
                entityManager);
    }

    @Test
    void parseDslRejectsMissingDslSource() {
        assertThatThrownBy(() -> modelFullService.parseDsl(null, null))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("DSL source is required");
    }

    @Test
    void parseDslBuildsModelPreviewFromValidDsl() {
        String dsl = """
                model Maintainability {
                  version: "1.2"
                  description: "Demo DSL model"
                  characteristic Maintainability (weight: 1.0) {
                    measure Testability (weight: 0.8)
                  }
                }
                """;

        QualityModelFullDto dto = modelFullService.parseDsl(dsl, 9);

        assertThat(dto.getModelName()).isEqualTo("Maintainability");
        assertThat(dto.getVersion()).isEqualTo("1.2");
        assertThat(dto.getDescription()).isEqualTo("Demo DSL model");
        assertThat(dto.getAuthorId()).isEqualTo(9);
        assertThat(dto.getCharacteristics()).hasSize(1);
        assertThat(dto.getCharacteristics().get(0).getName()).isEqualTo("Maintainability");
        assertThat(dto.getCharacteristics().get(0).getSubcharacteristics()).hasSize(1);
        assertThat(dto.getCharacteristics().get(0).getSubcharacteristics().get(0).getName())
                .isEqualTo("Testability");
        assertThat(dto.getInformationNeed()).isNotNull();
        assertThat(dto.getOssAspects()).hasSize(2);
    }

    @Test
    void createFullModelPersistsBaseModelAndSnapshot() {
        User author = author(7);
        QualityModelFullDto req = minimalFullModelRequest();
        req.setAuthorId(7);

        when(qualityModelRepository.existsById("full-qm-1")).thenReturn(false);
        when(userRepository.findById(7)).thenReturn(Optional.of(author));
        when(qualityModelRepository.save(any(QualityModel.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(modelVersionRepository.save(any(ModelVersion.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Map<String, Object> response = modelFullService.createFullModel(req);

        assertThat(response.get("message")).isEqualTo("created");
        assertThat(response.get("qualityModelId")).isEqualTo("full-qm-1");

        ArgumentCaptor<QualityModel> modelCaptor = ArgumentCaptor.forClass(QualityModel.class);
        verify(qualityModelRepository).save(modelCaptor.capture());
        QualityModel savedModel = modelCaptor.getValue();
        assertThat(savedModel.getModelName()).isEqualTo("Full Model");
        assertThat(savedModel.getAuthor()).isSameAs(author);
        assertThat(savedModel.getCreationDate()).isNotNull();
        assertThat(savedModel.getLastModifiedDate()).isNotNull();

        ArgumentCaptor<ModelVersion> snapshotCaptor = ArgumentCaptor.forClass(ModelVersion.class);
        verify(modelVersionRepository).save(snapshotCaptor.capture());
        assertThat(snapshotCaptor.getValue().getChangeNotes()).isEqualTo("Created from full editor");
        assertThat(snapshotCaptor.getValue().getModelSnapshot()).contains("Full Model");
    }

    @Test
    void createFullModelRejectsDuplicateId() {
        QualityModelFullDto req = minimalFullModelRequest();
        req.setAuthorId(7);
        when(qualityModelRepository.existsById("full-qm-1")).thenReturn(true);

        assertThatThrownBy(() -> modelFullService.createFullModel(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Quality model already exists: full-qm-1");

        verify(qualityModelRepository, never()).save(any(QualityModel.class));
    }

    @Test
    void updateFullModelRejectsMissingModel() {
        when(qualityModelRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> modelFullService.updateFullModel("missing", new QualityModelFullDto()))
                .isInstanceOf(NotFoundException.class)
                .hasMessage("Quality model not found: missing");
    }

    private QualityModelFullDto minimalFullModelRequest() {
        QualityModelFullDto dto = new QualityModelFullDto();
        dto.setQualityModelId("full-qm-1");
        dto.setModelName("Full Model");
        dto.setDescription("Nested model request");
        dto.setVersion("1.0");
        dto.setIsPublic(false);
        dto.setStatus("draft");
        dto.setPurpose("Assess maintainability");
        dto.setScope("OSS project");
        dto.setCharacteristics(new ArrayList<>(List.of(
                new QualityModelFullDto.CharacteristicDto(
                        "char-1",
                        "Maintainability",
                        "Primary quality area",
                        BigDecimal.ONE,
                        null,
                        0,
                        List.of(new QualityModelFullDto.SubcharacteristicDto(
                                "sub-1",
                                "Analyzability",
                                "Can be understood",
                                BigDecimal.ONE,
                                null,
                                0))))));
        return dto;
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
