package com.campuslink.backend.report.controller;

import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import com.campuslink.backend.report.service.ReportService;
import com.campuslink.backend.report.service.ReportQueryService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Reports API", description = "Report management operations")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final ReportQueryService reportQueryService;

    @Operation(summary = "Create a report", description = "Submit a report for a product or a user.")
    @PostMapping("/create")
    public RestResponse<Void> createReport(@Valid @RequestBody ReportCreateRequestDTO dto) {
        User reporter = getCurrentUser();
        return reportService.create(dto, reporter);
    }

    @Operation(
        summary = "Search reports",
        description = "Dynamically searches reports using query filters, sorting and pagination (e.g., reporter_user_id.eq, is_active.bool, reason.ilike, sort=createdAt,desc, pageNo, pageSize)."
    )
    @PostMapping("/search")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
        description = "Dynamic report search filters",
        required = false,
        content = @io.swagger.v3.oas.annotations.media.Content(
            mediaType = "application/json",
            schema = @io.swagger.v3.oas.annotations.media.Schema(implementation = java.util.Map.class),
            examples = @io.swagger.v3.oas.annotations.media.ExampleObject(
                value = """
                    {
                      "pageNo": 0,
                      "pageSize": 20,
                      "reporter_first_name.ilike": "ahmet",
                      "reported_user_id.eq": 5,
                      "reported_product_id.eq": 12,
                      "is_active.bool": true,
                      "reason.ilike": "scam",
                      "sort": "createdAt,desc"
                    }
                    """
            )
        )
    )
    public org.springframework.http.ResponseEntity<org.springframework.data.domain.Page<com.campuslink.backend.report.entity.ReportView>> search(@org.springframework.web.bind.annotation.RequestBody java.util.Map<String, Object> filters) {
        // Only admin users may list reports
        Object principal = SecurityContextHolder.getContext().getAuthentication() != null
                ? SecurityContextHolder.getContext().getAuthentication().getPrincipal()
                : null;

        if (!(principal instanceof User)) {
            throw new BusinessException("Only admin users can list reports.", HttpStatus.FORBIDDEN);
        }

        User user = (User) principal;
        if (user.getRole() == null || user.getRole() != UserRole.ADMIN) {
            throw new BusinessException("Only admin users can list reports.", HttpStatus.FORBIDDEN);
        }

        return org.springframework.http.ResponseEntity.ok(reportQueryService.search(filters));
    }

    @Operation(summary = "Close a report", description = "Mark a report as closed (admin action) with admin notes.")
    @DeleteMapping("/delete")
    public RestResponse<Void> deleteReport(@RequestParam Long id,
                                           @RequestParam Long reviewerUserId,
                                           @RequestParam String adminNotes) {
        return reportService.delete(id, reviewerUserId, adminNotes);
    }

    private User getCurrentUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication() != null
                ? SecurityContextHolder.getContext().getAuthentication().getPrincipal()
                : null;

        if (!(principal instanceof User)) {
            throw new BusinessException("Authentication required.", HttpStatus.UNAUTHORIZED);
        }

        return (User) principal;
    }

}
