package com.campuslink.backend.donationauction.service;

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
}
