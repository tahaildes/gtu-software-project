package com.campuslink.backend.common.category.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.repository.CategoryRepository;
import com.campuslink.backend.exception.BusinessException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public Category findById(final Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Category not found with id: " + id, HttpStatus.NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public List<Category> findAll() {
        System.out.print(categoryRepository.findAll());
        return categoryRepository.findAll();
    }
}
