package com.campuslink.backend.report.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotBlank;

public record ReportCreateRequestDTO(

        @NotNull
        Long reporterUserId,

        Long reportedProductId,

        Long reportedUserId,

        @NotBlank(message = "Report reason is required.")
        @Size(max = 20, message = "Reason must be at most 20 characters.")
        String reason,

        @Size(max = 1000, message = "Description can be at most 1000 characters.")
        String description

) {
}
