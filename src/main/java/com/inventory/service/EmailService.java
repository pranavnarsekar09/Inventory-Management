package com.inventory.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;

    public EmailService(JavaMailSender mailSender,
            @Value("${app.mail.from:${spring.mail.username:no-reply@inventory.local}}") String fromAddress) {
        this.mailSender = mailSender;
        this.fromAddress = fromAddress;
    }

    public void sendPasswordResetOtp(String email, String otp) {
        sendOrThrow(email, "Inventory Hub password reset OTP", """
                Your Inventory Hub password reset OTP is %s.

                This code will expire in 10 minutes.

                If you did not request a password reset, you can ignore this email.
                """.formatted(otp));
    }

    public void sendLowStockAlert(String email, String username, com.inventory.model.Product product) {
        sendOrThrow(email, "Low stock alert: " + product.getName(), """
                Hello %s,

                Product "%s" is running low on stock.

                Current quantity: %d
                Minimum stock level: %d

                Please review inventory and restock if needed.
                """.formatted(displayName(username), product.getName(), product.getQuantity(), product.getMinStock()));
    }

    public void sendOutOfStockAlert(String email, String username, com.inventory.model.Product product) {
        sendOrThrow(email, "Out of stock alert: " + product.getName(), """
                Hello %s,

                Product "%s" is now out of stock.

                Current quantity: %d

                Please replenish this item as soon as possible.
                """.formatted(displayName(username), product.getName(), product.getQuantity()));
    }

    private void sendOrThrow(String email, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setFrom(fromAddress);
        message.setSubject(subject);
        message.setText(body);

        try {
            mailSender.send(message);
        } catch (MailException ex) {
            logger.error("Failed to send email to {}", email, ex);
            String reason = ex.getMostSpecificCause() != null && ex.getMostSpecificCause().getMessage() != null
                    ? ex.getMostSpecificCause().getMessage()
                    : ex.getMessage();
            throw new ResponseStatusException(INTERNAL_SERVER_ERROR,
                    "Could not send reset OTP email: " + reason);
        }
    }

    private String displayName(String username) {
        return username == null || username.isBlank() ? "there" : username;
    }
}
