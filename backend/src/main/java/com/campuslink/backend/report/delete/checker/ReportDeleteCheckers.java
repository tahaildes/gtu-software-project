package com.campuslink.backend.report.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class ReportDeleteCheckers {

    /**
     * Validate that report exists, is open and reviewer has ADMIN role.
     */
    public void check(final Report report, final User reviewer) {
        if (report == null) {
            throw new BusinessException("Report not found.");
        }

        if (Boolean.FALSE.equals(report.getIsActive())) {
            throw new BusinessException("Report is already closed.");
        }

        if (reviewer == null) {
            throw new BusinessException("Reviewer user not found.");
        }

        if (reviewer.getRole() == null) {
            throw new BusinessException("Reviewer has no role assigned.");
        }

        // Only ADMIN can perform report review/close
        if (reviewer.getRole() != UserRole.ADMIN) {
            throw new BusinessException("Only admin users can review/close reports.");
        }
    }
}
