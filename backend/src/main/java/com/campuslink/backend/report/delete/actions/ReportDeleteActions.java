package com.campuslink.backend.report.delete.actions;

import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.report.repository.ReportRepository;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@RequiredArgsConstructor
@Component
public class ReportDeleteActions {

    private final ReportRepository reportRepository;

    public void delete(final Report report, final User reviewer, final String adminNotes) {
        report.setIsActive(false);
        report.setAdminNotes(adminNotes);
        report.setReviewedBy(reviewer);
        report.setReviewedAt(LocalDateTime.now());


        reportRepository.save(report);
    }
}
