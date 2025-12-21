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
        messageBuilder.append("Hello ").append(winner.getFullName()).append(",\n\n")
                .append("You won the auction for \"").append(product.getTitle()).append("\" with your bid of ")
                .append(winningBid.getBidAmount().toPlainString()).append(" TL.\n\n")
                .append("Seller contact information:\n")
                .append("Name: ").append(seller.getFullName()).append("\n")
                .append("Email: ").append(seller.getEmail()).append("\n");

        if (Boolean.TRUE.equals(seller.getIsPhoneVisible()) && seller.getPhoneNumber() != null) {
            messageBuilder.append("Phone: ").append(seller.getPhoneNumber()).append("\n");
        }

        if (product.getMeetingLocation() != null) {
            messageBuilder.append("Meeting Location: ").append(product.getMeetingLocation()).append("\n");
        }

        if (product.getDeliveryMethod() != null) {
            messageBuilder.append("Delivery Method: ").append(product.getDeliveryMethod()).append("\n");
        }

        String reportLink = reportLinkService.buildReportLink(winner.getId(), product.getId());
        messageBuilder.append("\nPlease contact the seller to arrange delivery.")
                .append("\nIf the product is not delivered or is incorrect, you can report it here: ")
                .append(reportLink)
                .append("\n\nRegards,\nCampusLink Team");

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
        String subject = "\"" + product.getTitle() + "\" auction has ended";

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
                .append("Hello ").append(user.getFullName()).append(",\n\n")
                .append("Unfortunately you did not win the auction for \"").append(productTitle).append("\".\n")
                .append("Highest bid: ").append(winningAmount.toPlainString()).append(" TL.\n\n")
                .append("Hope to see you in our other auctions.\n\n")
                .append("CampusLink Team")
                .toString();
    }

    public void notifySeller(Auction auction, AuctionBid winningBid) {
        Product product = auction.getProduct();
        User seller = product.getUser();
        User winner = winningBid.getUser();

        StringBuilder messageBuilder = new StringBuilder();
        messageBuilder.append("Hello ").append(seller.getFullName()).append(",\n\n")
                .append("Auction winner details for \"").append(product.getTitle()).append("\":\n")
                .append("Name: ").append(winner.getFullName()).append("\n")
                .append("Email: ").append(winner.getEmail()).append("\n");

        if (winner.getPhoneNumber() != null && !winner.getPhoneNumber().isBlank()) {
            messageBuilder.append("Phone: ").append(winner.getPhoneNumber()).append("\n");
        }

        messageBuilder.append("\nWinning bid: ")
                .append(winningBid.getBidAmount().toPlainString())
                .append(" TL.\nPlease contact the winner to organize delivery.\n\n")
                .append("CampusLink Team");

        SimpleMailMessage mailMessage = new SimpleMailMessage();
        mailMessage.setTo(seller.getEmail());
        mailMessage.setSubject("\"" + product.getTitle() + "\" auction winner information");
        mailMessage.setText(messageBuilder.toString());

        mailSender.send(mailMessage);
    }
}
