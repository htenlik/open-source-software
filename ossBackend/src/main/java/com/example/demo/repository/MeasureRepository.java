package com.example.demo.repository;

import com.example.demo.model.Measure;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasureRepository extends JpaRepository<Measure, String> {}
