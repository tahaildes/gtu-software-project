package com.campuslink.backend.flow.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlowNodeDTO {
    private Long id;
    private String nodeId;
    private String label;
    private Double positionX;
    private Double positionY;
    private String fieldA;
    private String fieldB;
    private String fieldC;
    private String fieldD;
}
