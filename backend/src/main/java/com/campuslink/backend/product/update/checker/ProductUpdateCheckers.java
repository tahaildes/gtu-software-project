package com.campuslink.backend.product.update.checker;

import com.campuslink.backend.common.category.entity.Category;
import com.campuslink.backend.common.category.entity.Subcategory;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.dto.request.ProductUpdateRequestDTO;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@AllArgsConstructor
public class ProductUpdateCheckers {

    private final ProductRepository productRepository;

    public void check(Product product, ProductUpdateRequestDTO dto,
                      Category category, Subcategory subcategory) {

        // Bu satırı da bir şey denemek için koydum. Parametre olarak product göndermeden nasıl yaparım bilmiyorum.
        //Product product1 = productRepository.findById(product.getId()).get();

        // 1. Ürün sahibi kontrolü
        if (!product.getUser().getId().equals(dto.userId())) {
            throw new BusinessException("Bu ürünü sadece sahibi güncelleyebilir.");
        }

        //TODO: Satılmış ürün zaten listeden kaldırılacaksa buna da gerek yok.
        // 2. Satılmış ürün güncellenemez
        if (product.getIsSold()) {
            throw new BusinessException("Satılmış bir ürün güncellenemez.");
        }

        // 3. Alt kategori → kategori uyumu
        if (!subcategory.getCategory().getId().equals(category.getId())) {
            throw new BusinessException("Alt kategori seçilen kategoriye ait değil.");
        }

        //TODO: Bu zaten dto'da kontrol ediliyor bunu kaldırabilirim bence.
        // 4. Fiyat - isFree ilişkisi
        if (dto.isFree() && dto.price().compareTo(BigDecimal.ZERO) > 0) {
            throw new BusinessException("Ücretsiz ürün için fiyat 0 olmalıdır.");
        }

        //TODO: Bu zaten dto'da kontrol ediliyor bunu kaldırabilirim bence.
        if (!dto.isFree() && dto.price().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Ücretli ürün için fiyat 0'dan büyük olmalıdır.");
        }

    }
}
