package com.campuslink.backend.auction.controller;

import com.campuslink.backend.auction.dto.request.AuctionCreateRequestDTO;
import com.campuslink.backend.auction.entity.AuctionStatus;
import com.campuslink.backend.auction.entity.AuctionView;
import com.campuslink.backend.auction.service.AuctionQueryService;
import com.campuslink.backend.auction.service.AuctionService;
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
@RequestMapping("/api/auctions")
@Tag(name = "Auction API", description = "Açık artırma yönetimi işlemleri")
@RequiredArgsConstructor
public class AuctionController {

    private final AuctionService auctionService;
    private final AuctionQueryService auctionQueryService;

    // SEARCH
    @Operation(
            summary = "Search auctions",
            description = "Dynamically searches auctions using query filters, sorting and pagination (e.g., id.eq, name.ilike, sort=name,asc, pageNo, pageSize)."
    )
    @PostMapping("/search")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
            description = "Dynamic auction search filters",
            required = false,
            content = @Content(
                    mediaType = "application/json",
                    schema = @Schema(implementation = Map.class),
                    examples = @ExampleObject(
                            value = """
                                    {
                                      "pageNo": 0,
                                      "pageSize": 10,
                                      "productTitle.ilike": "string",
                                      "auctionStatus.eq": "ACTIVE",
                                      "sort": "startTime,desc"
                                    }
                                    """
                    )
            )
    )
    public ResponseEntity<Page<AuctionView>> search(@RequestBody Map<String, Object> filters) {
        Object conditionVal = filters.get("auctionStatus.eq");
        if (conditionVal != null) {
            try {
                AuctionStatus status = AuctionStatus.valueOf(conditionVal.toString());

                filters.put("auctionStatus.eq", status);
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid product condition: " + conditionVal);
            }
        }

        return ResponseEntity.ok(auctionQueryService.search(filters));
    }

    // CREATE
    @Operation(summary = "Yeni açık artırma oluştur", description = "Bir ürün için yeni bir açık artırma başlatır.")
    @PostMapping("/create")
    public RestResponse<Long> createAuction(@Valid @RequestBody AuctionCreateRequestDTO dto) {
        return auctionService.create(dto);
    }
}