package com.campuslink.backend.stats.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsResponseDTO {

    private long totalListings;
    private long totalUsers;
    private long pendingComplaints;

    private double listingsChange;
    private double usersChange;
    private double complaintsChange;
}
