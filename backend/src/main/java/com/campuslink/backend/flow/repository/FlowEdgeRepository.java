package com.campuslink.backend.flow.repository;

import com.campuslink.backend.flow.entity.FlowEdge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FlowEdgeRepository extends JpaRepository<FlowEdge, Long> {
    Optional<FlowEdge> findByEdgeId(String edgeId);

    void deleteByEdgeId(String edgeId);
}
