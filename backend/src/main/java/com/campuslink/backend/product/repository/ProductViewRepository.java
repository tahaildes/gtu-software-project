package com.campuslink.backend.product.repository;

import com.campuslink.backend.product.entity.ProductView;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductViewRepository extends JpaRepository<ProductView, Long> {

    Page<ProductView> findAll(Specification<ProductView> spec, Pageable pageable);

    Page<ProductView> findByUserId(Long userId, Pageable pageable);
}
