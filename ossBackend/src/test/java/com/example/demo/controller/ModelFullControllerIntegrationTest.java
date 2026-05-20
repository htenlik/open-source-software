package com.example.demo.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.demo.controller.dto.QualityModelFullDto;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ModelFullControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();
    private Integer authorId;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();

        User user = new User();
        user.setUsername("integration-author");
        user.setEmail("integration-author@example.com");
        user.setPasswordHash(passwordEncoder.encode("secret123"));
        user.setRole("Expert");
        user.setCreatedAt(LocalDateTime.now());
        user.setLastLogin(null);
        authorId = userRepository.save(user).getId();
    }

    @Test
    void fullModelCrudFlowWorksThroughHttpEndpoints() throws Exception {
        QualityModelFullDto request = buildRequest("integration-model-1", "Integration Model");

        mockMvc.perform(post("/api/models-full")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("created"))
                .andExpect(jsonPath("$.qualityModelId").value("integration-model-1"));

        mockMvc.perform(get("/api/models-full/{modelId}", "integration-model-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modelName").value("Integration Model"))
                .andExpect(jsonPath("$.purpose").value("Assess maintainability"))
                .andExpect(jsonPath("$.characteristics[0].name").value("Maintainability"))
                .andExpect(jsonPath("$.measurableConcepts[0].name").value("Complexity"))
                .andExpect(jsonPath("$.impacts[0].impactValue").value("+"));

        mockMvc.perform(get("/api/my-models-full/{userId}", authorId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].qualityModelId").value("integration-model-1"));

        request.setModelName("Integration Model Updated");
        request.setDescription("Updated through integration test");
        request.getMeasurableConcepts().get(0).getMeasures().get(0).setName("Cyclomatic Complexity");

        mockMvc.perform(put("/api/models-full/{modelId}", "integration-model-1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("updated"));

        mockMvc.perform(get("/api/models-full/{modelId}", "integration-model-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modelName").value("Integration Model Updated"))
                .andExpect(jsonPath("$.description").value("Updated through integration test"))
                .andExpect(jsonPath("$.measurableConcepts[0].measures[0].name").value("Cyclomatic Complexity"));

        mockMvc.perform(delete("/api/models/{modelId}", "integration-model-1"))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/models-full/{modelId}", "integration-model-1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void dslParseEndpointReturnsPreviewDto() throws Exception {
        String dsl = """
                model IntegrationDsl {
                  version: "1.0"
                  description: "DSL integration model"
                  characteristic Maintainability (weight: 1.0) {
                    measure Testability (weight: 0.7)
                  }
                }
                """;

        mockMvc.perform(post("/api/models/dsl/parse")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                java.util.Map.of("dsl", dsl, "authorId", authorId))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modelName").value("IntegrationDsl"))
                .andExpect(jsonPath("$.authorId").value(authorId))
                .andExpect(jsonPath("$.characteristics[0].name").value("Maintainability"))
                .andExpect(jsonPath("$.characteristics[0].subcharacteristics[0].name").value("Testability"));
    }

    private QualityModelFullDto buildRequest(String modelId, String modelName) {
        return new QualityModelFullDto(
                modelId,
                modelName,
                "Initial integration test model",
                "1.0",
                authorId,
                null,
                null,
                false,
                "draft",
                new QualityModelFullDto.InformationNeedDto(
                        "IN_" + modelId,
                        "Maintainers",
                        "Assess maintainability",
                        "Need maintainability signals",
                        "evaluation"),
                List.of(
                        new QualityModelFullDto.OssAspectWeightDto("CODE", "Code-based", BigDecimal.valueOf(0.7), true),
                        new QualityModelFullDto.OssAspectWeightDto(
                                "COMM", "Community-based", BigDecimal.valueOf(0.3), false)),
                List.of(new QualityModelFullDto.MeasurableConceptDto(
                        "mc-1",
                        "Complexity",
                        "Cyclomatic complexity",
                        "CODE",
                        List.of(new QualityModelFullDto.MeasureDto(
                                "measure-1",
                                "Average Complexity",
                                "Average cyclomatic complexity",
                                "score",
                                BigDecimal.valueOf(0.6))),
                        List.of(new QualityModelFullDto.EntityDto(
                                "entity-1",
                                "Repository",
                                "OSS-QMET",
                                "Repository source",
                                "GitHub API",
                                "measured-by")))),
                List.of(new QualityModelFullDto.ImpactDto(
                        "impact-1",
                        "mc-1",
                        "sub-1",
                        "+",
                        "Complexity informs analyzability")),
                "Assess maintainability",
                "Open-source repositories",
                List.of(new QualityModelFullDto.CharacteristicDto(
                        "char-1",
                        "Maintainability",
                        "Main category",
                        BigDecimal.ONE,
                        null,
                        0,
                        List.of(new QualityModelFullDto.SubcharacteristicDto(
                                "sub-1",
                                "Analyzability",
                                "Ease of analysis",
                                BigDecimal.ONE,
                                null,
                                0)))));
    }
}
