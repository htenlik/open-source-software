package com.example.demo.controller;

import com.example.demo.controller.dto.QualityModelFullDto;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.NotFoundException;
import com.example.demo.service.ModelFullService;
import jakarta.transaction.Transactional;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    private final ModelFullService modelFullService;

    public ModelFullController(ModelFullService modelFullService) {
        this.modelFullService = modelFullService;
    }

    @GetMapping("/models-full/{modelId}")
    @Transactional
    public ResponseEntity<?> getFullModel(@PathVariable String modelId) {
        try {
            return ResponseEntity.ok(modelFullService.getFullModel(modelId));
        } catch (NotFoundException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/my-models-full/{userId}")
    @Transactional
    public java.util.List<QualityModelFullDto> getMyFullModels(@PathVariable Integer userId) {
        return modelFullService.getMyFullModels(userId);
    }

    @GetMapping("/models-full")
    @Transactional
    public java.util.List<QualityModelFullDto> getAccessibleFullModels() {
        return modelFullService.getAccessibleFullModels();
    }

    @PostMapping("/models/dsl/parse")
    public ResponseEntity<?> parseDsl(@RequestBody Map<String, Object> body) {
        try {
            return ResponseEntity.ok(modelFullService.parseDsl(body.get("dsl"), body.get("authorId")));
        } catch (BadRequestException exception) {
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
    }

    @PostMapping("/models-full")
    @Transactional
    public ResponseEntity<?> createFullModel(@RequestBody QualityModelFullDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(modelFullService.createFullModel(req));
    }

    @PutMapping("/models-full/{modelId}")
    @Transactional
    public ResponseEntity<?> updateFullModel(@PathVariable String modelId, @RequestBody QualityModelFullDto req) {
        try {
            return ResponseEntity.ok(modelFullService.updateFullModel(modelId, req));
        } catch (NotFoundException exception) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", exception.getMessage()));
        }
    }
}
