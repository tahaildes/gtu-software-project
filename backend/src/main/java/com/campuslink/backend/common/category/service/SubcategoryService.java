package com.campuslink.backend.common.category.service;

import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.common.category.repository.SubcategoryRepository;
import com.campuslink.backend.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class SubcategoryService {

    private final SubcategoryRepository subCategoryRepository;

    public Subcategory findById(final Long id) {
        return subCategoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Subcategory not found with id: " + id, HttpStatus.NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public List<Subcategory> findAll() {
        return subCategoryRepository.findAll();
    }
}
