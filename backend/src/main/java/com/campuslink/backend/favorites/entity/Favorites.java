package com.campuslink.backend.favorites.entity;

import com.campuslink.backend.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import com.campuslink.backend.product.entity.Product;
import java.time.LocalDateTime;


@Entity
@Table(name = "t_favorites")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class Favorites {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;



    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;





}
