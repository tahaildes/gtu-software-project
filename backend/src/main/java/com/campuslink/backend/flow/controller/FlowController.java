package com.campuslink.backend.flow.controller;

import com.campuslink.backend.flow.dto.FlowEdgeDTO;
import com.campuslink.backend.flow.dto.FlowNodeDTO;
import com.campuslink.backend.flow.service.FlowService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/flow")
@RequiredArgsConstructor
public class FlowController {

    private final FlowService flowService;

    // ========== NODE ENDPOINTS ==========

    @GetMapping("/nodes")
    public ResponseEntity<RestResponse<List<FlowNodeDTO>>> getAllNodes() {
        List<FlowNodeDTO> nodes = flowService.getAllNodes();
        return ResponseEntity.ok(RestResponse.success(nodes, "Nodes retrieved successfully"));
    }

    @GetMapping("/nodes/{id}")
    public ResponseEntity<RestResponse<FlowNodeDTO>> getNodeById(@PathVariable Long id) {
        FlowNodeDTO node = flowService.getNodeById(id);
        return ResponseEntity.ok(RestResponse.success(node, "Node retrieved successfully"));
    }

    @PostMapping("/nodes")
    public ResponseEntity<RestResponse<FlowNodeDTO>> createNode(@RequestBody FlowNodeDTO dto) {
        FlowNodeDTO createdNode = flowService.createNode(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(RestResponse.success(createdNode, "Node created successfully"));
    }

    @PutMapping("/nodes/{id}")
    public ResponseEntity<RestResponse<FlowNodeDTO>> updateNode(
            @PathVariable Long id,
            @RequestBody FlowNodeDTO dto) {
        FlowNodeDTO updatedNode = flowService.updateNode(id, dto);
        return ResponseEntity.ok(RestResponse.success(updatedNode, "Node updated successfully"));
    }

    @DeleteMapping("/nodes/{id}")
    public ResponseEntity<RestResponse<Void>> deleteNode(@PathVariable Long id) {
        flowService.deleteNode(id);
        return ResponseEntity.ok(RestResponse.success(null, "Node deleted successfully"));
    }

    // ========== EDGE ENDPOINTS ==========

    @GetMapping("/edges")
    public ResponseEntity<RestResponse<List<FlowEdgeDTO>>> getAllEdges() {
        List<FlowEdgeDTO> edges = flowService.getAllEdges();
        return ResponseEntity.ok(RestResponse.success(edges, "Edges retrieved successfully"));
    }

    @GetMapping("/edges/{id}")
    public ResponseEntity<RestResponse<FlowEdgeDTO>> getEdgeById(@PathVariable Long id) {
        FlowEdgeDTO edge = flowService.getEdgeById(id);
        return ResponseEntity.ok(RestResponse.success(edge, "Edge retrieved successfully"));
    }

    @PostMapping("/edges")
    public ResponseEntity<RestResponse<FlowEdgeDTO>> createEdge(@RequestBody FlowEdgeDTO dto) {
        FlowEdgeDTO createdEdge = flowService.createEdge(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(RestResponse.success(createdEdge, "Edge created successfully"));
    }

    @PutMapping("/edges/{id}")
    public ResponseEntity<RestResponse<FlowEdgeDTO>> updateEdge(
            @PathVariable Long id,
            @RequestBody FlowEdgeDTO dto) {
        FlowEdgeDTO updatedEdge = flowService.updateEdge(id, dto);
        return ResponseEntity.ok(RestResponse.success(updatedEdge, "Edge updated successfully"));
    }

    @DeleteMapping("/edges/{id}")
    public ResponseEntity<RestResponse<Void>> deleteEdge(@PathVariable Long id) {
        flowService.deleteEdge(id);
        return ResponseEntity.ok(RestResponse.success(null, "Edge deleted successfully"));
    }
}
