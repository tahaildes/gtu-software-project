package com.campuslink.backend.auction.bids.entity;

import com.campuslink.backend.auction.entity.AuctionStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Setter
@ToString
@Entity
@Table(name = "v_auction_bid")
@Immutable
public class AuctionBidView {

    @Id
    @Column(name = "bid_id")
    private Long bidId;

    @Column(name = "bid_amount")
    private BigDecimal bidAmount;

    @Column(name = "is_winning")
    private Boolean isWinning;

    @Column(name = "bid_created_at")
    private Instant bidCreatedAt;

    @Column(name = "auction_id")
    private Long auctionId;

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "starting_price")
    private BigDecimal startingPrice;

    @Column(name = "current_price")
    private BigDecimal currentPrice;

    @Column(name = "end_time")
    private Instant endTime;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "auction_status")
    private AuctionStatus auctionStatus;

    @Column(name = "product_title")
    private String productTitle;

    @Column(name = "product_image_url")
    private String productImageUrl;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "user_email")
    private String userEmail;

    @Column(name = "user_first_name")
    private String userFirstName;

    @Column(name = "user_last_name")
    private String userLastName;

    @Column(name = "user_department")
    private String userDepartment;

    @Column(name = "user_profile_photo_url")
    private String userProfilePhotoUrl;
}
