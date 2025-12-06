package com.campuslink.backend.auction.bids.service;

import com.campuslink.backend.auction.bids.entity.AuctionBidView;
import com.campuslink.backend.auction.bids.repository.AuctionBidViewRepository;
import com.campuslink.backend.common.query.BaseQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuctionBidQueryService extends BaseQueryService<AuctionBidView> {

    private final AuctionBidViewRepository auctionBidViewRepository;

    @Override
    protected Page<AuctionBidView> execute(Specification<AuctionBidView> spec, Pageable pageable) {
        return auctionBidViewRepository.findAll(spec, pageable);
    }
}
