package com.campuslink.backend.flow.service;

import com.campuslink.backend.flow.dto.FlowEdgeDTO;
import com.campuslink.backend.flow.dto.FlowNodeDTO;
import com.campuslink.backend.flow.entity.FlowEdge;
import com.campuslink.backend.flow.entity.FlowNode;
import com.campuslink.backend.flow.repository.FlowEdgeRepository;
import com.campuslink.backend.flow.repository.FlowNodeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FlowService {

    private final FlowNodeRepository flowNodeRepository;
    private final FlowEdgeRepository flowEdgeRepository;

    // ========== NODE OPERATIONS ==========

    public List<FlowNodeDTO> getAllNodes() {
        return flowNodeRepository.findAll().stream()
                .map(this::convertNodeToDTO)
                .collect(Collectors.toList());
    }

    public FlowNodeDTO getNodeById(Long id) {
        FlowNode node = flowNodeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Node not found with id: " + id));
        return convertNodeToDTO(node);
    }

    @Transactional
    public FlowNodeDTO createNode(FlowNodeDTO dto) {
        FlowNode node = FlowNode.builder()
                .nodeId(dto.getNodeId())
                .label(dto.getLabel())
                .positionX(dto.getPositionX())
                .positionY(dto.getPositionY())
                .fieldA(dto.getFieldA())
                .fieldB(dto.getFieldB())
                .fieldC(dto.getFieldC())
                .fieldD(dto.getFieldD())
                .build();

        FlowNode savedNode = flowNodeRepository.save(node);
        return convertNodeToDTO(savedNode);
    }

    @Transactional
    public FlowNodeDTO updateNode(Long id, FlowNodeDTO dto) {
        FlowNode node = flowNodeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Node not found with id: " + id));

        node.setLabel(dto.getLabel());
        node.setPositionX(dto.getPositionX());
        node.setPositionY(dto.getPositionY());
        node.setFieldA(dto.getFieldA());
        node.setFieldB(dto.getFieldB());
        node.setFieldC(dto.getFieldC());
        node.setFieldD(dto.getFieldD());

        FlowNode updatedNode = flowNodeRepository.save(node);
        return convertNodeToDTO(updatedNode);
    }

    @Transactional
    public void deleteNode(Long id) {
        if (!flowNodeRepository.existsById(id)) {
            throw new RuntimeException("Node not found with id: " + id);
        }
        flowNodeRepository.deleteById(id);
    }

    // ========== EDGE OPERATIONS ==========

    public List<FlowEdgeDTO> getAllEdges() {
        return flowEdgeRepository.findAll().stream()
                .map(this::convertEdgeToDTO)
                .collect(Collectors.toList());
    }

    public FlowEdgeDTO getEdgeById(Long id) {
        FlowEdge edge = flowEdgeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Edge not found with id: " + id));
        return convertEdgeToDTO(edge);
    }

    @Transactional
    public FlowEdgeDTO createEdge(FlowEdgeDTO dto) {
        FlowEdge edge = FlowEdge.builder()
                .edgeId(dto.getEdgeId())
                .sourceId(dto.getSourceId())
                .targetId(dto.getTargetId())
                .ruleA(dto.getRuleA())
                .ruleB(dto.getRuleB())
                .ruleC(dto.getRuleC())
                .edgeType(dto.getEdgeType())
                .build();

        FlowEdge savedEdge = flowEdgeRepository.save(edge);
        return convertEdgeToDTO(savedEdge);
    }

    @Transactional
    public FlowEdgeDTO updateEdge(Long id, FlowEdgeDTO dto) {
        FlowEdge edge = flowEdgeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Edge not found with id: " + id));

        edge.setRuleA(dto.getRuleA());
        edge.setRuleB(dto.getRuleB());
        edge.setRuleC(dto.getRuleC());
        edge.setEdgeType(dto.getEdgeType());

        FlowEdge updatedEdge = flowEdgeRepository.save(edge);
        return convertEdgeToDTO(updatedEdge);
    }

    @Transactional
    public void deleteEdge(Long id) {
        if (!flowEdgeRepository.existsById(id)) {
            throw new RuntimeException("Edge not found with id: " + id);
        }
        flowEdgeRepository.deleteById(id);
    }

    // ========== CONVERTER METHODS ==========

    private FlowNodeDTO convertNodeToDTO(FlowNode node) {
        return FlowNodeDTO.builder()
                .id(node.getId())
                .nodeId(node.getNodeId())
                .label(node.getLabel())
                .positionX(node.getPositionX())
                .positionY(node.getPositionY())
                .fieldA(node.getFieldA())
                .fieldB(node.getFieldB())
                .fieldC(node.getFieldC())
                .fieldD(node.getFieldD())
                .build();
    }

    private FlowEdgeDTO convertEdgeToDTO(FlowEdge edge) {
        return FlowEdgeDTO.builder()
                .id(edge.getId())
                .edgeId(edge.getEdgeId())
                .sourceId(edge.getSourceId())
                .targetId(edge.getTargetId())
                .ruleA(edge.getRuleA())
                .ruleB(edge.getRuleB())
                .ruleC(edge.getRuleC())
                .edgeType(edge.getEdgeType())
                .build();
    }
}
