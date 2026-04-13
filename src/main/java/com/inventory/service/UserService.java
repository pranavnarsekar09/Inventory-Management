package com.inventory.service;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.inventory.dto.AccountResponse;
import com.inventory.dto.UpdateUserRoleRequest;
import com.inventory.dto.UpdateAccountRequest;
import com.inventory.dto.UserSummaryResponse;
import com.inventory.model.AppUser;
import com.inventory.model.UserRole;
import com.inventory.repository.AppUserRepository;
import com.inventory.security.JwtService;

@Service
public class UserService {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(AppUserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public List<UserSummaryResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .sorted(Comparator.comparing(user -> user.getUsername().toLowerCase(Locale.ROOT)))
                .map(user -> new UserSummaryResponse(
                        user.getId(),
                        user.getUsername(),
                        user.getEmail(),
                        user.getRole() != null ? user.getRole() : UserRole.STAFF,
                        user.getCreatedAt()))
                .toList();
    }

    public UserSummaryResponse updateRole(String userId, UpdateUserRoleRequest request) {
        if (request == null || request.role() == null || request.role().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role is required");
        }

        UserRole role;
        try {
            role = UserRole.valueOf(request.role().trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role. Use ADMIN, MANAGER, or STAFF");
        }

        var user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        user.setRole(role);
        userRepository.save(user);

        return new UserSummaryResponse(user.getId(), user.getUsername(), user.getEmail(), role, user.getCreatedAt());
    }

    public AccountResponse getCurrentAccount(String username) {
        AppUser user = userRepository.findByUsername(normalizeUsername(username))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return toAccountResponse(user);
    }

    public AccountResponse updateCurrentAccount(String currentUsername, UpdateAccountRequest request) {
        AppUser user = userRepository.findByUsername(normalizeUsername(currentUsername))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String nextUsername = normalizeUsername(request.username());
        String nextEmail = normalizeEmail(request.email());

        if (nextUsername == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username is required");
        }
        if (nextEmail == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid email is required");
        }

        if (!nextUsername.equals(user.getUsername()) && userRepository.existsByUsername(nextUsername)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username already exists");
        }
        if (!nextEmail.equals(user.getEmail()) && userRepository.existsByEmail(nextEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already exists");
        }

        String newPassword = trimToNull(request.newPassword());
        if (newPassword != null) {
            String currentPassword = trimToNull(request.currentPassword());
            if (currentPassword == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is required to set a new password");
            }
            if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
            }
            if (newPassword.length() < 6) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be at least 6 characters");
            }
            user.setPasswordHash(passwordEncoder.encode(newPassword));
        }

        user.setUsername(nextUsername);
        user.setEmail(nextEmail);
        user.setLowStockEmailNotificationsEnabled(Boolean.TRUE.equals(request.lowStockEmailNotificationsEnabled()));
        user.setOutOfStockEmailNotificationsEnabled(Boolean.TRUE.equals(request.outOfStockEmailNotificationsEnabled()));
        userRepository.save(user);

        return toAccountResponse(user);
    }

    private AccountResponse toAccountResponse(AppUser user) {
        UserRole role = user.getRole() != null ? user.getRole() : UserRole.STAFF;
        return new AccountResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                role,
                user.getCreatedAt(),
                user.isLowStockEmailNotificationsEnabled(),
                user.isOutOfStockEmailNotificationsEnabled(),
                jwtService.generateToken(user.getUsername(), role));
    }

    private String normalizeUsername(String username) {
        if (username == null) {
            return null;
        }
        String trimmed = username.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizeEmail(String email) {
        String normalized = normalizeUsername(email);
        if (normalized == null || !EMAIL_PATTERN.matcher(normalized).matches()) {
            return null;
        }
        return normalized;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
