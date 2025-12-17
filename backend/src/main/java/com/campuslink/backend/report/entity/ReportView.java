package com.campuslink.backend.report.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;
import org.hibernate.annotations.Immutable;

import java.time.LocalDateTime;

@Entity
@Table(name = "v_reports")
@Getter
@Setter
@ToString
@Immutable
public class ReportView {

    @Id
    @Column(name = "report_id")
    private Long reportId;

    @Column(name = "report_reason")
    private String reportReason;

    @Column(name = "report_description")
    private String reportDescription;

    // Use conventional property names so they exist in JPA metamodel
    @Column(name = "report_is_active")
    private Boolean isActive;

    @Column(name = "report_admin_notes")
    private String adminNotes;

    @Column(name = "report_reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "report_created_at")
    private LocalDateTime createdAt;

    // Reporter
    @Column(name = "reporter_user_id")
    private Long reporterUserId;

    @Column(name = "reporter_first_name")
    private String reporterFirstName;

    @Column(name = "reporter_last_name")
    private String reporterLastName;

    @Column(name = "reporter_email")
    private String reporterEmail;

    @Column(name = "reporter_department")
    private String reporterDepartment;

    @Column(name = "reporter_class_level")
    private String reporterClassLevel;

    @Column(name = "reporter_profile_photo_url")
    private String reporterProfilePhotoUrl;

    // Reported product
    @Column(name = "reported_product_id")
    private Long reportedProductId;

    @Column(name = "reported_product_title")
    private String reportedProductTitle;

    @Column(name = "reported_product_description")
    private String reportedProductDescription;

    @Column(name = "reported_product_price")
    private java.math.BigDecimal reportedProductPrice;

    @Column(name = "reported_product_is_free")
    private Boolean reportedProductIsFree;

    @Column(name = "reported_product_is_negotiable")
    private Boolean reportedProductIsNegotiable;

    @Column(name = "reported_product_condition")
    private String reportedProductCondition;

    @Column(name = "reported_product_status")
    private String reportedProductStatus;

    @Column(name = "reported_product_view_count")
    private Integer reportedProductViewCount;

    @Column(name = "reported_product_favorite_count")
    private Integer reportedProductFavoriteCount;

    @Column(name = "reported_product_meeting_location")
    private String reportedProductMeetingLocation;

    @Column(name = "reported_product_delivery_method")
    private String reportedProductDeliveryMethod;

    @Column(name = "reported_product_is_sold")
    private Boolean reportedProductIsSold;

    @Column(name = "reported_product_sold_at")
    private LocalDateTime reportedProductSoldAt;

    @Column(name = "reported_product_created_at")
    private LocalDateTime reportedProductCreatedAt;

    @Column(name = "reported_product_updated_at")
    private LocalDateTime reportedProductUpdatedAt;

    // Reported product seller
    @Column(name = "reported_product_seller_user_id")
    private Long reportedProductSellerUserId;

    @Column(name = "reported_product_seller_first_name")
    private String reportedProductSellerFirstName;

    @Column(name = "reported_product_seller_last_name")
    private String reportedProductSellerLastName;

    @Column(name = "reported_product_seller_email")
    private String reportedProductSellerEmail;

    @Column(name = "reported_product_seller_department")
    private String reportedProductSellerDepartment;

    @Column(name = "reported_product_seller_class_level")
    private String reportedProductSellerClassLevel;

    @Column(name = "reported_product_seller_profile_photo_url")
    private String reportedProductSellerProfilePhotoUrl;

    // Reported user
    @Column(name = "reported_user_id")
    private Long reportedUserId;

    @Column(name = "reported_user_first_name")
    private String reportedUserFirstName;

    @Column(name = "reported_user_last_name")
    private String reportedUserLastName;

    @Column(name = "reported_user_email")
    private String reportedUserEmail;

    @Column(name = "reported_user_department")
    private String reportedUserDepartment;

    @Column(name = "reported_user_class_level")
    private String reportedUserClassLevel;

    @Column(name = "reported_user_profile_photo_url")
    private String reportedUserProfilePhotoUrl;

    // Reviewer
    @Column(name = "reviewed_by_user_id")
    private Long reviewedByUserId;

    @Column(name = "reviewed_by_first_name")
    private String reviewedByFirstName;

    @Column(name = "reviewed_by_last_name")
    private String reviewedByLastName;

    @Column(name = "reviewed_by_email")
    private String reviewedByEmail;

    @Column(name = "reviewed_by_department")
    private String reviewedByDepartment;

    @Column(name = "reviewed_by_class_level")
    private String reviewedByClassLevel;

    @Column(name = "reviewed_by_profile_photo_url")
    private String reviewedByProfilePhotoUrl;

}
