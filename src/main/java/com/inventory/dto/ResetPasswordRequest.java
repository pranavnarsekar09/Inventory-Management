package com.inventory.dto;

public record ResetPasswordRequest(String email, String otp, String newPassword) {
}
