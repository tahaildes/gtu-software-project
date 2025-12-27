package com.campuslink.backend.report.repository;

import com.campuslink.backend.report.entity.ReportView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface ReportViewRepository extends JpaRepository<ReportView, Long>, JpaSpecificationExecutor<ReportView> {

    // Statistics methods
    long countByIsActive(Boolean isActive);

    long countByIsActiveAndCreatedAtAfter(Boolean isActive, LocalDateTime date);

    long countByIsActiveAndCreatedAtBetween(Boolean isActive, LocalDateTime startDate, LocalDateTime endDate);
}
