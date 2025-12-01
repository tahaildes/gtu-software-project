package com.campuslink.backend.product.update.action;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.common.category.repository.CategoryRepository;
import com.campuslink.backend.common.category.repository.SubcategoryRepository;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@AllArgsConstructor
@Component
public class ProductUpdateActions {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SubcategoryRepository subcategoryRepository;

    // Entity'de imageUrls olmadığı için getter setter kullanamaıyorum.
    //TODO: Taha'ya nasıl yapılacağını sor!
    // TODO: Product Entity'de değişiklik yaptım.

    public Product update(ProductUpdateRequestDTO dto, final Product product,
                          final Category category, final Subcategory subcategory) {

        List<String> updatedUrls = dto.imageUrls();


        //Aşağıdaki yorum satırını kullanabilmek için entity'e ekledim aslında.
        product.setCategory(category);
        product.setSubCategory(subcategory);
        product.setTitle(dto.title());
        product.setDescription(dto.description());
        product.setPrice(dto.price());
        product.setIsFree(dto.isFree());
        product.setIsNegotiable(dto.isNegotiable());
        product.setConditionStatus(dto.productCondition());
        // product.setImageUrls(dto.getImageUrls());
        product.setMeetingLocation(product.getMeetingLocation());

        return productRepository.save(product);
    }
}
