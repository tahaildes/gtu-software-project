package com.campuslink.backend.stats.controller;

import com.campuslink.backend.stats.dto.AdminStatsResponseDTO;
import com.campuslink.backend.stats.service.AdminStatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/stats")
@Tag(name = "Admin Statistics API", description = "Admin dashboard statistics endpoints")
@RequiredArgsConstructor
public class AdminStatsController {

    private final AdminStatsService adminStatsService;

    @Operation(summary = "Get admin dashboard statistics", description = "Returns platform statistics including total counts and weekly percentage changes for listings, users, and complaints.")
    @GetMapping
    public ResponseEntity<AdminStatsResponseDTO> getStats() {
        return ResponseEntity.ok(adminStatsService.getStats());
    }
}
