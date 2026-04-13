package com.inventory.dto;

import java.time.LocalDateTime;

import com.inventory.model.UserRole;

public record UserSummaryResponse(String id, String username, String email, UserRole role, LocalDateTime createdAt) {
}
