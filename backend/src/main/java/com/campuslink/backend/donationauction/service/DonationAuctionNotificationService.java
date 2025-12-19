package com.campuslink.backend.donationauction.service;

import com.campuslink.backend.donationauction.bids.entity.DonationAuctionBid;
import com.campuslink.backend.donationauction.entity.DonationAuction;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.report.service.ReportLinkService;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class DonationAuctionNotificationService {

    private final JavaMailSender mailSender;
    private final ReportLinkService reportLinkService;

    public void notifyWinner(DonationAuction auction, DonationAuctionBid winningBid) {
        User winner = winningBid.getUser();
        Product product = auction.getProduct();
        User donor = product.getUser();

        StringBuilder messageBuilder = new StringBuilder();
        messageBuilder.append("Merhaba ").append(winner.getFullName()).append(",\n\n")
                .append("\"").append(product.getTitle()).append("\" ürünü için düzenlenen bağış açık artırmasını ")
                .append(winningBid.getBidPoints()).append(" bağış puanı teklifiniz ile kazandınız.\n\n")
                .append("Bağışçı iletişim bilgileri:\n")
                .append("Ad Soyad: ").append(donor.getFullName()).append("\n")
                .append("E-posta: ").append(donor.getEmail()).append("\n");

        if (Boolean.TRUE.equals(donor.getIsPhoneVisible()) && donor.getPhoneNumber() != null) {
            messageBuilder.append("Telefon: ").append(donor.getPhoneNumber()).append("\n");
        }

        if (product.getMeetingLocation() != null) {
            messageBuilder.append("Buluşma Noktası: ").append(product.getMeetingLocation()).append("\n");
        }

        if (product.getDeliveryMethod() != null) {
            messageBuilder.append("Teslimat Yöntemi: ").append(product.getDeliveryMethod()).append("\n");
        }

        String reportLink = reportLinkService.buildReportLink(winner.getId(), product.getId());
        messageBuilder.append("\nLütfen bağışçıyla iletişime geçerek ürün teslim sürecini planlayın.")
                .append("\nHerhangi bir sorun yaşarsanız bu bağlantıdan bildirimi iletebilirsiniz: ")
                .append(reportLink)
                .append("\n\n")
                .append("CampusLink ekibi");

        SimpleMailMessage mailMessage = new SimpleMailMessage();
        mailMessage.setTo(winner.getEmail());
        mailMessage.setSubject("Tebrikler! \"" + product.getTitle() + "\" bağış açık artırmasını kazandınız");
        mailMessage.setText(messageBuilder.toString());

        try {
            mailSender.send(mailMessage);
            log.info("Winner notification sent to user {} for donation auction {}", winner.getId(), auction.getId());
        } catch (Exception e) {
            log.error("Failed to send winner notification to user {} for donation auction {}",
                    winner.getId(), auction.getId(), e);
        }
    }

    public void notifyLosers(DonationAuction auction, Integer winningPoints, Set<User> losingUsers) {
        if (losingUsers == null || losingUsers.isEmpty()) {
            return;
        }

        Product product = auction.getProduct();
        String subject = "\"" + product.getTitle() + "\" bağış açık artırması sonuçlandı";

        for (User loser : losingUsers) {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo(loser.getEmail());
            mailMessage.setSubject(subject);
            mailMessage.setText(buildLoserMessage(loser, product.getTitle(), winningPoints));

            try {
                mailSender.send(mailMessage);
                log.info("Loser notification sent to user {} for donation auction {}", loser.getId(), auction.getId());
            } catch (Exception e) {
                log.error("Failed to send loser notification to user {} for donation auction {}",
                        loser.getId(), auction.getId(), e);
            }
        }
    }

    public void notifyProductOwner(DonationAuction auction, DonationAuctionBid winningBid) {
        Product product = auction.getProduct();
        User donor = product.getUser();
        User winner = winningBid.getUser();

        StringBuilder messageBuilder = new StringBuilder();
        messageBuilder.append("Merhaba ").append(donor.getFullName()).append(",\n\n")
                .append("\"").append(product.getTitle())
                .append("\" ürününüz için düzenlenen bağış açık artırması sonuçlandı.\n")
                .append("Kazanan: ").append(winner.getFullName()).append("\n")
                .append("Kazanan teklif: ").append(winningBid.getBidPoints()).append(" bağış puanı\n\n")
                .append("Hesabınıza ").append(winningBid.getBidPoints()).append(" bağış puanı eklenmiştir.\n\n")
                .append("Kazanan ile iletişim bilgileri:\n")
                .append("E-posta: ").append(winner.getEmail()).append("\n");

        if (Boolean.TRUE.equals(winner.getIsPhoneVisible()) && winner.getPhoneNumber() != null) {
            messageBuilder.append("Telefon: ").append(winner.getPhoneNumber()).append("\n");
        }

        messageBuilder.append("\nLütfen kazanan ile iletişime geçerek ürün teslim sürecini planlayın.\n\n")
                .append("CampusLink ekibi");

        SimpleMailMessage mailMessage = new SimpleMailMessage();
        mailMessage.setTo(donor.getEmail());
        mailMessage.setSubject("\"" + product.getTitle() + "\" bağış açık artırmanız sonuçlandı");
        mailMessage.setText(messageBuilder.toString());

        try {
            mailSender.send(mailMessage);
            log.info("Product owner notification sent to user {} for donation auction {}",
                    donor.getId(), auction.getId());
        } catch (Exception e) {
            log.error("Failed to send product owner notification to user {} for donation auction {}",
                    donor.getId(), auction.getId(), e);
        }
    }

    private String buildLoserMessage(User user, String productTitle, Integer winningPoints) {
        return new StringBuilder()
                .append("Merhaba ").append(user.getFullName()).append(",\n\n")
                .append("Maalesef \"").append(productTitle).append("\" bağış açık artırmasını kazanamadınız.\n")
                .append("En yüksek teklif: ").append(winningPoints).append(" bağış puanı.\n\n")
                .append("Rezerve ettiğiniz bağış puanları hesabınıza iade edilmiştir.\n\n")
                .append("Sizi diğer bağış açık artırmalarımızda görmek isteriz.\n\n")
                .append("CampusLink ekibi")
                .toString();
    }
}
