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
        messageBuilder.append("Hello ").append(winner.getFullName()).append(",\n\n")
                .append("You won the donation auction for \"").append(product.getTitle()).append("\" with your bid of ")
                .append(winningBid.getBidPoints()).append(" donation points.\n\n")
                .append("Donor contact information:\n")
                .append("Name: ").append(donor.getFullName()).append("\n")
                .append("Email: ").append(donor.getEmail()).append("\n");

        if (Boolean.TRUE.equals(donor.getIsPhoneVisible()) && donor.getPhoneNumber() != null) {
            messageBuilder.append("Phone: ").append(donor.getPhoneNumber()).append("\n");
        }

        if (product.getMeetingLocation() != null) {
            messageBuilder.append("Meeting Location: ").append(product.getMeetingLocation()).append("\n");
        }

        if (product.getDeliveryMethod() != null) {
            messageBuilder.append("Delivery Method: ").append(product.getDeliveryMethod()).append("\n");
        }

        String reportLink = reportLinkService.buildReportLink(winner.getId(), product.getId());
        messageBuilder.append("\nPlease contact the donor to arrange delivery.")
                .append("\nIf anything goes wrong with the delivery, you can report it here: ")
                .append(reportLink)
                .append("\n\nRegards,\nCampusLink Team");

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
        String subject = "\"" + product.getTitle() + "\" donation auction has ended";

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
        messageBuilder.append("Hello ").append(donor.getFullName()).append(",\n\n")
                .append("Your donation auction for \"").append(product.getTitle()).append("\" has ended.\n")
                .append("Winner: ").append(winner.getFullName()).append("\n")
                .append("Winning bid: ").append(winningBid.getBidPoints()).append(" donation points\n\n")
                .append(winningBid.getBidPoints()).append(" donation points have been added to your account.\n\n")
                .append("Winner contact info:\n")
                .append("Email: ").append(winner.getEmail()).append("\n");

        if (Boolean.TRUE.equals(winner.getIsPhoneVisible()) && winner.getPhoneNumber() != null) {
            messageBuilder.append("Phone: ").append(winner.getPhoneNumber()).append("\n");
        }

        messageBuilder.append("\nPlease contact the winner to plan the delivery.\n\n")
                .append("CampusLink Team");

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
                .append("Hello ").append(user.getFullName()).append(",\n\n")
                .append("Unfortunately you did not win the donation auction for \"").append(productTitle).append("\".\n")
                .append("Highest bid: ").append(winningPoints).append(" donation points.\n\n")
                .append("Reserved donation points have been refunded to your account.\n\n")
                .append("Hope to see you in our other donation auctions.\n\n")
                .append("CampusLink Team")
                .toString();
    }
}
