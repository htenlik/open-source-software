package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "MODEL_SHARING")
public class ModelSharing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "sharing_id")
    private Integer sharingId;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "quality_model_id", nullable = false)
    private QualityModel qualityModel;

    @ManyToOne
    @JoinColumn(name = "shared_with_user_id", nullable = false)
    private User sharedWithUser;

    @Column(name = "permission_level", nullable = false, length = 20)
    private String permissionLevel;

    @Column(name = "shared_at", nullable = false)
    private LocalDateTime sharedAt;

    @ManyToOne
    @JoinColumn(name = "shared_by", nullable = false)
    private User sharedBy;
}
