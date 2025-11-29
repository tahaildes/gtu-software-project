package com.campuslink.backend.common.subcategory.service;

import com.campuslink.backend.common.subcategory.entity.SubCategory;
import com.campuslink.backend.common.subcategory.repository.SubCategoryRepository;
import com.campuslink.backend.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SubCategoryService {

    private final SubCategoryRepository subCategoryRepository;

    public SubCategory findById(final Long id) {
        return subCategoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Subcategory not found with id: " + id, HttpStatus.NOT_FOUND));
    }
}
