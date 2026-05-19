package com.example.demo.controller;

import com.example.demo.controller.dto.QualityModelFullDto;
import com.example.demo.exception.BadRequestException;
import com.example.demo.model.EntityMeasurableRelation;
import com.example.demo.model.EntityRecord;
import com.example.demo.model.InformationNeed;
import com.example.demo.model.MeasurableConcept;
import com.example.demo.model.Measure;
import com.example.demo.model.MeasureMeasurable;
import com.example.demo.model.ModelVersion;
import com.example.demo.model.OssAspect;
import com.example.demo.model.QualityCharacteristic;
import com.example.demo.model.QualityModel;
import com.example.demo.model.QualitySubcharacteristic;
import com.example.demo.model.RelationImpact;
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
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ModelFullController {

    private final QualityModelRepository qualityModelRepository;
    private final MeasurableConceptRepository measurableConceptRepository;
    private final MeasureMeasurableRepository measureMeasurableRepository;
    private final RelationImpactRepository relationImpactRepository;
    private final EntityRecordRepository entityRecordRepository;
    private final EntityMeasurableRelationRepository entityMeasurableRelationRepository;
    private final OssAspectRepository ossAspectRepository;
    private final UserRepository userRepository;
    private final InformationNeedRepository informationNeedRepository;
    private final MeasureRepository measureRepository;
    private final ModelVersionRepository modelVersionRepository;
    private final QualityCharacteristicRepository qualityCharacteristicRepository;
    private final QualitySubcharacteristicRepository qualitySubcharacteristicRepository;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();

    public ModelFullController(
            QualityModelRepository qualityModelRepository,
            MeasurableConceptRepository measurableConceptRepository,
            MeasureMeasurableRepository measureMeasurableRepository,
            RelationImpactRepository relationImpactRepository,
            EntityRecordRepository entityRecordRepository,
            EntityMeasurableRelationRepository entityMeasurableRelationRepository,
            OssAspectRepository ossAspectRepository,
            UserRepository userRepository,
            InformationNeedRepository informationNeedRepository,
            MeasureRepository measureRepository,
            ModelVersionRepository modelVersionRepository,
            QualityCharacteristicRepository qualityCharacteristicRepository,
            QualitySubcharacteristicRepository qualitySubcharacteristicRepository,
            EntityManager entityManager) {
        this.qualityModelRepository = qualityModelRepository;
        this.measurableConceptRepository = measurableConceptRepository;
        this.measureMeasurableRepository = measureMeasurableRepository;
        this.relationImpactRepository = relationImpactRepository;
        this.entityRecordRepository = entityRecordRepository;
        this.entityMeasurableRelationRepository = entityMeasurableRelationRepository;
        this.ossAspectRepository = ossAspectRepository;
        this.userRepository = userRepository;
        this.informationNeedRepository = informationNeedRepository;
        this.measureRepository = measureRepository;
        this.modelVersionRepository = modelVersionRepository;
        this.qualityCharacteristicRepository = qualityCharacteristicRepository;
        this.qualitySubcharacteristicRepository = qualitySubcharacteristicRepository;
        this.entityManager = entityManager;
    }

    @GetMapping("/models-full/{modelId}")
    @Transactional
    public ResponseEntity<?> getFullModel(@PathVariable String modelId) {
        Optional<QualityModel> modelOpt = qualityModelRepository.findDetailedByQualityModelId(modelId);
        if (modelOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(buildFullDto(modelOpt.get()));
    }

    @GetMapping("/my-models-full/{userId}")
    @Transactional
    public List<QualityModelFullDto> getMyFullModels(@PathVariable Integer userId) {
        return qualityModelRepository.findDetailedByAuthor_Id(userId).stream()
                .map(this::buildFullDto)
                .toList();
    }

    @GetMapping("/models-full")
    @Transactional
    public List<QualityModelFullDto> getAccessibleFullModels() {
        return qualityModelRepository.findDetailedByStatus("published").stream()
                .map(this::buildFullDto)
                .toList();
    }

    @PostMapping("/models/dsl/parse")
    public ResponseEntity<?> parseDsl(@RequestBody Map<String, Object> body) {
        Object rawDsl = body.get("dsl");
        if (!(rawDsl instanceof String dsl) || !StringUtils.hasText(dsl)) {
            return ResponseEntity.badRequest().body(Map.of("message", "DSL source is required"));
        }

        try {
            return ResponseEntity.ok(parseDslToDto(dsl, body.get("authorId")));
        } catch (BadRequestException exception) {
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
    }

    @PostMapping("/models-full")
    @Transactional
    public ResponseEntity<?> createFullModel(@RequestBody QualityModelFullDto req) {
        validateBaseRequest(req, true);

        User author = requireAuthor(req.getAuthorId());
        LocalDateTime now = LocalDateTime.now();

        QualityModel model = new QualityModel();
        model.setQualityModelId(req.getQualityModelId());
        model.setModelName(req.getModelName().trim());
        model.setDescription(req.getDescription());
        model.setVersion(defaultVersion(req.getVersion()));
        model.setAuthor(author);
        model.setCreationDate(now);
        model.setLastModifiedDate(now);
        model.setIsPublic(Boolean.TRUE.equals(req.getIsPublic()));
        model.setStatus(defaultStatus(req.getStatus()));
        qualityModelRepository.save(model);

        recreateNestedGraph(model, req);
        saveSnapshot(model, author, req, "Created from full editor");

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "created", "qualityModelId", req.getQualityModelId()));
    }

    @PutMapping("/models-full/{modelId}")
    @Transactional
    public ResponseEntity<?> updateFullModel(@PathVariable String modelId, @RequestBody QualityModelFullDto req) {
        QualityModel model = qualityModelRepository.findById(modelId).orElse(null);
        if (model == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "model not found: " + modelId));
        }

        if (StringUtils.hasText(req.getModelName())) {
            model.setModelName(req.getModelName().trim());
        }
        if (req.getDescription() != null) {
            model.setDescription(req.getDescription());
        }
        if (StringUtils.hasText(req.getVersion())) {
            model.setVersion(req.getVersion().trim());
        }
        if (req.getIsPublic() != null) {
            model.setIsPublic(req.getIsPublic());
        }
        if (StringUtils.hasText(req.getStatus())) {
            model.setStatus(req.getStatus().trim());
        }
        if (req.getAuthorId() != null) {
            model.setAuthor(requireAuthor(req.getAuthorId()));
        }
        model.setLastModifiedDate(LocalDateTime.now());
        qualityModelRepository.save(model);

        recreateNestedGraph(model, req);
        saveSnapshot(model, model.getAuthor(), req, "Updated from full editor");

        return ResponseEntity.ok(Map.of("message", "updated", "qualityModelId", modelId));
    }

    private QualityModelFullDto buildFullDto(QualityModel model) {
        String modelId = model.getQualityModelId();
        List<QualityModelFullDto.CharacteristicDto> characteristics = mapCharacteristics(model);

        List<MeasurableConcept> concepts = measurableConceptRepository.findByParentModel_QualityModelId(modelId);
        List<MeasureMeasurable> measureLinks =
                measureMeasurableRepository.findByMeasurableConcept_ParentModel_QualityModelId(modelId);
        List<EntityMeasurableRelation> entityLinks =
                entityMeasurableRelationRepository.findByMeasurableConcept_ParentModel_QualityModelId(modelId);
        List<RelationImpact> impacts =
                relationImpactRepository.findBySourceMeasurable_ParentModel_QualityModelId(modelId);

        Map<String, JsonNode> snapshotMeasures = snapshotMeasuresById(modelId);
        Map<String, List<QualityModelFullDto.MeasureDto>> measuresByConceptId =
                measureLinks.stream()
                        .collect(Collectors.groupingBy(
                                mm -> mm.getMeasurableConcept().getMeasurableConceptId(),
                                LinkedHashMap::new,
                                Collectors.mapping(
                                        mm -> toMeasureDto(mm.getMeasure(), snapshotMeasures.get(mm.getMeasure().getMeasureId())),
                                        Collectors.toList())));

        Map<String, List<QualityModelFullDto.EntityDto>> entitiesByConceptId =
                entityLinks.stream()
                        .collect(Collectors.groupingBy(
                                rel -> rel.getMeasurableConcept().getMeasurableConceptId(),
                                LinkedHashMap::new,
                                Collectors.mapping(this::toEntityDto, Collectors.toList())));

        List<QualityModelFullDto.MeasurableConceptDto> measurableDtos =
                concepts.stream()
                        .sorted(Comparator.comparing(MeasurableConcept::getMeasurableConceptId))
                        .map(mc -> new QualityModelFullDto.MeasurableConceptDto(
                                mc.getMeasurableConceptId(),
                                mc.getName(),
                                mc.getDefinition(),
                                mc.getOssAspect() != null ? mc.getOssAspect().getOssAspectId() : null,
                                measuresByConceptId.getOrDefault(mc.getMeasurableConceptId(), List.of()),
                                entitiesByConceptId.getOrDefault(mc.getMeasurableConceptId(), List.of())))
                        .toList();

        List<QualityModelFullDto.ImpactDto> impactDtos =
                impacts.stream()
                        .map(ri -> new QualityModelFullDto.ImpactDto(
                                ri.getImpactId(),
                                ri.getSourceMeasurable().getMeasurableConceptId(),
                                ri.getTargetSubcharacteristic().getSubcharacteristicId(),
                                ri.getImpactValue(),
                                ri.getRationale()))
                        .toList();

        QualityModelFullDto.InformationNeedDto infoNeedDto = concepts.stream()
                .map(MeasurableConcept::getInformationNeed)
                .filter(java.util.Objects::nonNull)
                .findFirst()
                .map(this::toInformationNeedDto)
                .orElse(null);

        List<OssAspect> aspects = ossAspectRepository.findAll();
        List<QualityModelFullDto.OssAspectWeightDto> aspectDtos =
                aspects.stream()
                        .sorted(Comparator.comparing(OssAspect::getOssAspectId))
                        .map(a -> new QualityModelFullDto.OssAspectWeightDto(
                                a.getOssAspectId(),
                                a.getAspectName(),
                                a.getWeight(),
                                a.getCodeBased()))
                        .toList();

        QualityModelFullDto dto = new QualityModelFullDto(
                model.getQualityModelId(),
                model.getModelName(),
                model.getDescription(),
                model.getVersion(),
                model.getAuthor() != null ? model.getAuthor().getId() : null,
                model.getCreationDate(),
                model.getLastModifiedDate(),
                model.getIsPublic(),
                model.getStatus(),
                infoNeedDto,
                aspectDtos,
                measurableDtos,
                impactDtos,
                null,
                null,
                characteristics);

        applySnapshotFields(modelId, dto);
        return dto;
    }

    private void recreateNestedGraph(QualityModel model, QualityModelFullDto req) {
        String modelId = model.getQualityModelId();

        relationImpactRepository.deleteBySourceMeasurable_ParentModel_QualityModelId(modelId);
        entityMeasurableRelationRepository.deleteByMeasurableConcept_ParentModel_QualityModelId(modelId);
        entityRecordRepository.deleteByAssociatedCharacteristic_ParentModel_QualityModelId(modelId);
        measureMeasurableRepository.deleteByMeasurableConcept_ParentModel_QualityModelId(modelId);
        measurableConceptRepository.deleteByParentModel_QualityModelId(modelId);
        qualitySubcharacteristicRepository.deleteByParentCharacteristic_ParentModel_QualityModelId(modelId);
        qualityCharacteristicRepository.deleteByParentModel_QualityModelId(modelId);
        entityManager.flush();

        persistCharacteristics(model, req.getCharacteristics());
        InformationNeed infoNeed = persistInformationNeed(modelId, req);
        Map<String, QualitySubcharacteristic> subcharacteristicsById = qualitySubcharacteristicRepository
                .findByParentCharacteristic_ParentModel_QualityModelId(modelId)
                .stream()
                .collect(Collectors.toMap(QualitySubcharacteristic::getSubcharacteristicId, sub -> sub));

        persistAspectWeights(req.getOssAspects());
        Map<String, MeasurableConcept> measurableConceptsById =
                persistMeasurableConcepts(model, infoNeed, req, subcharacteristicsById);
        persistImpacts(req.getImpacts(), measurableConceptsById, subcharacteristicsById);
    }

    private InformationNeed persistInformationNeed(String modelId, QualityModelFullDto req) {
        boolean hasMeasurables = req.getMeasurableConcepts() != null && !req.getMeasurableConcepts().isEmpty();
        if (req.getInformationNeed() == null && !hasMeasurables) {
            return null;
        }

        QualityModelFullDto.InformationNeedDto incoming = req.getInformationNeed() != null
                ? req.getInformationNeed()
                : deriveInformationNeed(req, modelId);

        if (!StringUtils.hasText(incoming.getInformationNeedId())) {
            incoming.setInformationNeedId("IN_" + modelId);
        }

        InformationNeed infoNeed = informationNeedRepository.findById(incoming.getInformationNeedId())
                .orElse(new InformationNeed());
        infoNeed.setInformationNeedId(incoming.getInformationNeedId());
        infoNeed.setViewpoint(defaultText(incoming.getViewpoint(), "Evaluator"));
        infoNeed.setQualityRequirement(defaultText(incoming.getQualityRequirement(), "Assess OSS quality"));
        infoNeed.setDescription(incoming.getDescription());
        infoNeed.setExpectedOutputType(incoming.getExpectedOutputType());
        return informationNeedRepository.save(infoNeed);
    }

    private Map<String, MeasurableConcept> persistMeasurableConcepts(
            QualityModel model,
            InformationNeed infoNeed,
            QualityModelFullDto req,
            Map<String, QualitySubcharacteristic> subcharacteristicsById) {
        Map<String, MeasurableConcept> measurableConceptsById = new LinkedHashMap<>();
        if (req.getMeasurableConcepts() == null) {
            return measurableConceptsById;
        }
        if (infoNeed == null) {
            throw new BadRequestException("Information need is required when measurable concepts are provided");
        }

        Map<String, String> conceptToSubchar = extractConceptToSubcharMapping(req.getImpacts());

        for (QualityModelFullDto.MeasurableConceptDto mcDto : req.getMeasurableConcepts()) {
            if (!StringUtils.hasText(mcDto.getName())) {
                throw new BadRequestException("Each measurable concept must have a name");
            }
            if (!StringUtils.hasText(mcDto.getMeasurableConceptId())) {
                mcDto.setMeasurableConceptId("MC_" + model.getQualityModelId() + "_" + UUID.randomUUID());
            }

            MeasurableConcept mc = new MeasurableConcept();
            mc.setMeasurableConceptId(mcDto.getMeasurableConceptId());
            mc.setName(mcDto.getName().trim());
            mc.setDefinition(mcDto.getDefinition());
            mc.setInformationNeed(infoNeed);
            mc.setParentModel(model);
            assignAspect(mc, mcDto.getOssAspectId());
            measurableConceptRepository.save(mc);
            measurableConceptsById.put(mc.getMeasurableConceptId(), mc);

            String associatedSubcharId = conceptToSubchar.get(mc.getMeasurableConceptId());
            QualityCharacteristic associatedCharacteristic = null;
            if (associatedSubcharId != null && subcharacteristicsById.containsKey(associatedSubcharId)) {
                associatedCharacteristic = subcharacteristicsById.get(associatedSubcharId).getParentCharacteristic();
            }
            if (associatedCharacteristic == null && !subcharacteristicsById.isEmpty()) {
                associatedCharacteristic = subcharacteristicsById.values().iterator().next().getParentCharacteristic();
            }

            persistMeasures(mc, mcDto.getMeasures());
            persistEntities(mc, mcDto.getEntities(), associatedCharacteristic);
        }

        return measurableConceptsById;
    }

    private void persistMeasures(MeasurableConcept measurableConcept, List<QualityModelFullDto.MeasureDto> measures) {
        if (measures == null) {
            return;
        }

        for (QualityModelFullDto.MeasureDto measureDto : measures) {
            if (!StringUtils.hasText(measureDto.getName())) {
                throw new BadRequestException("Each measure must have a name");
            }
            if (!StringUtils.hasText(measureDto.getMeasureId())) {
                measureDto.setMeasureId("M_" + measurableConcept.getParentModel().getQualityModelId() + "_" + UUID.randomUUID());
            }

            Measure measure = measureRepository.findById(measureDto.getMeasureId()).orElse(new Measure());
            measure.setMeasureId(measureDto.getMeasureId());
            measure.setName(measureDto.getName().trim());
            measure.setDefinition(measureDto.getDefinition());
            measureRepository.save(measure);

            MeasureMeasurable link = new MeasureMeasurable();
            link.setMeasure(measure);
            link.setMeasurableConcept(measurableConcept);
            measureMeasurableRepository.save(link);
        }
    }

    private void persistEntities(
            MeasurableConcept measurableConcept,
            List<QualityModelFullDto.EntityDto> entities,
            QualityCharacteristic associatedCharacteristic) {
        if (entities == null || associatedCharacteristic == null) {
            return;
        }

        for (QualityModelFullDto.EntityDto entityDto : entities) {
            if (!StringUtils.hasText(entityDto.getEntityId())) {
                entityDto.setEntityId("ENT_" + measurableConcept.getParentModel().getQualityModelId() + "_" + UUID.randomUUID());
            }

            EntityRecord entity = new EntityRecord();
            entity.setEntityId(entityDto.getEntityId());
            entity.setEntityType(defaultText(entityDto.getEntityType(), "Repository"));
            entity.setEntityName(defaultText(entityDto.getEntityName(), defaultText(entityDto.getDataSource(), "Data Source")));
            entity.setDescription(entityDto.getDescription());
            entity.setDataSource(entityDto.getDataSource());
            entity.setAssociatedCharacteristic(associatedCharacteristic);
            entityRecordRepository.save(entity);

            EntityMeasurableRelation relation = new EntityMeasurableRelation();
            relation.setEntity(entity);
            relation.setMeasurableConcept(measurableConcept);
            relation.setRelationType(entityDto.getRelationType());
            entityMeasurableRelationRepository.save(relation);
        }
    }

    private void persistImpacts(
            List<QualityModelFullDto.ImpactDto> impacts,
            Map<String, MeasurableConcept> measurableConceptsById,
            Map<String, QualitySubcharacteristic> subcharacteristicsById) {
        if (impacts == null) {
            return;
        }

        for (QualityModelFullDto.ImpactDto impactDto : impacts) {
            if (!StringUtils.hasText(impactDto.getSourceMeasurableId())
                    || !StringUtils.hasText(impactDto.getTargetSubcharId())) {
                continue;
            }
            MeasurableConcept source = measurableConceptsById.get(impactDto.getSourceMeasurableId());
            QualitySubcharacteristic target = subcharacteristicsById.get(impactDto.getTargetSubcharId());
            if (source == null || target == null) {
                throw new BadRequestException("Impact links must reference saved measurable concepts and sub-characteristics");
            }

            RelationImpact relationImpact = new RelationImpact();
            relationImpact.setImpactId(
                    StringUtils.hasText(impactDto.getImpactId())
                            ? impactDto.getImpactId()
                            : "IMP_" + source.getParentModel().getQualityModelId() + "_" + UUID.randomUUID());
            relationImpact.setSourceMeasurable(source);
            relationImpact.setTargetSubcharacteristic(target);
            relationImpact.setImpactValue(defaultText(impactDto.getImpactValue(), "+"));
            relationImpact.setRationale(impactDto.getRationale());
            relationImpactRepository.save(relationImpact);
        }
    }

    private void persistAspectWeights(List<QualityModelFullDto.OssAspectWeightDto> ossAspects) {
        if (ossAspects == null) {
            return;
        }

        for (QualityModelFullDto.OssAspectWeightDto aspectDto : ossAspects) {
            if (!StringUtils.hasText(aspectDto.getOssAspectId())) {
                continue;
            }
            OssAspect aspect = ossAspectRepository.findById(aspectDto.getOssAspectId()).orElse(new OssAspect());
            aspect.setOssAspectId(aspectDto.getOssAspectId());
            aspect.setAspectName(defaultText(aspectDto.getAspectName(), aspectDto.getOssAspectId()));
            if (aspectDto.getWeight() != null) {
                aspect.setWeight(aspectDto.getWeight());
            }
            if (aspectDto.getCodeBased() != null) {
                aspect.setCodeBased(aspectDto.getCodeBased());
            }
            ossAspectRepository.save(aspect);
        }
    }

    private void persistCharacteristics(QualityModel model, List<QualityModelFullDto.CharacteristicDto> characteristicDtos) {
        if (characteristicDtos == null) {
            return;
        }

        int charOrder = 0;
        for (QualityModelFullDto.CharacteristicDto charDto : characteristicDtos) {
            if (!StringUtils.hasText(charDto.getName())) {
                throw new BadRequestException("Each characteristic must have a name");
            }
            if (!StringUtils.hasText(charDto.getCharacteristicId())) {
                charDto.setCharacteristicId("C_" + model.getQualityModelId() + "_" + UUID.randomUUID());
            }

            QualityCharacteristic characteristic = new QualityCharacteristic();
            characteristic.setCharacteristicId(charDto.getCharacteristicId());
            characteristic.setParentModel(model);
            characteristic.setName(charDto.getName().trim());
            characteristic.setDescription(charDto.getDescription());
            characteristic.setWeight(charDto.getWeight());
            characteristic.setDisplayOrder(charDto.getDisplayOrder() != null ? charDto.getDisplayOrder() : charOrder);
            qualityCharacteristicRepository.saveAndFlush(characteristic);

            persistSubcharacteristics(characteristic, charDto.getSubcharacteristics());
            charOrder++;
        }
    }

    private void persistSubcharacteristics(
            QualityCharacteristic characteristic,
            List<QualityModelFullDto.SubcharacteristicDto> subcharacteristicDtos) {
        if (subcharacteristicDtos == null) {
            return;
        }

        int subOrder = 0;
        for (QualityModelFullDto.SubcharacteristicDto subDto : subcharacteristicDtos) {
            if (!StringUtils.hasText(subDto.getName())) {
                throw new BadRequestException("Each sub-characteristic must have a name");
            }
            if (!StringUtils.hasText(subDto.getSubcharacteristicId())) {
                subDto.setSubcharacteristicId("SC_" + characteristic.getCharacteristicId() + "_" + UUID.randomUUID());
            }

            QualitySubcharacteristic subcharacteristic = new QualitySubcharacteristic();
            subcharacteristic.setSubcharacteristicId(subDto.getSubcharacteristicId());
            subcharacteristic.setParentCharacteristic(characteristic);
            subcharacteristic.setName(subDto.getName().trim());
            subcharacteristic.setDescription(subDto.getDescription());
            subcharacteristic.setWeight(subDto.getWeight() != null ? subDto.getWeight() : BigDecimal.ONE);
            subcharacteristic.setDisplayOrder(subDto.getDisplayOrder() != null ? subDto.getDisplayOrder() : subOrder);
            qualitySubcharacteristicRepository.save(subcharacteristic);
            subOrder++;
        }
    }

    private void saveSnapshot(QualityModel model, User author, QualityModelFullDto dto, String changeNotes) {
        try {
            ModelVersion version = new ModelVersion();
            version.setQualityModel(model);
            version.setVersion(model.getVersion());
            version.setCreatedAt(LocalDateTime.now());
            version.setCreatedBy(author);
            version.setChangeNotes(changeNotes);
            version.setModelSnapshot(objectMapper.writeValueAsString(dto));
            modelVersionRepository.save(version);
        } catch (JsonProcessingException exception) {
            throw new BadRequestException("Could not serialize model snapshot");
        }
    }

    private Map<String, JsonNode> snapshotMeasuresById(String modelId) {
        JsonNode snapshot = readSnapshot(modelId);
        if (snapshot == null || !snapshot.has("measurableConcepts")) {
            return Map.of();
        }

        Map<String, JsonNode> measuresById = new HashMap<>();
        for (JsonNode concept : snapshot.path("measurableConcepts")) {
            for (JsonNode measure : concept.path("measures")) {
                JsonNode measureId = measure.get("measureId");
                if (measureId != null && !measureId.isNull()) {
                    measuresById.put(measureId.asText(), measure);
                }
            }
        }
        return measuresById;
    }

    private Map<String, String> snapshotConceptToSubcharMap(String modelId) {
        JsonNode snapshot = readSnapshot(modelId);
        if (snapshot == null || !snapshot.has("characteristics")) {
            return Map.of();
        }

        Map<String, String> mapping = new HashMap<>();
        for (JsonNode characteristic : snapshot.path("characteristics")) {
            for (JsonNode sub : characteristic.path("subcharacteristics")) {
                String subId = sub.path("subcharacteristicId").asText(null);
                for (JsonNode link : sub.path("linkedConcepts")) {
                    String mcId = link.path("measurableConceptId").asText(null);
                    if (mcId != null && subId != null) {
                        mapping.put(mcId, subId);
                    }
                }
            }
        }
        return mapping;
    }

    private void applySnapshotFields(String modelId, QualityModelFullDto dto) {
        JsonNode snapshot = readSnapshot(modelId);
        if (snapshot == null) {
            return;
        }

        dto.setPurpose(text(snapshot, "purpose"));
        dto.setScope(text(snapshot, "scope"));

        if (snapshot.has("ossAspects")) {
            List<QualityModelFullDto.OssAspectWeightDto> snapshotAspects = new ArrayList<>();
            for (JsonNode aspect : snapshot.path("ossAspects")) {
                snapshotAspects.add(new QualityModelFullDto.OssAspectWeightDto(
                        text(aspect, "ossAspectId"),
                        text(aspect, "aspectName"),
                        decimal(aspect, "weight"),
                        aspect.has("codeBased") && !aspect.get("codeBased").isNull()
                                ? aspect.get("codeBased").asBoolean()
                                : null));
            }
            if (!snapshotAspects.isEmpty()) {
                dto.setOssAspects(snapshotAspects);
            }
        }

        if (snapshot.has("informationNeed") && dto.getInformationNeed() == null) {
            JsonNode infoNeed = snapshot.path("informationNeed");
            dto.setInformationNeed(new QualityModelFullDto.InformationNeedDto(
                    text(infoNeed, "informationNeedId"),
                    text(infoNeed, "viewpoint"),
                    text(infoNeed, "qualityRequirement"),
                    text(infoNeed, "description"),
                    text(infoNeed, "expectedOutputType")));
        }

        if (snapshot.has("measurableConcepts")) {
            Map<String, QualityModelFullDto.MeasurableConceptDto> merged = dto.getMeasurableConcepts().stream()
                    .collect(Collectors.toMap(
                            QualityModelFullDto.MeasurableConceptDto::getMeasurableConceptId,
                            value -> value,
                            (left, right) -> left,
                            LinkedHashMap::new));

            for (JsonNode concept : snapshot.path("measurableConcepts")) {
                String measurableConceptId = text(concept, "measurableConceptId");
                if (!StringUtils.hasText(measurableConceptId)) {
                    continue;
                }
                QualityModelFullDto.MeasurableConceptDto existing = merged.get(measurableConceptId);
                List<QualityModelFullDto.MeasureDto> measures = new ArrayList<>();
                for (JsonNode measure : concept.path("measures")) {
                    measures.add(new QualityModelFullDto.MeasureDto(
                            text(measure, "measureId"),
                            text(measure, "name"),
                            text(measure, "definition"),
                            text(measure, "unit"),
                            decimal(measure, "weight")));
                }
                List<QualityModelFullDto.EntityDto> entities = new ArrayList<>();
                for (JsonNode entity : concept.path("entities")) {
                    entities.add(new QualityModelFullDto.EntityDto(
                            text(entity, "entityId"),
                            text(entity, "entityType"),
                            text(entity, "entityName"),
                            text(entity, "description"),
                            text(entity, "dataSource"),
                            text(entity, "relationType")));
                }

                QualityModelFullDto.MeasurableConceptDto enriched = new QualityModelFullDto.MeasurableConceptDto(
                        measurableConceptId,
                        existing != null ? existing.getName() : text(concept, "name"),
                        existing != null ? existing.getDefinition() : text(concept, "definition"),
                        existing != null ? existing.getOssAspectId() : text(concept, "ossAspectId"),
                        measures.isEmpty() && existing != null ? existing.getMeasures() : measures,
                        entities.isEmpty() && existing != null ? existing.getEntities() : entities);
                merged.put(measurableConceptId, enriched);
            }

            dto.setMeasurableConcepts(new ArrayList<>(merged.values()));
        }
    }

    private JsonNode readSnapshot(String modelId) {
        return modelVersionRepository.findTopByQualityModel_QualityModelIdOrderByVersionIdDesc(modelId)
                .map(ModelVersion::getModelSnapshot)
                .filter(StringUtils::hasText)
                .map(this::readJson)
                .orElse(null);
    }

    private JsonNode readJson(String json) {
        try {
            return objectMapper.readTree(json);
        } catch (JsonProcessingException exception) {
            return null;
        }
    }

    private QualityModelFullDto.InformationNeedDto toInformationNeedDto(InformationNeed informationNeed) {
        return new QualityModelFullDto.InformationNeedDto(
                informationNeed.getInformationNeedId(),
                informationNeed.getViewpoint(),
                informationNeed.getQualityRequirement(),
                informationNeed.getDescription(),
                informationNeed.getExpectedOutputType());
    }

    private QualityModelFullDto.MeasureDto toMeasureDto(Measure measure, JsonNode snapshotMeasure) {
        return new QualityModelFullDto.MeasureDto(
                measure.getMeasureId(),
                measure.getName(),
                measure.getDefinition(),
                snapshotMeasure != null ? text(snapshotMeasure, "unit") : null,
                snapshotMeasure != null ? decimal(snapshotMeasure, "weight") : null);
    }

    private QualityModelFullDto.EntityDto toEntityDto(EntityMeasurableRelation relation) {
        EntityRecord entity = relation.getEntity();
        return new QualityModelFullDto.EntityDto(
                entity.getEntityId(),
                entity.getEntityType(),
                entity.getEntityName(),
                entity.getDescription(),
                entity.getDataSource(),
                relation.getRelationType());
    }

    private Map<String, String> extractConceptToSubcharMapping(List<QualityModelFullDto.ImpactDto> impacts) {
        Map<String, String> mapping = new HashMap<>();
        if (impacts == null) {
            return mapping;
        }

        for (QualityModelFullDto.ImpactDto impact : impacts) {
            if (StringUtils.hasText(impact.getSourceMeasurableId()) && StringUtils.hasText(impact.getTargetSubcharId())) {
                mapping.putIfAbsent(impact.getSourceMeasurableId(), impact.getTargetSubcharId());
            }
        }
        return mapping;
    }

    private void assignAspect(MeasurableConcept measurableConcept, String ossAspectId) {
        if (!StringUtils.hasText(ossAspectId)) {
            return;
        }
        ossAspectRepository.findById(ossAspectId).ifPresent(measurableConcept::setOssAspect);
    }

    private User requireAuthor(Integer authorId) {
        if (authorId == null) {
            throw new BadRequestException("Author id is required");
        }
        return userRepository.findById(authorId)
                .orElseThrow(() -> new BadRequestException("Author not found: " + authorId));
    }

    private void validateBaseRequest(QualityModelFullDto req, boolean creating) {
        if (!StringUtils.hasText(req.getModelName())) {
            throw new BadRequestException("Model name is required");
        }
        if (!StringUtils.hasText(req.getVersion())) {
            throw new BadRequestException("Version is required");
        }
        if (creating) {
            if (!StringUtils.hasText(req.getQualityModelId())) {
                throw new BadRequestException("Quality model id is required");
            }
            if (qualityModelRepository.existsById(req.getQualityModelId())) {
                throw new BadRequestException("Quality model already exists: " + req.getQualityModelId());
            }
        }
    }

    private String defaultVersion(String version) {
        return StringUtils.hasText(version) ? version.trim() : "1.0";
    }

    private String defaultStatus(String status) {
        return StringUtils.hasText(status) ? status.trim() : "draft";
    }

    private String defaultText(String value, String fallback) {
        return StringUtils.hasText(value) ? value.trim() : fallback;
    }

    private QualityModelFullDto.InformationNeedDto deriveInformationNeed(QualityModelFullDto req, String modelId) {
        String purpose = StringUtils.hasText(req.getPurpose()) ? req.getPurpose().trim() : req.getDescription();
        String scope = StringUtils.hasText(req.getScope()) ? req.getScope().trim() : "OSS projects";
        return new QualityModelFullDto.InformationNeedDto(
                "IN_" + modelId,
                scope,
                defaultText(purpose, "Assess OSS quality"),
                req.getDescription(),
                "evaluation");
    }

    private QualityModelFullDto parseDslToDto(String dsl, Object authorIdValue) {
        List<String> lines = dsl.lines()
                .map(String::trim)
                .filter(line -> !line.isBlank() && !line.startsWith("//"))
                .toList();
        if (lines.isEmpty()) {
            throw new BadRequestException("DSL is empty");
        }

        String firstLine = lines.get(0);
        if (!firstLine.startsWith("model ")) {
            throw new BadRequestException("DSL must start with 'model <Name> {'");
        }

        String modelName = firstLine.replaceFirst("^model\\s+", "").replace("{", "").trim();
        if (!StringUtils.hasText(modelName)) {
            throw new BadRequestException("Model name is required in DSL");
        }

        String version = extractQuotedValue(lines, "version", "1.0");
        String description = extractQuotedValue(lines, "description", "");
        List<QualityModelFullDto.CharacteristicDto> characteristics = parseDslCharacteristics(lines, modelName);

        Integer authorId = null;
        if (authorIdValue instanceof Number number) {
            authorId = number.intValue();
        }

        QualityModelFullDto dto = new QualityModelFullDto();
        dto.setQualityModelId(slugify(modelName) + "-" + System.currentTimeMillis());
        dto.setModelName(modelName);
        dto.setVersion(version);
        dto.setDescription(description);
        dto.setAuthorId(authorId);
        dto.setStatus("draft");
        dto.setIsPublic(false);
        dto.setCharacteristics(characteristics);
        dto.setPurpose(description);
        dto.setScope("OSS projects");
        dto.setInformationNeed(deriveInformationNeed(dto, dto.getQualityModelId()));
        dto.setOssAspects(defaultAspectDtos(BigDecimal.valueOf(0.5), BigDecimal.valueOf(0.5)));
        dto.setMeasurableConcepts(new ArrayList<>());
        dto.setImpacts(new ArrayList<>());
        return dto;
    }

    private List<QualityModelFullDto.CharacteristicDto> parseDslCharacteristics(List<String> lines, String modelName) {
        List<QualityModelFullDto.CharacteristicDto> characteristics = new ArrayList<>();
        QualityModelFullDto.CharacteristicDto currentCharacteristic = null;
        int characteristicIndex = 0;
        int measureIndex = 0;

        for (String line : lines) {
            if (line.startsWith("characteristic ")) {
                if (currentCharacteristic != null) {
                    characteristics.add(currentCharacteristic);
                }
                String name = line.replaceFirst("^characteristic\\s+", "");
                name = name.split("\\(")[0].replace("{", "").trim();
                BigDecimal weight = extractNumeric(line, "weight", BigDecimal.ONE);
                currentCharacteristic = new QualityModelFullDto.CharacteristicDto(
                        "C_" + slugify(modelName) + "_" + characteristicIndex++,
                        name,
                        null,
                        weight,
                        null,
                        characteristics.size(),
                        new ArrayList<>());
                measureIndex = 0;
            } else if (line.startsWith("description:") && currentCharacteristic != null && currentCharacteristic.getDescription() == null) {
                currentCharacteristic.setDescription(extractQuotedValue(line));
            } else if (line.startsWith("measure ") && currentCharacteristic != null) {
                String measureName = line.replaceFirst("^measure\\s+", "");
                measureName = measureName.split("\\(")[0].replace("{", "").trim();
                BigDecimal measureWeight = extractNumeric(line, "weight", BigDecimal.ONE);
                QualityModelFullDto.SubcharacteristicDto sub = new QualityModelFullDto.SubcharacteristicDto(
                        "SC_" + currentCharacteristic.getCharacteristicId() + "_" + measureIndex,
                        measureName,
                        null,
                        measureWeight,
                        null,
                        measureIndex++);
                currentCharacteristic.getSubcharacteristics().add(sub);
            }
        }

        if (currentCharacteristic != null) {
            characteristics.add(currentCharacteristic);
        }

        if (characteristics.isEmpty()) {
            throw new BadRequestException("DSL must define at least one characteristic");
        }

        return characteristics;
    }

    private List<QualityModelFullDto.OssAspectWeightDto> defaultAspectDtos(BigDecimal codeWeight, BigDecimal communityWeight) {
        return List.of(
                new QualityModelFullDto.OssAspectWeightDto("CODE", "Code-based", codeWeight, true),
                new QualityModelFullDto.OssAspectWeightDto("COMM", "Community-based", communityWeight, false));
    }

    private String extractQuotedValue(List<String> lines, String field, String fallback) {
        for (String line : lines) {
            if (line.startsWith(field + ":")) {
                return extractQuotedValue(line);
            }
        }
        return fallback;
    }

    private String extractQuotedValue(String line) {
        int firstQuote = line.indexOf('"');
        int lastQuote = line.lastIndexOf('"');
        if (firstQuote >= 0 && lastQuote > firstQuote) {
            return line.substring(firstQuote + 1, lastQuote);
        }
        return line.substring(line.indexOf(':') + 1).trim();
    }

    private BigDecimal extractNumeric(String line, String key, BigDecimal fallback) {
        String marker = key + ":";
        int markerIndex = line.indexOf(marker);
        if (markerIndex < 0) {
            return fallback;
        }
        String numeric = line.substring(markerIndex + marker.length()).trim();
        numeric = numeric.replace(")", "").replace(",", "").trim();
        try {
            return new BigDecimal(numeric);
        } catch (NumberFormatException exception) {
            return fallback;
        }
    }

    private String slugify(String value) {
        return value.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
    }

    private String text(JsonNode node, String field) {
        JsonNode child = node.get(field);
        return child == null || child.isNull() ? null : child.asText();
    }

    private BigDecimal decimal(JsonNode node, String field) {
        JsonNode child = node.get(field);
        if (child == null || child.isNull()) {
            return null;
        }
        try {
            return child.isNumber() ? child.decimalValue() : new BigDecimal(child.asText());
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    private static List<QualityModelFullDto.CharacteristicDto> mapCharacteristics(QualityModel model) {
        if (model.getQualityCharacteristics() == null) {
            return List.of();
        }

        List<QualityCharacteristic> sortedChars = new ArrayList<>(model.getQualityCharacteristics());
        sortedChars.sort(Comparator.comparing(
                c -> c.getDisplayOrder() == null ? Integer.MAX_VALUE : c.getDisplayOrder()));

        return sortedChars.stream().map(ModelFullController::mapCharacteristic).toList();
    }

    private static QualityModelFullDto.CharacteristicDto mapCharacteristic(QualityCharacteristic characteristic) {
        List<QualityModelFullDto.SubcharacteristicDto> subcharacteristics = List.of();
        if (characteristic.getSubcharacteristics() != null) {
            List<QualitySubcharacteristic> sortedSubs = new ArrayList<>(characteristic.getSubcharacteristics());
            sortedSubs.sort(Comparator.comparing(
                    sub -> sub.getDisplayOrder() == null ? Integer.MAX_VALUE : sub.getDisplayOrder()));
            subcharacteristics = sortedSubs.stream().map(ModelFullController::mapSub).toList();
        }

        return new QualityModelFullDto.CharacteristicDto(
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

    private static QualityModelFullDto.SubcharacteristicDto mapSub(QualitySubcharacteristic subcharacteristic) {
        return new QualityModelFullDto.SubcharacteristicDto(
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
