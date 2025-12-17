package com.campuslink.backend.product.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@RequiredArgsConstructor
@Component
public class ProductCreateCheckers {

    public void check(final ProductCreateRequestDTO dto) {
        checkUniversalRules(dto);
        checkAuctionRules(dto);
        checkDonationRules(dto);
    }

    private void checkUniversalRules(ProductCreateRequestDTO dto) {
        if (Boolean.TRUE.equals(dto.isFree()) && dto.price().doubleValue() > 0) {
            throw new BusinessException("For free products, the price must be 0.");
        }

        if (dto.title() == null || dto.title().isBlank()) {
            throw new BusinessException("Title cannot be empty.");
        }

        if (dto.description() == null || dto.description().isBlank()) {
            throw new BusinessException("Description cannot be empty.");
        }
    }

    private void checkAuctionRules(ProductCreateRequestDTO dto) {
        if (!dto.isAuction()) {
            return;
        }

        BigDecimal startingPrice = dto.auctionStartingPrice();
        if (startingPrice == null || startingPrice.compareTo(BigDecimal.ZERO) <= 0) {
            if (dto.price() == null || dto.price().compareTo(BigDecimal.ZERO) <= 0) {
                throw new BusinessException("Auction starting price must be greater than 0.");
            }
        }

        Integer durationDays = dto.auctionDurationDays();
        if (durationDays != null && (durationDays < 1 || durationDays > 30)) {
            throw new BusinessException("Auction duration must be between 1 and 30 days.");
        }

        if (dto.auctionMinimumBidIncrement() != null &&
                dto.auctionMinimumBidIncrement().compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException("Minimum bid increment cannot be negative.");
        }
    }

    private void checkDonationRules(ProductCreateRequestDTO dto) {
        if (!dto.isDonation()) {
            return;
        }

        if (!Boolean.TRUE.equals(dto.isFree())) {
            throw new BusinessException("Donation products must be marked as free.");
        }

        Integer durationDays = dto.donationDurationDays();
        if (durationDays != null && (durationDays < 1 || durationDays > 30)) {
            throw new BusinessException("Donation duration must be between 1 and 30 days.");
        }

        if (dto.donationStartingPoints() != null && dto.donationStartingPoints() < 0) {
            throw new BusinessException("Donation starting points cannot be negative.");
        }
    }
}