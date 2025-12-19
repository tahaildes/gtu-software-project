package com.campuslink.backend.auction.service;

import com.campuslink.backend.auction.bids.entity.AuctionBid;
import com.campuslink.backend.auction.entity.Auction;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.report.service.ReportLinkService;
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
    private final ReportLinkService reportLinkService;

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

        String reportLink = reportLinkService.buildReportLink(winner.getId(), product.getId());
        messageBuilder.append("\nLütfen satıcıyla iletişime geçerek ürün teslim sürecini planlayın.")
                .append("\nHerhangi bir sorun yaşarsanız bu bağlantıdan bildirimi iletebilirsiniz: ")
                .append(reportLink)
                .append("\n\n")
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

    public void notifySeller(Auction auction, AuctionBid winningBid) {
        Product product = auction.getProduct();
        User seller = product.getUser();
        User winner = winningBid.getUser();

        StringBuilder messageBuilder = new StringBuilder();
        messageBuilder.append("Merhaba ").append(seller.getFullName()).append(",\n\n")
                .append("\"").append(product.getTitle()).append("\" açık artırmasını kazanan kullanıcı bilgileri:\n")
                .append("Ad Soyad: ").append(winner.getFullName()).append("\n")
                .append("E-posta: ").append(winner.getEmail()).append("\n");

        if (winner.getPhoneNumber() != null && !winner.getPhoneNumber().isBlank()) {
            messageBuilder.append("Telefon: ").append(winner.getPhoneNumber()).append("\n");
        }

        messageBuilder.append("\nToplam teklif tutarı: ")
                .append(winningBid.getBidAmount().toPlainString())
                .append(" TL.\nLütfen kazanan kullanıcı ile iletişime geçerek teslim sürecini organize edin.\n\n")
                .append("CampusLink ekibi");

        SimpleMailMessage mailMessage = new SimpleMailMessage();
        mailMessage.setTo(seller.getEmail());
        mailMessage.setSubject("\"" + product.getTitle() + "\" açık artırmasını kazanan kullanıcı bilgileri");
        mailMessage.setText(messageBuilder.toString());

        mailSender.send(mailMessage);
    }
}
