package com.campuslink.backend.product.repository;

import com.campuslink.backend.product.entity.ProductView;
import com.campuslink.backend.product.enums.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface ProductViewRepository extends JpaRepository<ProductView, Long> {

    Page<ProductView> findAll(Specification<ProductView> spec, Pageable pageable);

    Page<ProductView> findByUserId(Long userId, Pageable pageable);

    // Statistics methods
    long countByStatus(ProductStatus status);

    long countByStatusAndCreatedAtAfter(ProductStatus status, LocalDateTime date);

    long countByStatusAndCreatedAtBetween(ProductStatus status, LocalDateTime startDate, LocalDateTime endDate);
}
