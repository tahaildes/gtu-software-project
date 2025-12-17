package com.campuslink.backend.report.repository;

import com.campuslink.backend.report.entity.ReportView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface ReportViewRepository extends JpaRepository<ReportView, Long>, JpaSpecificationExecutor<ReportView> {

}
