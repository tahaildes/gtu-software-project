package com.campuslink.backend.product.service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.product.entity.ProductView;
import com.campuslink.backend.product.repository.ProductViewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProductQueryService extends BaseQueryService<ProductView> {

    private final ProductViewRepository productViewRepository;

    @Override
    protected Page<ProductView> execute(Specification<ProductView> spec, Pageable pageable) {
        return productViewRepository.findAll(spec, pageable);
    }
}
