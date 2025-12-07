package com.campuslink.backend.auction.bids.controller;

import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.bids.entity.AuctionBidView;
import com.campuslink.backend.auction.bids.service.AuctionBidQueryService;
import com.campuslink.backend.auction.bids.service.AuctionBidService;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auction-bids")
@Tag(name = "Auction Bid API", description = "Müzayede teklif işlemleri")
@RequiredArgsConstructor
public class AuctionBidController {

    private final AuctionBidService auctionBidService;
    private final AuctionBidQueryService auctionBidQueryService;

    // SEARCH
    @Operation(
            summary = "Search auction bids view",
            description = "Dynamically searches auction bid view details using query filters, sorting and pagination (e.g., auctionId.eq, userEmail.ilike, sort=bidCreatedAt,desc, pageNo, pageSize)."
    )
    @PostMapping("/search")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
            description = "Dynamic auction bid search filters",
            content = @Content(
                    mediaType = "application/json",
                    schema = @Schema(implementation = Map.class),
                    examples = @ExampleObject(
                            value = """
                                    {
                                      "pageNo": 0,
                                      "pageSize": 10,
                                      "userEmail.ilike": "test@gtu.edu.tr",
                                      "auctionStatus.eq": "ACTIVE",
                                      "sort": "bidCreatedAt,desc"
                                    }
                                    """
                    )
            )
    )
    public ResponseEntity<Page<AuctionBidView>> search(@RequestBody Map<String, Object> filters) {

        Object conditionVal = filters.get("auctionStatus.eq");
        if (conditionVal != null) {
            try {
                AuctionStatus status = AuctionStatus.valueOf(conditionVal.toString());
                filters.put("auctionStatus.eq", status);
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid auction status: " + conditionVal);
            }
        }

        return ResponseEntity.ok(auctionBidQueryService.search(filters));
    }

    @Operation(summary = "Yeni müzayede teklifi oluştur", description = "Belirtilen müzayedeye yeni bir teklif ekler.")
    @PostMapping("/create")
    public RestResponse<Long> createAuctionBid(@Valid @RequestBody AuctionBidCreateRequestDTO dto) {
        return auctionBidService.create(dto);
    }
}