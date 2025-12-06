package com.campuslink.backend.auction.entity;

import com.campuslink.backend.product.enums.ProductCondition;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@ToString
@Table(name = "v_auctions")
public class AuctionView {

    @Id
    @Column(name = "auction_id")
    private Long auctionId;

    // --- Auction Bilgileri (t_auctions) ---
    @Column(name = "starting_price")
    private BigDecimal startingPrice;

    @Column(name = "current_price")
    private BigDecimal currentPrice;

    @Column(name = "minimum_bid_increment")
    private BigDecimal minimumBidIncrement;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "auction_status")
    private AuctionStatus auctionStatus;

    @Column(name = "total_bid_count")
    private Integer totalBidCount;

    @Column(name = "auction_created_at")
    private LocalDateTime auctionCreatedAt;

    @Column(name = "auction_updated_at")
    private LocalDateTime auctionUpdatedAt;

    // --- Product Bilgileri (t_products) ---
    @Column(name = "product_id")
    private Long productId;

    @Column(name = "product_title")
    private String productTitle;

    @Column(name = "product_description")
    private String productDescription;


    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "product_condition")
    private ProductCondition productCondition;

    @Column(name = "view_count")
    private Integer viewCount;

    @Column(name = "favorite_count")
    private Integer favoriteCount;

    // --- Seller Bilgileri (t_users) ---
    @Column(name = "seller_user_id")
    private Long sellerUserId;

    @Column(name = "seller_first_name")
    private String sellerFirstName;

    @Column(name = "seller_last_name")
    private String sellerLastName;

    @Column(name = "seller_email")
    private String sellerEmail;

    @Column(name = "seller_department")
    private String sellerDepartment;

    // --- Winner Bilgileri (t_users) ---
    @Column(name = "winner_user_id")
    private Long winnerUserId;

    @Column(name = "winner_first_name")
    private String winnerFirstName;

    @Column(name = "winner_last_name")
    private String winnerLastName;

    @Column(name = "winner_email")
    private String winnerEmail;

    @Column(name = "winner_department")
    private String winnerDepartment;
}