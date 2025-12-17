package com.campuslink.backend.product.repository;

import com.campuslink.backend.product.entity.ProductImages;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductImagesRepository extends JpaRepository<ProductImages, Long> {

    @Query("SELECT pi.imageUrl FROM ProductImages pi WHERE pi.product.id = :productId AND pi.isMain = true")
    Optional<String> findMainImageUrlByProductId(@Param("productId") Long productId);

    @Query("SELECT pi.imageUrl FROM ProductImages pi WHERE pi.product.id = :productId ORDER BY pi.orderIndex ASC LIMIT 1")
    Optional<String> findFirstImageUrlByProductId(@Param("productId") Long productId);

    @Query("SELECT pi FROM ProductImages pi WHERE pi.product.id = :productId ORDER BY pi.orderIndex ASC")
    List<ProductImages> findAllByProductId(@Param("productId") Long productId);
}
