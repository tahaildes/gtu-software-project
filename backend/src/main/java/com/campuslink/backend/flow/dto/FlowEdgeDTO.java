package com.campuslink.backend.flow.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlowEdgeDTO {
    private Long id;
    private String edgeId;
    private String sourceId;
    private String targetId;
    private String ruleA;
    private String ruleB;
    private String ruleC;
    private String edgeType;
}
