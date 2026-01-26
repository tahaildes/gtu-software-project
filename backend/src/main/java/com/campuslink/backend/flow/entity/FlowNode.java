package com.campuslink.backend.flow.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_flow_nodes")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlowNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "NODE_ID", nullable = false, unique = true, length = 100)
    private String nodeId; // UUID for React Flow

    @Column(name = "LABEL", nullable = false, length = 100)
    private String label; // Display name (e.g., "node-1")

    @Column(name = "POSITION_X")
    private Double positionX;

    @Column(name = "POSITION_Y")
    private Double positionY;

    @Column(name = "FIELD_A", columnDefinition = "text")
    private String fieldA;

    @Column(name = "FIELD_B", columnDefinition = "text")
    private String fieldB;

    @Column(name = "FIELD_C", columnDefinition = "text")
    private String fieldC;

    @Column(name = "FIELD_D", columnDefinition = "text")
    private String fieldD;

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;
}
