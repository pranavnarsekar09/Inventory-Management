package com.inventory.service;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.regex.Pattern;

import java.security.SecureRandom;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.inventory.dto.AuthRequest;
import com.inventory.dto.AuthResponse;
import com.inventory.dto.ForgotPasswordRequest;
import com.inventory.dto.MessageResponse;
import com.inventory.dto.ResetPasswordRequest;
import com.inventory.model.AppUser;
import com.inventory.model.UserRole;
import com.inventory.repository.AppUserRepository;
import com.inventory.security.JwtService;

@Service
public class AuthService {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    public AuthService(AppUserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    public AuthResponse signup(AuthRequest request) {
        String username = normalizeUsername(request.username());
        String email = normalizeEmail(request.email());
        String password = request.password();

        if (username == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username is required");
        }
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }
        if (password == null || password.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters");
        }
        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username already exists");
        }
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already exists");
        }

        AppUser user = new AppUser();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(userRepository.count() == 0 ? UserRole.ADMIN : UserRole.STAFF);
        user.setCreatedAt(LocalDateTime.now());
        userRepository.save(user);

        return new AuthResponse(jwtService.generateToken(username, user.getRole()), username, user.getRole());
    }

    public AuthResponse login(AuthRequest request) {
        String username = normalizeUsername(request.username());
        String email = normalizeEmail(request.username());
        String password = request.password();

        if (username == null || password == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email/username and password are required");
        }

        AppUser user = (email != null
                ? userRepository.findByUsernameOrEmail(username, email)
                : userRepository.findByUsername(username))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        backfillEmailIfMissing(user);

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        String normalizedUsername = normalizeUsername(user.getUsername());
        UserRole role = user.getRole() != null ? user.getRole() : UserRole.STAFF;
        return new AuthResponse(jwtService.generateToken(normalizedUsername, role), normalizedUsername, role);
    }

    public MessageResponse sendPasswordResetOtp(ForgotPasswordRequest request) {
        String email = normalizeEmail(request.email());
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }

        AppUser user = userRepository.findByEmail(email)
                .or(() -> userRepository.findByUsername(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found for this email"));

        backfillEmailIfMissing(user);

        String otp = generateOtp();
        user.setPasswordResetOtpHash(passwordEncoder.encode(otp));
        user.setPasswordResetOtpExpiresAt(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        emailService.sendPasswordResetOtp(user.getEmail(), otp);
        return new MessageResponse("OTP sent to your email");
    }

    public MessageResponse resetPassword(ResetPasswordRequest request) {
        String email = normalizeEmail(request.email());
        String otp = request.otp() != null ? request.otp().trim() : null;
        String newPassword = request.newPassword();

        if (email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }
        if (otp == null || otp.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP is required");
        }
        if (newPassword == null || newPassword.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be at least 6 characters");
        }

        AppUser user = userRepository.findByEmail(email)
                .or(() -> userRepository.findByUsername(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found for this email"));

        backfillEmailIfMissing(user);

        if (user.getPasswordResetOtpHash() == null || user.getPasswordResetOtpExpiresAt() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please request a new OTP");
        }
        if (user.getPasswordResetOtpExpiresAt().isBefore(LocalDateTime.now())) {
            clearPasswordResetState(user);
            userRepository.save(user);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP has expired. Please request a new one");
        }
        if (!passwordEncoder.matches(otp, user.getPasswordResetOtpHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        clearPasswordResetState(user);
        userRepository.save(user);
        return new MessageResponse("Password reset successful");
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

    private String generateOtp() {
        return String.valueOf(100000 + SECURE_RANDOM.nextInt(900000));
    }

    private void clearPasswordResetState(AppUser user) {
        user.setPasswordResetOtpHash(null);
        user.setPasswordResetOtpExpiresAt(null);
    }

    private void backfillEmailIfMissing(AppUser user) {
        if (user.getEmail() == null) {
            String fallbackEmail = normalizeEmail(user.getUsername());
            if (fallbackEmail != null) {
                user.setEmail(fallbackEmail);
                userRepository.save(user);
            }
        }
    }
}
