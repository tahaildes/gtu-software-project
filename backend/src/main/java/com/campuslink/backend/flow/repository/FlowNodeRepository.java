package com.campuslink.backend.flow.repository;

import com.campuslink.backend.flow.entity.FlowNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FlowNodeRepository extends JpaRepository<FlowNode, Long> {
    Optional<FlowNode> findByNodeId(String nodeId);

    void deleteByNodeId(String nodeId);
}
