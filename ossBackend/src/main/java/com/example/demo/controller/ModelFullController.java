package com.example.demo.controller;

import com.example.demo.controller.dto.QualityModelFullDto;
import com.example.demo.model.InformationNeed;
import com.example.demo.model.MeasurableConcept;
import com.example.demo.model.MeasureMeasurable;
import com.example.demo.model.OssAspect;
import com.example.demo.model.QualityCharacteristic;
import com.example.demo.model.QualityModel;
import com.example.demo.model.QualitySubcharacteristic;
import com.example.demo.model.RelationImpact;
import com.example.demo.repository.MeasurableConceptRepository;
import com.example.demo.repository.MeasureMeasurableRepository;
import com.example.demo.repository.OssAspectRepository;
import com.example.demo.repository.QualityModelRepository;
import com.example.demo.repository.RelationImpactRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.demo.model.Measure;
import com.example.demo.model.MeasureMeasurable;
import com.example.demo.model.User;
import com.example.demo.repository.InformationNeedRepository;
import com.example.demo.repository.MeasureRepository;
import com.example.demo.repository.QualityCharacteristicRepository;
import com.example.demo.repository.QualitySubcharacteristicRepository;
import com.example.demo.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/api")
public class ModelFullController {

    private final QualityModelRepository qualityModelRepository;
    private final MeasurableConceptRepository measurableConceptRepository;
    private final MeasureMeasurableRepository measureMeasurableRepository;
    private final RelationImpactRepository relationImpactRepository;
    private final OssAspectRepository ossAspectRepository;
    private final UserRepository userRepository;
    private final InformationNeedRepository informationNeedRepository;
    private final MeasureRepository measureRepository;
    private final QualityCharacteristicRepository qualityCharacteristicRepository;
    private final QualitySubcharacteristicRepository qualitySubcharacteristicRepository;

public ModelFullController(
        QualityModelRepository qualityModelRepository,
        MeasurableConceptRepository measurableConceptRepository,
        MeasureMeasurableRepository measureMeasurableRepository,
        RelationImpactRepository relationImpactRepository,
        OssAspectRepository ossAspectRepository,
        UserRepository userRepository,
        InformationNeedRepository informationNeedRepository,
        MeasureRepository measureRepository,
        QualityCharacteristicRepository qualityCharacteristicRepository,
        QualitySubcharacteristicRepository qualitySubcharacteristicRepository) {

    this.qualityModelRepository = qualityModelRepository;
    this.measurableConceptRepository = measurableConceptRepository;
    this.measureMeasurableRepository = measureMeasurableRepository;
    this.relationImpactRepository = relationImpactRepository;
    this.ossAspectRepository = ossAspectRepository;

    this.userRepository = userRepository;
    this.informationNeedRepository = informationNeedRepository;
    this.measureRepository = measureRepository;
    this.qualityCharacteristicRepository = qualityCharacteristicRepository;
    this.qualitySubcharacteristicRepository = qualitySubcharacteristicRepository;
}


    @GetMapping("/models-full/{modelId}")
    public ResponseEntity<?> getFullModel(@PathVariable String modelId) {
        Optional<QualityModel> modelOpt = qualityModelRepository.findDetailedByQualityModelId(modelId);
        if (modelOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        QualityModel model = modelOpt.get();

        // 1) characteristics/subchars (reuse existing mapping logic style)
        List<QualityModelFullDto.CharacteristicDto> characteristics = mapCharacteristics(model);

        // 2) measurable concepts for this model
        List<MeasurableConcept> concepts =
                measurableConceptRepository.findByParentModel_QualityModelId(modelId);

        // 3) measures relations for this model, group by measurableConceptId
        List<MeasureMeasurable> measureLinks =
                measureMeasurableRepository.findByMeasurableConcept_ParentModel_QualityModelId(modelId);

        Map<String, List<QualityModelFullDto.MeasureDto>> measuresByConceptId =
                measureLinks.stream()
                        .collect(Collectors.groupingBy(
                                mm -> mm.getMeasurableConcept().getMeasurableConceptId(),
                                Collectors.mapping(
                                        mm -> new QualityModelFullDto.MeasureDto(
                                                mm.getMeasure().getMeasureId(),
                                                mm.getMeasure().getName(),
                                                mm.getMeasure().getDefinition()),
                                        Collectors.toList()
                                )));

        List<QualityModelFullDto.MeasurableConceptDto> measurableDtos =
                concepts.stream()
                        .map(mc -> new QualityModelFullDto.MeasurableConceptDto(
                                mc.getMeasurableConceptId(),
                                mc.getName(),
                                mc.getDefinition(),
                                mc.getOssAspect() != null ? mc.getOssAspect().getOssAspectId() : null,
                                measuresByConceptId.getOrDefault(mc.getMeasurableConceptId(), List.of())
                        ))
                        .collect(Collectors.toList());

        // 4) impacts for this model
        List<RelationImpact> impacts =
                relationImpactRepository.findBySourceMeasurable_ParentModel_QualityModelId(modelId);

        List<QualityModelFullDto.ImpactDto> impactDtos =
                impacts.stream()
                        .map(ri -> new QualityModelFullDto.ImpactDto(
                                ri.getImpactId(),
                                ri.getSourceMeasurable().getMeasurableConceptId(),
                                ri.getTargetSubcharacteristic().getSubcharacteristicId(),
                                ri.getImpactValue(),
                                ri.getRationale()
                        ))
                        .collect(Collectors.toList());

        // 5) information need (in your schema it's referenced by measurable_concept)
        QualityModelFullDto.InformationNeedDto infoNeedDto = null;
        if (!concepts.isEmpty()) {
            InformationNeed in = concepts.get(0).getInformationNeed();
            if (in != null) {
                infoNeedDto = new QualityModelFullDto.InformationNeedDto(
                        in.getInformationNeedId(),
                        in.getViewpoint(),
                        in.getQualityRequirement(),
                        in.getDescription(),
                        in.getExpectedOutputType()
                );
            }
        }

        // 6) oss aspects (demo: return all, UI can use ids + weights)
        List<OssAspect> aspects = ossAspectRepository.findAll();
        List<QualityModelFullDto.OssAspectWeightDto> aspectDtos =
                aspects.stream()
                        .map(a -> new QualityModelFullDto.OssAspectWeightDto(
                                a.getOssAspectId(),
                                a.getAspectName(),
                                a.getWeight(),
                                a.getCodeBased()
                        ))
                        .collect(Collectors.toList());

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
                characteristics
        );

        return ResponseEntity.ok(dto);
    }

    private static List<QualityModelFullDto.CharacteristicDto> mapCharacteristics(QualityModel model) {
        if (model.getQualityCharacteristics() == null) return List.of();

        // Sort by displayOrder if present
        List<QualityCharacteristic> sortedChars = new ArrayList<>(model.getQualityCharacteristics());
        sortedChars.sort(Comparator.comparing(
                c -> c.getDisplayOrder() == null ? Integer.MAX_VALUE : c.getDisplayOrder()));

        return sortedChars.stream()
                .map(ModelFullController::mapCharacteristic)
                .collect(Collectors.toList());
    }

    private static QualityModelFullDto.CharacteristicDto mapCharacteristic(QualityCharacteristic c) {
        List<QualityModelFullDto.SubcharacteristicDto> subs = List.of();
        if (c.getSubcharacteristics() != null) {
            List<QualitySubcharacteristic> sortedSubs = new ArrayList<>(c.getSubcharacteristics());
            sortedSubs.sort(Comparator.comparing(
                    s -> s.getDisplayOrder() == null ? Integer.MAX_VALUE : s.getDisplayOrder()));

            subs = sortedSubs.stream()
                    .map(ModelFullController::mapSub)
                    .collect(Collectors.toList());
        }

        return new QualityModelFullDto.CharacteristicDto(
                c.getCharacteristicId(),
                c.getName(),
                c.getDescription(),
                c.getWeight(),
                c.getStandardCharacteristic() != null ? c.getStandardCharacteristic().getStandardCharId() : null,
                c.getDisplayOrder(),
                subs
        );
    }

    private static QualityModelFullDto.SubcharacteristicDto mapSub(QualitySubcharacteristic s) {
        return new QualityModelFullDto.SubcharacteristicDto(
                s.getSubcharacteristicId(),
                s.getName(),
                s.getDescription(),
                s.getWeight(),
                s.getStandardCharacteristic() != null ? s.getStandardCharacteristic().getStandardCharId() : null,
                s.getDisplayOrder()
        );
    }

    @PostMapping("/models-full")
    @Transactional
    public ResponseEntity<?> createFullModel(@RequestBody QualityModelFullDto req) {

        // 1) author
        if (req.getAuthorId() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("authorId is required");
        }
        User author = userRepository.findById(req.getAuthorId())
                .orElse(null);
        if (author == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("authorId not found");
        }

        // 2) create base model (reuse existing fields)
        // If client didn't send qualityModelId, you can generate; but for demo require it.
        if (req.getQualityModelId() == null || req.getQualityModelId().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("qualityModelId is required");
        }

        // If already exists, reject to keep it simple
        if (qualityModelRepository.existsById(req.getQualityModelId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("qualityModelId already exists");
        }

        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        QualityModel model = new QualityModel();
        model.setQualityModelId(req.getQualityModelId());
        model.setModelName(req.getModelName());
        model.setDescription(req.getDescription());
        model.setVersion(req.getVersion() == null ? "1.0" : req.getVersion());
        model.setAuthor(author);
        model.setCreationDate(now);
        model.setLastModifiedDate(now);
        model.setIsPublic(req.getIsPublic() != null && req.getIsPublic());
        model.setStatus(req.getStatus() != null ? req.getStatus() : "draft");
        qualityModelRepository.save(model);

        persistCharacteristics(model, req.getCharacteristics());

        // 3) information need (optional but recommended)
        InformationNeed infoNeed = null;
        if (req.getInformationNeed() != null) {
            QualityModelFullDto.InformationNeedDto in = req.getInformationNeed();
            if (in.getInformationNeedId() == null || in.getInformationNeedId().isBlank()) {
                // demo: auto-generate
                in.setInformationNeedId("IN_" + req.getQualityModelId());
            }
            infoNeed = new InformationNeed(
                    in.getInformationNeedId(),
                    in.getViewpoint(),
                    in.getQualityRequirement(),
                    in.getDescription(),
                    in.getExpectedOutputType(),
                    null
            );
            informationNeedRepository.save(infoNeed);
        }

        // 4) measurable concepts + measures
        if (req.getMeasurableConcepts() != null) {
            for (QualityModelFullDto.MeasurableConceptDto mcDto : req.getMeasurableConcepts()) {

                if (mcDto.getMeasurableConceptId() == null || mcDto.getMeasurableConceptId().isBlank()) {
                    mcDto.setMeasurableConceptId("MC_" + req.getQualityModelId() + "_" + java.util.UUID.randomUUID());
                }

                MeasurableConcept mc = new MeasurableConcept();
                mc.setMeasurableConceptId(mcDto.getMeasurableConceptId());
                mc.setName(mcDto.getName());
                mc.setDefinition(mcDto.getDefinition());
                mc.setParentModel(model);

                if (infoNeed != null) {
                    mc.setInformationNeed(infoNeed);
                } else {
                    // If no infoNeed is provided, block for now to avoid FK errors
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("informationNeed is required when measurableConcepts are provided");
                }

                if (mcDto.getOssAspectId() != null) {
                    ossAspectRepository.findById(mcDto.getOssAspectId()).ifPresent(mc::setOssAspect);
                }

                measurableConceptRepository.save(mc);

                // measures for this measurable concept
                if (mcDto.getMeasures() != null) {
                    for (QualityModelFullDto.MeasureDto mDto : mcDto.getMeasures()) {
                        if (mDto.getMeasureId() == null || mDto.getMeasureId().isBlank()) {
                            mDto.setMeasureId("M_" + req.getQualityModelId() + "_" + java.util.UUID.randomUUID());
                        }

                        Measure measure = new Measure();
                        measure.setMeasureId(mDto.getMeasureId());
                        measure.setName(mDto.getName());
                        measure.setDefinition(mDto.getDefinition());
                        // Upsert-like: save works for new, if exists it updates
                        measureRepository.save(measure);

                        MeasureMeasurable link = new MeasureMeasurable();
                        link.setMeasure(measure);
                        link.setMeasurableConcept(mc);
                        measureMeasurableRepository.save(link);
                    }
                }
            }
        }

        // 5) impacts (optional)
        if (req.getImpacts() != null) {
            for (QualityModelFullDto.ImpactDto impDto : req.getImpacts()) {
                if (impDto.getImpactId() == null || impDto.getImpactId().isBlank()) {
                    impDto.setImpactId("IMP_" + req.getQualityModelId() + "_" + java.util.UUID.randomUUID());
                }

                MeasurableConcept source = measurableConceptRepository
                        .findById(impDto.getSourceMeasurableId()).orElse(null);
                if (source == null) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("impact source measurableConcept not found: " + impDto.getSourceMeasurableId());
                }

                QualitySubcharacteristic target = qualitySubcharacteristicRepository
                        .findById(impDto.getTargetSubcharId()).orElse(null);
                if (target == null) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("impact target subcharacteristic not found: " + impDto.getTargetSubcharId());
                }

                RelationImpact ri = new RelationImpact();
                ri.setImpactId(impDto.getImpactId());
                ri.setSourceMeasurable(source);
                ri.setTargetSubcharacteristic(target);
                ri.setImpactValue(impDto.getImpactValue());
                ri.setRationale(impDto.getRationale());
                relationImpactRepository.save(ri);
            }
        }

        // 6) oss aspect weights (optional) - demo hack: update global oss_aspect.weight
        if (req.getOssAspects() != null) {
            for (QualityModelFullDto.OssAspectWeightDto aDto : req.getOssAspects()) {
                if (aDto.getOssAspectId() == null) continue;
                ossAspectRepository.findById(aDto.getOssAspectId()).ifPresent(a -> {
                    if (aDto.getWeight() != null) a.setWeight(aDto.getWeight());
                    ossAspectRepository.save(a);
                });
            }
        }

        // Return full model (reuse GET)
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "created", "qualityModelId", req.getQualityModelId()));
    }

    @PutMapping("/models-full/{modelId}")
    @Transactional
    public ResponseEntity<?> updateFullModel(@PathVariable String modelId, @RequestBody QualityModelFullDto req) {

        QualityModel model = qualityModelRepository.findById(modelId).orElse(null);
        if (model == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("model not found: " + modelId);
        }

        // 1) update base fields (partial)
        if (req.getModelName() != null) model.setModelName(req.getModelName());
        if (req.getDescription() != null) model.setDescription(req.getDescription());
        if (req.getVersion() != null) model.setVersion(req.getVersion());
        if (req.getIsPublic() != null) model.setIsPublic(req.getIsPublic());
        if (req.getStatus() != null) model.setStatus(req.getStatus());

        if (req.getAuthorId() != null) {
            userRepository.findById(req.getAuthorId()).ifPresent(model::setAuthor);
        }

        model.setLastModifiedDate(java.time.LocalDateTime.now());
        qualityModelRepository.save(model);

        persistCharacteristics(model, req.getCharacteristics());

        // 2) wipe old graph (impacts -> measure links -> measurables)
        relationImpactRepository.deleteBySourceMeasurable_ParentModel_QualityModelId(modelId);
        measureMeasurableRepository.deleteByMeasurableConcept_ParentModel_QualityModelId(modelId);
        measurableConceptRepository.deleteByParentModel_QualityModelId(modelId);

        // 3) upsert information need (simple: replace if provided)
        InformationNeed infoNeed = null;
        if (req.getInformationNeed() != null) {
            QualityModelFullDto.InformationNeedDto in = req.getInformationNeed();
            if (in.getInformationNeedId() == null || in.getInformationNeedId().isBlank()) {
                in.setInformationNeedId("IN_" + modelId);
            }

            // If exists -> update, else create
            infoNeed = informationNeedRepository.findById(in.getInformationNeedId()).orElse(new InformationNeed());
            infoNeed.setInformationNeedId(in.getInformationNeedId());
            infoNeed.setViewpoint(in.getViewpoint());
            infoNeed.setQualityRequirement(in.getQualityRequirement());
            infoNeed.setDescription(in.getDescription());
            infoNeed.setExpectedOutputType(in.getExpectedOutputType());

            informationNeedRepository.save(infoNeed);
        }

        // 4) recreate measurables + measures
        if (req.getMeasurableConcepts() != null) {
            for (QualityModelFullDto.MeasurableConceptDto mcDto : req.getMeasurableConcepts()) {

                if (mcDto.getMeasurableConceptId() == null || mcDto.getMeasurableConceptId().isBlank()) {
                    mcDto.setMeasurableConceptId("MC_" + modelId + "_" + java.util.UUID.randomUUID());
                }

                MeasurableConcept mc = new MeasurableConcept();
                mc.setMeasurableConceptId(mcDto.getMeasurableConceptId());
                mc.setName(mcDto.getName());
                mc.setDefinition(mcDto.getDefinition());
                mc.setParentModel(model);

                if (infoNeed == null) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("informationNeed is required when measurableConcepts are provided");
                }
                mc.setInformationNeed(infoNeed);

                if (mcDto.getOssAspectId() != null) {
                    ossAspectRepository.findById(mcDto.getOssAspectId()).ifPresent(mc::setOssAspect);
                }

                measurableConceptRepository.save(mc);

                if (mcDto.getMeasures() != null) {
                    for (QualityModelFullDto.MeasureDto mDto : mcDto.getMeasures()) {

                        if (mDto.getMeasureId() == null || mDto.getMeasureId().isBlank()) {
                            mDto.setMeasureId("M_" + modelId + "_" + java.util.UUID.randomUUID());
                        }

                        Measure measure = measureRepository.findById(mDto.getMeasureId()).orElse(new Measure());
                        measure.setMeasureId(mDto.getMeasureId());
                        measure.setName(mDto.getName());
                        measure.setDefinition(mDto.getDefinition());
                        measureRepository.save(measure);

                        MeasureMeasurable link = new MeasureMeasurable();
                        link.setMeasure(measure);
                        link.setMeasurableConcept(mc);
                        measureMeasurableRepository.save(link);
                    }
                }
            }
        }

        // 5) recreate impacts
        if (req.getImpacts() != null) {
            for (QualityModelFullDto.ImpactDto impDto : req.getImpacts()) {
                if (impDto.getImpactId() == null || impDto.getImpactId().isBlank()) {
                    impDto.setImpactId("IMP_" + modelId + "_" + java.util.UUID.randomUUID());
                }

                MeasurableConcept source = measurableConceptRepository.findById(impDto.getSourceMeasurableId()).orElse(null);
                if (source == null) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("impact source measurableConcept not found: " + impDto.getSourceMeasurableId());
                }

                QualitySubcharacteristic target = qualitySubcharacteristicRepository.findById(impDto.getTargetSubcharId()).orElse(null);
                if (target == null) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("impact target subcharacteristic not found: " + impDto.getTargetSubcharId());
                }

                RelationImpact ri = new RelationImpact();
                ri.setImpactId(impDto.getImpactId());
                ri.setSourceMeasurable(source);
                ri.setTargetSubcharacteristic(target);
                ri.setImpactValue(impDto.getImpactValue());
                ri.setRationale(impDto.getRationale());
                relationImpactRepository.save(ri);
            }
        }

        // 6) optional aspect weights update
        if (req.getOssAspects() != null) {
            for (QualityModelFullDto.OssAspectWeightDto aDto : req.getOssAspects()) {
                if (aDto.getOssAspectId() == null) continue;
                ossAspectRepository.findById(aDto.getOssAspectId()).ifPresent(a -> {
                    if (aDto.getWeight() != null) a.setWeight(aDto.getWeight());
                    ossAspectRepository.save(a);
                });
            }
        }

        return ResponseEntity.ok(Map.of("message", "updated", "qualityModelId", modelId));
    }

    private void persistCharacteristics(
            QualityModel model, List<QualityModelFullDto.CharacteristicDto> characteristicDtos) {
        if (characteristicDtos == null) {
            return;
        }

        int charOrder = 0;
        for (QualityModelFullDto.CharacteristicDto charDto : characteristicDtos) {
            if (charDto.getCharacteristicId() == null || charDto.getCharacteristicId().isBlank()) {
                charDto.setCharacteristicId("C_" + model.getQualityModelId() + "_" + java.util.UUID.randomUUID());
            }

            QualityCharacteristic characteristic = qualityCharacteristicRepository
                    .findById(charDto.getCharacteristicId())
                    .orElse(new QualityCharacteristic());
            characteristic.setCharacteristicId(charDto.getCharacteristicId());
            characteristic.setParentModel(model);
            characteristic.setName(charDto.getName());
            characteristic.setDescription(charDto.getDescription());
            characteristic.setWeight(charDto.getWeight());
            characteristic.setDisplayOrder(
                    charDto.getDisplayOrder() != null ? charDto.getDisplayOrder() : charOrder);
            qualityCharacteristicRepository.save(characteristic);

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
            if (subDto.getSubcharacteristicId() == null || subDto.getSubcharacteristicId().isBlank()) {
                subDto.setSubcharacteristicId("SC_" + characteristic.getCharacteristicId() + "_" + java.util.UUID.randomUUID());
            }

            QualitySubcharacteristic subcharacteristic = qualitySubcharacteristicRepository
                    .findById(subDto.getSubcharacteristicId())
                    .orElse(new QualitySubcharacteristic());
            subcharacteristic.setSubcharacteristicId(subDto.getSubcharacteristicId());
            subcharacteristic.setParentCharacteristic(characteristic);
            subcharacteristic.setName(subDto.getName());
            subcharacteristic.setDescription(subDto.getDescription());
            subcharacteristic.setWeight(subDto.getWeight());
            subcharacteristic.setDisplayOrder(
                    subDto.getDisplayOrder() != null ? subDto.getDisplayOrder() : subOrder);
            qualitySubcharacteristicRepository.save(subcharacteristic);
            subOrder++;
        }
    }


}
