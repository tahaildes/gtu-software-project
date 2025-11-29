package com.campuslink.backend.common.category.repository;

import com.campuslink.backend.common.category.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {     /*Long ID tipi*/

}
