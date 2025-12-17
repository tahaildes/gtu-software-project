package com.campuslink.backend.donationauction.create.actions;

import com.campuslink.backend.donationauction.dto.request.DonationAuctionCreateRequestDTO;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.entity.DonationAuctionStatus;
import com.campuslink.backend.donationauction.repository.DonationAuctionRepository;
import com.campuslink.backend.product.entity.Product;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@AllArgsConstructor
@Component
@Slf4j
public class DonationAuctionCreateActions {

    private final DonationAuctionRepository donationAuctionRepository;

    @Transactional
    public DonationAuction create(final DonationAuctionCreateRequestDTO dto, final Product product) {
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(dto.durationDays());

        DonationAuction donationAuction = DonationAuction.builder()
                .product(product)
                .startingPoints(dto.startingPoints())
                .currentPoints(dto.startingPoints())
                .minimumBidIncrement(dto.minimumBidIncrement())
                .startTime(startTime)
                .endTime(endTime)
                .status(DonationAuctionStatus.ACTIVE)
                .totalBidCount(0)
                .build();

        donationAuction = donationAuctionRepository.save(donationAuction);

        log.info("Created donation auction {} for product {} with starting points {} and duration {} days",
                donationAuction.getId(), product.getId(), dto.startingPoints(), dto.durationDays());

        return donationAuction;
    }
}
