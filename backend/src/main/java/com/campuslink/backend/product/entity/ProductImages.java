package com.campuslink.backend.product.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_product_images", uniqueConstraints = {
                @UniqueConstraint(columnNames = { "product_id", "is_main" })
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImages {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        // product_id FK
        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "product_id", nullable = false)
        private Product product;

        @Column(name = "image_url", length = 500, nullable = false)
        private String imageUrl;

        @Column(name = "is_main")
        @Builder.Default
        private Boolean isMain = false;

        @Column(name = "order_index", nullable = false)
        private Integer orderIndex;

        @Column(name = "uploaded_at", insertable = false, updatable = false)
        private LocalDateTime uploadedAt;
}
