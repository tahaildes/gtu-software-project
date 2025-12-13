package com.campuslink.backend.auction.bids.controller;

import com.campuslink.backend.auction.bids.dto.request.AuctionBidCreateRequestDTO;
import com.campuslink.backend.auction.bids.entity.AuctionBidView;
import com.campuslink.backend.auction.bids.service.AuctionBidQueryService;
import com.campuslink.backend.auction.bids.service.AuctionBidService;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.security.JwtTokenProvider;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auction-bids")
@Tag(name = "Auction Bid API", description = "Müzayede teklif işlemleri")
@RequiredArgsConstructor
public class AuctionBidController {

    private final AuctionBidService auctionBidService;
    private final AuctionBidQueryService auctionBidQueryService;
    private final JwtTokenProvider jwtTokenProvider;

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

    @Operation(
            summary = "Get my bids",
            description = "Returns the current user's auction bids with optional status filter and pagination."
    )
    @GetMapping("/my-bids")
    public ResponseEntity<Page<AuctionBidView>> getMyBids(
            HttpServletRequest request,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int pageNo,
            @RequestParam(defaultValue = "10") int pageSize
    ) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new BusinessException("Authorization header missing");
        }
        String token = authHeader.substring(7);
        Long userId = jwtTokenProvider.getUserId(token);

        Map<String, Object> filters = new HashMap<>();
        filters.put("userId.eq", userId);
        filters.put("pageNo", pageNo);
        filters.put("pageSize", pageSize);
        filters.put("sort", "bidCreatedAt,desc");

        if (status != null && !status.isEmpty() && !status.equalsIgnoreCase("All")) {
            try {
                AuctionStatus auctionStatus = AuctionStatus.valueOf(status.toUpperCase());
                filters.put("auctionStatus.eq", auctionStatus);
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid auction status: " + status);
            }
        }

        return ResponseEntity.ok(auctionBidQueryService.search(filters));
    }
}