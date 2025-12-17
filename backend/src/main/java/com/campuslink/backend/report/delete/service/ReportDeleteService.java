package com.campuslink.backend.report.delete.service;

import com.campuslink.backend.report.delete.actions.ReportDeleteActions;
import com.campuslink.backend.report.delete.checker.ReportDeleteCheckers;
import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ReportDeleteService {

    private final ReportDeleteActions reportDeleteActions;
    private final ReportDeleteCheckers reportDeleteCheckers;

    @Transactional
    public RestResponse<Void> deleteReport(final Report report, final User reviewer, final String adminNotes) {
        reportDeleteCheckers.check(report, reviewer);

        reportDeleteActions.delete(report, reviewer, adminNotes);

        return RestResponse.success(null, "Report closed successfully.");
    }
}
