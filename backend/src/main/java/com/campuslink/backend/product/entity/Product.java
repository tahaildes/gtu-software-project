package com.campuslink.backend.product.entity;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.user.entity.User;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "t_products")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CATEGORY_ID", nullable = false)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "SUBCATEGORY_ID", nullable = false)
    private Subcategory subcategory;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(columnDefinition = "text", nullable = false)
    private String description;

    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "IS_FREE")
    @Builder.Default
    private Boolean isFree = false;

    @Column(name = "IS_NEGOTIABLE")
    @Builder.Default
    private Boolean isNegotiable = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "CONDITION_STATUS", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private ProductCondition conditionStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Builder.Default
    private ProductStatus status = ProductStatus.ACTIVE;

    @Column(name = "VIEW_COUNT")
    @Builder.Default
    private Integer viewCount = 0;

    @Column(name = "FAVORITE_COUNT")
    @Builder.Default
    private Integer favoriteCount = 0;

    @Column(name = "MEETING_LOCATION", length = 200)
    private String meetingLocation;

    @Column(name = "DELIVERY_METHOD", length = 50)
    private String deliveryMethod;

    @Column(name = "IS_SOLD")
    @Builder.Default
    private Boolean isSold = false;

    @Column(name = "SOLD_AT")
    private LocalDateTime soldAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BUYER_ID")
    private User buyer;

    @CreationTimestamp
    @Column(name = "CREATED_AT")
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProductImages> images;

    // Bidirectional relationships for cascade delete
    @OneToOne(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    private com.campuslink.backend.auction.entity.Auction auction;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<com.campuslink.backend.favorites.entity.Favorites> favorites;

    @OneToMany(mappedBy = "reportedProduct", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<com.campuslink.backend.report.entity.Report> reports;
}
