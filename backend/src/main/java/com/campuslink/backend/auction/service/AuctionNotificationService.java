package com.campuslink.backend.auction.service;

import com.campuslink.backend.auction.bids.entity.AuctionBid;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuctionNotificationService {

    private final JavaMailSender mailSender;

    public void notifyWinner(Auction auction, AuctionBid winningBid) {
        User winner = winningBid.getUser();
        Product product = auction.getProduct();
        User seller = product.getUser();

        StringBuilder messageBuilder = new StringBuilder();
        messageBuilder.append("Merhaba ").append(winner.getFullName()).append(",\n\n")
                .append("\"").append(product.getTitle()).append("\" ürünü için düzenlenen açık artırmayı ")
                .append(winningBid.getBidAmount().toPlainString()).append(" TL teklifiniz ile kazandınız.\n\n")
                .append("Satıcı iletişim bilgileri:\n")
                .append("Ad Soyad: ").append(seller.getFullName()).append("\n")
                .append("E-posta: ").append(seller.getEmail()).append("\n");

        if (Boolean.TRUE.equals(seller.getIsPhoneVisible()) && seller.getPhoneNumber() != null) {
            messageBuilder.append("Telefon: ").append(seller.getPhoneNumber()).append("\n");
        }

        if (product.getMeetingLocation() != null) {
            messageBuilder.append("Buluşma Noktası: ").append(product.getMeetingLocation()).append("\n");
        }

        if (product.getDeliveryMethod() != null) {
            messageBuilder.append("Teslimat Yöntemi: ").append(product.getDeliveryMethod()).append("\n");
        }

        messageBuilder.append("\nLütfen satıcıyla iletişime geçerek ürün teslim sürecini planlayın.\n\n")
                .append("CampusLink ekibi");

        SimpleMailMessage mailMessage = new SimpleMailMessage();
        mailMessage.setTo(winner.getEmail());
        mailMessage.setSubject("Tebrikler! \"" + product.getTitle() + "\" açık artırmasını kazandınız");
        mailMessage.setText(messageBuilder.toString());

        mailSender.send(mailMessage);
    }

    public void notifyLosers(Auction auction, BigDecimal winningAmount, Set<User> losingUsers) {
        if (losingUsers == null || losingUsers.isEmpty()) {
            return;
        }

        Product product = auction.getProduct();
        String subject = "\"" + product.getTitle() + "\" açık artırması sonuçlandı";

        for (User loser : losingUsers) {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo(loser.getEmail());
            mailMessage.setSubject(subject);
            mailMessage.setText(buildLoserMessage(loser, product.getTitle(), winningAmount));
            mailSender.send(mailMessage);
        }
    }

    private String buildLoserMessage(User user, String productTitle, BigDecimal winningAmount) {
        return new StringBuilder()
                .append("Merhaba ").append(user.getFullName()).append(",\n\n")
                .append("Maalesef \"").append(productTitle).append("\" açık artırmasını kazanamadınız.\n")
                .append("En yüksek teklif: ").append(winningAmount.toPlainString()).append(" TL.\n\n")
                .append("Sizi diğer açık artırmalarımızda görmek isteriz.\n\n")
                .append("CampusLink ekibi")
                .toString();
    }
}
