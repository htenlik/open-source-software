package com.example.demo.repository;

import com.example.demo.model.EntityRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EntityRecordRepository extends JpaRepository<EntityRecord, String> {}
