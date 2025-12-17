package com.campuslink.backend.report.service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.report.entity.ReportView;
import com.campuslink.backend.report.repository.ReportViewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReportQueryService extends BaseQueryService<ReportView> {

    private final ReportViewRepository reportViewRepository;

    @Override
    protected Page<ReportView> execute(Specification<ReportView> spec, Pageable pageable) {
        return reportViewRepository.findAll(spec, pageable);
    }
}
