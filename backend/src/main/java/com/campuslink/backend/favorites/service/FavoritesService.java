package com.campuslink.backend.favorites.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.favorites.create.service.FavoritesCreateService;
import com.campuslink.backend.favorites.delete.service.FavoritesDeleteService;
import com.campuslink.backend.favorites.dto.request.FavoritesCreateRequestDTO;
import com.campuslink.backend.favorites.dto.response.FavoriteItemDTO;
import com.campuslink.backend.favorites.entity.Favorites;
import com.campuslink.backend.favorites.repository.FavoritesRepository;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.repository.ProductImagesRepository;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
    private final ProductImagesRepository productImagesRepository;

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
                .orElseThrow(() -> new BusinessException("No favorited product found."));
    }

    @Transactional(readOnly = true)
    public Page<FavoriteItemDTO> getMyFavorites(Long userId, int pageNo, int pageSize) {
        Pageable pageable = PageRequest.of(pageNo, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Favorites> favoritesPage = favoritesRepository.findByUserId(userId, pageable);

        return favoritesPage.map(this::toFavoriteItemDTO);
    }

    private FavoriteItemDTO toFavoriteItemDTO(Favorites favorite) {
        Product product = favorite.getProduct();
        User seller = product.getUser();

        // Get main image URL from ProductImages table
        String imageUrl = productImagesRepository.findMainImageUrlByProductId(product.getId())
                .orElseGet(() -> productImagesRepository.findFirstImageUrlByProductId(product.getId())
                        .orElse(null));

        return new FavoriteItemDTO(
                favorite.getId(),
                product.getId(),
                product.getTitle(),
                imageUrl,
                product.getPrice(),
                product.getIsFree(),
                seller.getFullName(),
                seller.getProfilePhotoUrl(),
                favorite.getCreatedAt()
        );
    }
}
