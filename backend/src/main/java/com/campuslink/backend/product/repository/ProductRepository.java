package com.campuslink.backend.product.repository;

import com.campuslink.backend.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {     /*Long ID tipi*/

}
