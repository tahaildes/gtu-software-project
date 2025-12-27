package com.campuslink.backend.donationauction.bids.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DonationAuctionBidResponseDTO {

    private Long id;
    private Long donationAuctionId;
    private Long userId;
    private String userFirstName;
    private String userLastName;
    private String userProfilePhotoUrl;
    private Integer bidPoints;
    private Boolean isWinning;
    private LocalDateTime createdAt;
}
