package com.campuslink.backend.stats.service;

import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductViewRepository;
import com.campuslink.backend.report.repository.ReportViewRepository;
import com.campuslink.backend.stats.dto.AdminStatsResponseDTO;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdminStatsService {

    private final ProductViewRepository productViewRepository;
    private final UserRepository userRepository;
    private final ReportViewRepository reportViewRepository;

    /**
     * Get admin dashboard statistics with weekly change percentages.
     * Compares current week data with previous week to calculate trends.
     */
    public AdminStatsResponseDTO getStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime oneWeekAgo = now.minusWeeks(1);
        LocalDateTime twoWeeksAgo = now.minusWeeks(2);

        // Current totals
        long totalListings = productViewRepository.countByStatus(ProductStatus.ACTIVE);
        long totalUsers = userRepository.count();
        long pendingComplaints = reportViewRepository.countByIsActive(true);

        // This week's new items (created in last 7 days)
        long listingsThisWeek = productViewRepository.countByStatusAndCreatedAtAfter(ProductStatus.ACTIVE, oneWeekAgo);
        long usersThisWeek = userRepository.countByCreatedAtAfter(oneWeekAgo);
        long complaintsThisWeek = reportViewRepository.countByIsActiveAndCreatedAtAfter(true, oneWeekAgo);

        // Last week's new items (created between 14 and 7 days ago)
        long listingsLastWeek = productViewRepository.countByStatusAndCreatedAtBetween(ProductStatus.ACTIVE,
                twoWeeksAgo, oneWeekAgo);
        long usersLastWeek = userRepository.countByCreatedAtBetween(twoWeeksAgo, oneWeekAgo);
        long complaintsLastWeek = reportViewRepository.countByIsActiveAndCreatedAtBetween(true, twoWeeksAgo,
                oneWeekAgo);

        // Calculate percentage changes
        double listingsChange = calculatePercentageChange(listingsLastWeek, listingsThisWeek);
        double usersChange = calculatePercentageChange(usersLastWeek, usersThisWeek);
        double complaintsChange = calculatePercentageChange(complaintsLastWeek, complaintsThisWeek);

        return AdminStatsResponseDTO.builder()
                .totalListings(totalListings)
                .totalUsers(totalUsers)
                .pendingComplaints(pendingComplaints)
                .listingsChange(listingsChange)
                .usersChange(usersChange)
                .complaintsChange(complaintsChange)
                .build();
    }

    /**
     * Calculate percentage change between previous and current values.
     * Returns 0 if previous value is 0 to avoid division by zero.
     * Rounds to 1 decimal place.
     */
    private double calculatePercentageChange(long previous, long current) {
        if (previous == 0) {
            return current > 0 ? 100.0 : 0.0;
        }
        double change = ((double) (current - previous) / previous) * 100;
        return Math.round(change * 10.0) / 10.0; // Round to 1 decimal
    }
}
