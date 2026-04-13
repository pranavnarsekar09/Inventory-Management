package com.inventory.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.inventory.model.AppUser;
import com.inventory.model.Product;
import com.inventory.repository.AppUserRepository;

@Service
public class StockAlertService {

    private static final Logger logger = LoggerFactory.getLogger(StockAlertService.class);

    private final AppUserRepository userRepository;
    private final EmailService emailService;

    public StockAlertService(AppUserRepository userRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public void sendLowStockAlerts(Product product) {
        List<AppUser> users = userRepository.findByLowStockEmailNotificationsEnabledTrue().stream()
                .filter(user -> user.getEmail() != null && !user.getEmail().isBlank())
                .toList();

        for (AppUser user : users) {
            try {
                emailService.sendLowStockAlert(user.getEmail(), user.getUsername(), product);
            } catch (Exception ex) {
                logger.error("Failed to send low stock alert for product {} to {}", product.getId(), user.getEmail(), ex);
            }
        }
    }

    public void sendOutOfStockAlerts(Product product) {
        List<AppUser> users = userRepository.findByOutOfStockEmailNotificationsEnabledTrue().stream()
                .filter(user -> user.getEmail() != null && !user.getEmail().isBlank())
                .toList();

        for (AppUser user : users) {
            try {
                emailService.sendOutOfStockAlert(user.getEmail(), user.getUsername(), product);
            } catch (Exception ex) {
                logger.error("Failed to send out-of-stock alert for product {} to {}", product.getId(), user.getEmail(), ex);
            }
        }
    }
}
