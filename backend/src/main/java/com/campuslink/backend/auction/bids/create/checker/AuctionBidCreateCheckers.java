package com.campuslink.backend.auction.bids.create.checker;

import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@RequiredArgsConstructor
@Component
public class AuctionBidCreateCheckers {

    public void check(Auction auction, AuctionBidCreateRequestDTO dto, User bidderUser) {
        checkAuctionIsStillOpen(auction);
        checkBidderIsNotOwnProductOwner(auction, bidderUser);
        checkBidGreaterThanCurrentPrice(auction, dto);
    }

    private void checkAuctionIsStillOpen(Auction auction) {
        if (!AuctionStatus.ACTIVE.equals(auction.getStatus())) {
            throw new BusinessException("Bu açık artırma artık aktif değil.");
        }

        LocalDateTime endTime = auction.getEndTime();
        if (endTime != null && LocalDateTime.now().isAfter(endTime)) {
            throw new BusinessException("Açık artırma süresi dolduğu için yeni teklif verilemez.");
        }
    }

    public void checkBidderIsNotOwnProductOwner(Auction auction, User bidderUser) {

        if (auction.getProduct() != null
                && auction.getProduct().getUser() != null
                && auction.getProduct().getUser().getId().equals(bidderUser.getId())) {
            throw new BusinessException("Kendi ürününüze teklif veremezsiniz.");
        }
    }

    public void checkBidGreaterThanCurrentPrice(Auction auction, AuctionBidCreateRequestDTO dto) {

        BigDecimal bidAmount = dto.bidAmount();
        BigDecimal currentPrice = auction.getCurrentPrice();
        BigDecimal minIncrement = auction.getMinimumBidIncrement();
        BigDecimal minAllowed = currentPrice.add(minIncrement);

        if (bidAmount.compareTo(minAllowed) < 0) {
            throw new BusinessException(
                    String.format(
                            "Yeni teklif, minimum artış kuralını sağlamıyor. " +
                                    "En az %s veya üzeri olmalıdır.",
                            minAllowed.toPlainString()
                    )
            );
        }
    }
}
