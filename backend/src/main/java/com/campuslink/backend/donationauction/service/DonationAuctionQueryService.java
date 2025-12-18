package com.campuslink.backend.donationauction.service;

import com.campuslink.backend.donationauction.dto.response.DonationAuctionResponseDTO;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.donationauction.repository.DonationAuctionRepository;
import com.campuslink.backend.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class DonationAuctionQueryService {

    private final DonationAuctionRepository donationAuctionRepository;

    /**
     * Find donation auction by ID
     */
    public DonationAuction findById(Long id) {
        return donationAuctionRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Bağış açık artırması bulunamadı: " + id));
    }

    /**
     * Find donation auction by product ID
     */
    public DonationAuction findByProductId(Long productId) {
        return donationAuctionRepository.findByProductId(productId)
                .orElseThrow(() -> new BusinessException(
                        "Bu ürün için bağış açık artırması bulunamadı: " + productId));
    }

    /**
     * Find all donation auctions
     */
    public List<DonationAuction> findAll() {
        return donationAuctionRepository.findAll();
    }

    /**
     * ========== DTO Response Methods ==========
     */

    /**
     * Find donation auction by ID as DTO
     */
    public DonationAuctionResponseDTO findByIdAsDTO(Long id) {
        return toDTO(findById(id));
    }

    /**
     * Find donation auction by product ID as DTO
     */
    public DonationAuctionResponseDTO findByProductIdAsDTO(Long productId) {
        return toDTO(findByProductId(productId));
    }

    /**
     * Find all donation auctions as DTOs
     */
    public List<DonationAuctionResponseDTO> findAllAsDTO() {
        return findAll().stream()
                .map(this::toDTO)
                .toList();
    }

    /**
     * Convert entity to DTO
     */
    private DonationAuctionResponseDTO toDTO(DonationAuction auction) {
        return DonationAuctionResponseDTO.builder()
                .id(auction.getId())
                .productId(auction.getProduct().getId())
                .startingPoints(auction.getStartingPoints())
                .currentPoints(auction.getCurrentPoints())
                .minimumBidIncrement(auction.getMinimumBidIncrement())
                .startTime(auction.getStartTime())
                .endTime(auction.getEndTime())
                .status(auction.getStatus())
                .winnerUserId(auction.getWinnerUser() != null ? auction.getWinnerUser().getId() : null)
                .winnerUserFirstName(auction.getWinnerUser() != null ? auction.getWinnerUser().getFirstName() : null)
                .winnerUserLastName(auction.getWinnerUser() != null ? auction.getWinnerUser().getLastName() : null)
                .totalBidCount(auction.getTotalBidCount())
                .createdAt(auction.getCreatedAt())
                .updatedAt(auction.getUpdatedAt())
                .build();
    }
}
