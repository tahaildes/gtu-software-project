package com.campuslink.backend.product.entity;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.subcategory.entity.SubCategory;
import com.campuslink.backend.product.enums.ProductCondition;
import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "t_products")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false, unique = true)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CATEGORY_ID", unique = true, nullable = false)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "SUBCATEGORY_ID", unique = true, nullable = false)
    private SubCategory subCategory;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(columnDefinition = "text", nullable = false)
    private String description;

    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "IS_FREE")
    private Boolean isFree = false;

    @Column(name = "IS_NEGOTIABLE")
    private Boolean isNegotiable = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "CONDITION_STATUS", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private ProductCondition conditionStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private ProductStatus status = ProductStatus.ACTIVE;

    @Column(name = "VIEW_COUNT")
    private Integer viewCount = 0;

    @Column(name = "FAVORITE_COUNT")
    private Integer favoriteCount = 0;

    @Column(name = "MEETING_LOCATION", length = 200)
    private String meetingLocation;

    @Column(name = "DELIVERY_METHOD", length = 50)
    private String deliveryMethod;

    @Column(name = "IS_SOLD")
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


    @Column(length = 200)
    private String author;

    @Column(length = 20)
    private String isbn;

    @Column(name = "PUBLICATION_YEAR")
    private Integer publicationYear;


    @Column(length = 100)
    private String department;

    @Column(name = "COURSE_CODE", length = 50)
    private String courseCode;

    @Column(length = 20)
    private String semester;


    @Column(length = 100)
    private String brand;

    @Column(length = 100)
    private String model;

    @Column(name = "MODEL_YEAR")
    private Integer modelYear;

    @Column(name = "HAS_WARRANTY")
    private Boolean hasWarranty;

    @Column(name = "WARRANTY_MONTHS")
    private Integer warrantyMonths;

    @Column(length = 50)
    private String color;

    @Column(length = 100)
    private String material;

    @Column(length = 100)
    private String dimensions;

    @Column(name = "SIZE_CATEGORY", length = 20)
    private String sizeCategory;

}


