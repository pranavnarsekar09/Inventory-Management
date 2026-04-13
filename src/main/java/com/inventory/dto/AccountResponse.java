package com.inventory.dto;

import java.time.LocalDateTime;

import com.inventory.model.UserRole;

public record AccountResponse(
        String id,
        String username,
        String email,
        UserRole role,
        LocalDateTime createdAt,
        boolean lowStockEmailNotificationsEnabled,
        boolean outOfStockEmailNotificationsEnabled,
        String token) {
}
