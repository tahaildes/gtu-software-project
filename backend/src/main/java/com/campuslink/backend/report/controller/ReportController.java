package com.campuslink.backend.report.controller;

import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import com.campuslink.backend.report.service.ReportService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Reports API", description = "Report management operations")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @Operation(summary = "Create a report", description = "Submit a report for a product or a user.")
    @PostMapping("/create")
    public RestResponse<Void> createReport(@Valid @RequestBody ReportCreateRequestDTO dto) {
        return reportService.create(dto);
    }

}
