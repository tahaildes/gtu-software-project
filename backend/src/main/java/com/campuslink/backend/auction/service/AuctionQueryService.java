package com.campuslink.backend.auction.service;

import com.campuslink.backend.auction.entity.AuctionView;
import com.campuslink.backend.auction.repository.AuctionViewRepository;
import com.campuslink.backend.common.query.BaseQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuctionQueryService extends BaseQueryService<AuctionView> {

    private final AuctionViewRepository auctionViewRepository;

    @Override
    protected Page<AuctionView> execute(Specification<AuctionView> spec, Pageable pageable) {
        return auctionViewRepository.findAll(spec, pageable);
    }

    @Override
    protected Sort buildSort(Map<String, Object> filters) {
        if (!filters.containsKey("sort")) {
            // Use auctionId as default sort field instead of id
            return Sort.by(Sort.Direction.DESC, "auctionId");
        }
        return super.buildSort(filters);
    }
}
