package com.campuslink.backend.donationauction.bids.entity;

import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_donation_auction_bids")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DonationAuctionBid {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign Key: t_donation_auctions
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "donation_auction_id", nullable = false)
    private DonationAuction donationAuction;

    // Foreign Key: t_users
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "bid_points", nullable = false)
    private Integer bidPoints;

    @Column(name = "is_winning")
    @Builder.Default
    private Boolean isWinning = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

}
