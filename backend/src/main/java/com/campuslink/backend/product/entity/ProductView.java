package com.campuslink.backend.product.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(name = "v_products")
@Getter
@Setter
@ToString
@Immutable
public class ProductView {

    @Id
    private Long id;

    // Foreign keys (primitive)
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "subcategory_id")
    private Long subcategoryId;

    // Product fields
    private String title;
    private String description;
    private BigDecimal price;

    @Column(name = "is_free")
    private Boolean isFree;

    @Column(name = "is_negotiable")
    private Boolean isNegotiable;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "condition_status")
    private ProductCondition conditionStatus;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "status")
    private ProductStatus status;

    @Column(name = "view_count")
    private Integer viewCount;

    @Column(name = "favorite_count")
    private Integer favoriteCount;

    @Column(name = "meeting_location")
    private String meetingLocation;

    @Column(name = "delivery_method")
    private String deliveryMethod;

    @Column(name = "is_sold")
    private Boolean isSold;

    @Column(name = "sold_at")
    private LocalDateTime soldAt;

    @Column(name = "buyer_id")
    private Long buyerId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Joined fields from view
    @Column(name = "seller_first_name")
    private String sellerFirstName;

    @Column(name = "seller_last_name")
    private String sellerLastName;

    @Column(name = "seller_profile_photo_url")
    private String sellerProfilePhotoUrl;

    @Column(name = "buyer_first_name")
    private String buyerFirstName;

    @Column(name = "buyer_last_name")
    private String buyerLastName;

    @Column(name = "category_name")
    private String categoryName;

    @Column(name = "subcategory_name")
    private String subcategoryName;

    @Column(name = "main_image_url")
    private String mainImageUrl;

    @Column(name = "auction_end_time")
    private LocalDateTime auctionEndTime;

    @Column(name = "donation_end_time")
    private LocalDateTime donationEndTime;
}
