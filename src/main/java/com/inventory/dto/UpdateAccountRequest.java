package com.inventory.dto;

public record UpdateAccountRequest(
        String username,
        String email,
        String currentPassword,
        String newPassword,
        Boolean lowStockEmailNotificationsEnabled,
        Boolean outOfStockEmailNotificationsEnabled) {
}
