package com.campuslink.backend.favorites.entity;

import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;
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
@Table(name = "v_favorites")
public class FavoritesView {

    // FAVORITE ------------------------------------------------------

    @Id
    @Column(name = "favorite_id")
    private Long favoriteId;

    @Column(name = "favorite_created_at")
    private LocalDateTime favoriteCreatedAt;

    @Column(name = "favorite_user_id")
    private Long favoriteUserId;

    @Column(name = "favorite_user_first_name")
    private String favoriteUserFirstName;

    @Column(name = "favorite_user_last_name")
    private String favoriteUserLastName;

    @Column(name = "favorite_user_email")
    private String favoriteUserEmail;

    @Column(name = "favorite_user_department")
    private String favoriteUserDepartment;

    @Column(name = "favorite_user_class_level")
    private String favoriteUserClassLevel;

    @Column(name = "favorite_user_profile_photo_url")
    private String favoriteUserProfilePhotoUrl;

    // PRODUCT -------------------------------------------------------

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "product_title")
    private String productTitle;

    @Column(name = "product_description")
    private String productDescription;

    @Column(name = "price")
    private BigDecimal price;

    @Column(name = "is_free")
    private Boolean isFree;

    @Column(name = "is_negotiable")
    private Boolean isNegotiable;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "product_condition")
    private ProductCondition productCondition;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "product_status")
    private ProductStatus productStatus;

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

    @Column(name = "product_created_at")
    private LocalDateTime productCreatedAt;

    @Column(name = "product_updated_at")
    private LocalDateTime productUpdatedAt;

    // SELLER --------------------------------------------------------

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

    @Column(name = "seller_class_level")
    private String sellerClassLevel;

    @Column(name = "seller_profile_photo_url")
    private String sellerProfilePhotoUrl;
}
