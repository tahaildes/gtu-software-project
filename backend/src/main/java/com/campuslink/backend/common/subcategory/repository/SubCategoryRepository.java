package com.campuslink.backend.common.subcategory.repository;

import com.campuslink.backend.common.subcategory.entity.SubCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SubCategoryRepository extends JpaRepository<SubCategory, Long> {     /*Long ID tipi*/

}
