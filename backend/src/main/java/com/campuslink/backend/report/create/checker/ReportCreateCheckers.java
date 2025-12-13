package com.campuslink.backend.report.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class ReportCreateCheckers {

    public void check(@Valid final ReportCreateRequestDTO dto) {
        checkTarget(dto);
    }

    private void checkTarget(final ReportCreateRequestDTO dto) {
        if (dto.reportedProductId() == null && dto.reportedUserId() == null) {
            throw new BusinessException("Either reportedProductId or reportedUserId must be provided.");
        }
    }

}
