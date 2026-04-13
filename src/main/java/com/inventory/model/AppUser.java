package com.inventory.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "users")
public class AppUser {

    @Id
    private String id;
    private String username;
    private String email;
    private String passwordHash;
    private UserRole role;
    private LocalDateTime createdAt;
    private String passwordResetOtpHash;
    private LocalDateTime passwordResetOtpExpiresAt;
    private boolean lowStockEmailNotificationsEnabled;
    private boolean outOfStockEmailNotificationsEnabled;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public UserRole getRole() {
        return role;
    }

    public void setRole(UserRole role) {
        this.role = role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getPasswordResetOtpHash() {
        return passwordResetOtpHash;
    }

    public void setPasswordResetOtpHash(String passwordResetOtpHash) {
        this.passwordResetOtpHash = passwordResetOtpHash;
    }

    public LocalDateTime getPasswordResetOtpExpiresAt() {
        return passwordResetOtpExpiresAt;
    }

    public void setPasswordResetOtpExpiresAt(LocalDateTime passwordResetOtpExpiresAt) {
        this.passwordResetOtpExpiresAt = passwordResetOtpExpiresAt;
    }

    public boolean isLowStockEmailNotificationsEnabled() {
        return lowStockEmailNotificationsEnabled;
    }

    public void setLowStockEmailNotificationsEnabled(boolean lowStockEmailNotificationsEnabled) {
        this.lowStockEmailNotificationsEnabled = lowStockEmailNotificationsEnabled;
    }

    public boolean isOutOfStockEmailNotificationsEnabled() {
        return outOfStockEmailNotificationsEnabled;
    }

    public void setOutOfStockEmailNotificationsEnabled(boolean outOfStockEmailNotificationsEnabled) {
        this.outOfStockEmailNotificationsEnabled = outOfStockEmailNotificationsEnabled;
    }
}
