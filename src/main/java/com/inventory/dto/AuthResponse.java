package com.inventory.dto;

import com.inventory.model.UserRole;

public record AuthResponse(String token, String username, UserRole role) {
}
