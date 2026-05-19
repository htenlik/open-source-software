package com.example.demo.repository;

import com.example.demo.model.QualityCharacteristic;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QualityCharacteristicRepository extends JpaRepository<QualityCharacteristic, String> {}
