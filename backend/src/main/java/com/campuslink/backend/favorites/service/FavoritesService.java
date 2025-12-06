package com.campuslink.backend.favorites.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.create.service.FavoritesCreateService;
import com.campuslink.backend.favorites.delete.service.FavoritesDeleteService;
import com.campuslink.backend.favorites.dto.request.FavoritesCreateRequestDTO;
import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Transactional
@Service
public class FavoritesService {

    private final FavoritesCreateService favoritesCreateService;
    private final FavoritesDeleteService favoritesDeleteService;
    private final UserService userService;
    private final ProductService productService;
    private final FavoritesRepository favoritesRepository;

    public RestResponse<Void> create(FavoritesCreateRequestDTO dto) {
        User user = userService.findByIdInternal(dto.userId());
        Product product = productService.findByIdInternal(dto.productId());

        return favoritesCreateService.createFavorite(user, product);
    }

    public RestResponse<Void> delete(Long id) {
        Favorites favorite = findByIdInternal(id);
        return favoritesDeleteService.deleteFavorite(favorite);
    }

    public Favorites findByIdInternal(Long id) {
        return favoritesRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Favorilenmiş ürün bulunamadı."));
    }
}
