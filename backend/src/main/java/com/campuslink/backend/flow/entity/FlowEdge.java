package com.campuslink.backend.flow.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_flow_edges")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlowEdge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "EDGE_ID", nullable = false, unique = true, length = 100)
    private String edgeId; // UUID for React Flow

    @Column(name = "SOURCE_ID", nullable = false, length = 100)
    private String sourceId; // Source node ID

    @Column(name = "TARGET_ID", nullable = false, length = 100)
    private String targetId; // Target node ID

    @Column(name = "RULE_A", columnDefinition = "text")
    private String ruleA;

    @Column(name = "RULE_B", columnDefinition = "text")
    private String ruleB;

    @Column(name = "RULE_C", columnDefinition = "text")
    private String ruleC;

    @Column(name = "EDGE_TYPE", length = 50)
    private String edgeType; // "horizontal" or "vertical"

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;
}
