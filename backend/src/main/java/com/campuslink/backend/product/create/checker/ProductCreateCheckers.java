package com.campuslink.backend.product.create.checker;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductCreateRequestDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Objects;

@RequiredArgsConstructor
@Component
public class ProductCreateCheckers {


    public void checkProductCreateRequest(final ProductCreateRequestDTO dto, final Category category) {

        if (Objects.equals(category.getName(), "Kitap")) {
            if (dto.author() == null)
                throw new BusinessException("Yazar adı boş bırakılamaz.");

            if (dto.isbn() == null)
                throw new BusinessException("Uluslararası Standart Numarası boş bırakılamaz");

            if (dto.publicationYear() == null)
                throw new BusinessException("Yayınlanma tarihi boş bırakılamaz");
        } else if (Objects.equals(category.getName(), "Elektronik")) {
            if (dto.department() == null)
                throw new BusinessException("Departman boş bırakılamaz.");

            if (dto.courseCode() == null)
                throw new BusinessException("Ders kodu boş bırakılamaz.");

            if (dto.semester() == null)
                throw new BusinessException("Dönem boş bırakılamaz.");
        } else if (Objects.equals(category.getName(), "Ev Eşyası")) {
            if (dto.brand() == null)
                throw new BusinessException("Marka boş bırakılamaz.");

            if (dto.model() == null)
                throw new BusinessException("Model boş bırakılamaz.");

            if (dto.color() == null)
                throw new BusinessException("Renk boş bırakılamaz.");

            if (dto.material() == null)
                throw new BusinessException("Materyal bilgisi boş bırakılamaz.");

            if (dto.dimensions() == null)
                throw new BusinessException("Boyut bilgisi boş bırakılamaz.");

            if (dto.sizeCategory() == null)
                throw new BusinessException("Boyut kategorisi boş bırakılamaz.");
        }

    }
}
