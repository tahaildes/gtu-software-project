package com.campuslink.backend.product.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class ProductCreateCheckers {

    public void check(final ProductCreateRequestDTO dto) {
        checkUniversalRules(dto);
    }

    private void checkUniversalRules(ProductCreateRequestDTO dto) {
        if (Boolean.TRUE.equals(dto.isFree()) && dto.price().doubleValue() > 0) {
            throw new BusinessException("For free products, the price must be 0.");
        }
    }
}