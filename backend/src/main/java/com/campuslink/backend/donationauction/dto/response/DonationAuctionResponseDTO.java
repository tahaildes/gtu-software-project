package com.campuslink.backend.donationauction.dto.response;

import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DonationAuctionResponseDTO {

    private Long id;
    private Long productId;
    private Integer startingPoints;
    private Integer currentPoints;
    private Integer minimumBidIncrement;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private DonationAuctionStatus status;
    private Long winnerUserId;
    private String winnerUserFirstName;
    private String winnerUserLastName;
    private Integer totalBidCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
