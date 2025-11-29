package com.campuslink.backend.product.create.checker;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class ProductCreateCheckers {

    public void check(final ProductCreateRequestDTO dto, final Category category) {

        checkUniversalRules(dto);
        checkBookCategory(dto, category);
        checkElectronicCategory(dto, category);
        checkFurnitureCategory(dto, category);
    }

    private void checkUniversalRules(ProductCreateRequestDTO dto) {
        if (Boolean.TRUE.equals(dto.isFree()) && dto.price().doubleValue() > 0) {
            throw new BusinessException("For free products, the price must be 0.");
        }
    }

    private void checkBookCategory(ProductCreateRequestDTO dto, Category category) {
        if (!"Kitap".equals(category.getName())) return;

        if (dto.author() == null)
            throw new BusinessException("Author name cannot be empty.");

        if (dto.isbn() == null)
            throw new BusinessException("International Standard Number cannot be empty.");

        if (dto.publicationYear() == null)
            throw new BusinessException("Publication year cannot be empty.");
    }

    private void checkElectronicCategory(ProductCreateRequestDTO dto, Category category) {
        if (!"Elektronik".equals(category.getName())) return;

        if (dto.department() == null)
            throw new BusinessException("Department cannot be empty.");

        if (dto.courseCode() == null)
            throw new BusinessException("Course code cannot be empty.");

        if (dto.semester() == null)
            throw new BusinessException("Semester cannot be empty.");
    }

    private void checkFurnitureCategory(ProductCreateRequestDTO dto, Category category) {
        if (!"Ev Eşyası".equals(category.getName())) return;

        if (dto.brand() == null)
            throw new BusinessException("Brand cannot be empty.");

        if (dto.model() == null)
            throw new BusinessException("Model cannot be empty.");

        if (dto.color() == null)
            throw new BusinessException("Color cannot be empty.");

        if (dto.material() == null)
            throw new BusinessException("Material cannot be empty.");

        if (dto.dimensions() == null)
            throw new BusinessException("Dimensions cannot be empty.");

        if (dto.sizeCategory() == null)
            throw new BusinessException("Size category cannot be empty.");
    }
}