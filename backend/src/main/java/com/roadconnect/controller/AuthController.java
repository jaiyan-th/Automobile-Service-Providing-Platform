package com.roadconnect.controller;

import com.roadconnect.exception.ApiException;
import com.roadconnect.model.AuthActionToken;
import com.roadconnect.model.RefreshSession;
import com.roadconnect.model.User;
import com.roadconnect.repository.AuthActionTokenRepository;
import com.roadconnect.repository.RefreshSessionRepository;
import com.roadconnect.repository.UserRepository;
import com.roadconnect.security.JwtService;
import com.roadconnect.service.EmailService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private static final String REFRESH_COOKIE = "rc_refresh_token";
    private final UserRepository userRepo;
    private final RefreshSessionRepository sessionRepo;
    private final AuthActionTokenRepository actionTokenRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    @Value("${roadconnect.access-token-minutes}")
    private long accessMinutes;

    @Value("${roadconnect.refresh-token-days}")
    private long refreshDays;

    @Value("${roadconnect.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${roadconnect.production}")
    private boolean production;

    public AuthController(
            UserRepository userRepo,
            RefreshSessionRepository sessionRepo,
            AuthActionTokenRepository actionTokenRepo,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService
    ) {
        this.userRepo = userRepo;
        this.sessionRepo = sessionRepo;
        this.actionTokenRepo = actionTokenRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    public record RegisterReq(
            @NotBlank @Size(min = 2, max = 120) String full_name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 20) String phone_number,
            @NotBlank @Size(min = 8, max = 128) String password,
            @Pattern(regexp = "^(customer|provider)$", message = "Role must be customer or provider") String role,
            String preferred_language
    ) {}

    public record LoginReq(@NotBlank @Email String email, @NotBlank String password) {}

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterReq req, HttpServletResponse res) {
        if (userRepo.existsByEmailIgnoreCase(req.email().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "conflict", "An account with this email already exists");
        }
        User user = new User();
        user.setFullName(req.full_name().trim());
        user.setEmail(req.email().toLowerCase().trim());
        user.setPhoneNumber(req.phone_number().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(req.role() != null ? req.role() : "customer");
        user.setPreferredLanguage(req.preferred_language() != null ? req.preferred_language() : "en");
        userRepo.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(issueSession(user, res));
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginReq req, HttpServletResponse res) {
        User user = userRepo.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "Invalid email or password"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "Invalid email or password");
        }
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "forbidden", "Account has been suspended");
        }
        return issueSession(user, res);
    }

    @PostMapping("/refresh")
    public Map<String, Object> refresh(HttpServletRequest req, HttpServletResponse res) {
        String raw = extractCookie(req);
        if (raw == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "Refresh token cookie is missing");
        }
        String hash = jwtService.hashToken(raw);
        RefreshSession session = sessionRepo.findByTokenHash(hash)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "Invalid refresh session"));

        if (session.isRevoked()) {
            sessionRepo.findByFamilyId(session.getFamilyId()).forEach(s -> {
                s.setRevoked(true);
                sessionRepo.save(s);
            });
            throw new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "Refresh token reuse detected");
        }
        if (session.getExpiresAt().isBefore(Instant.now())) {
            session.setRevoked(true);
            sessionRepo.save(session);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "Refresh session expired");
        }

        User user = userRepo.findById(session.getUserId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "User not found"));

        String newRaw = jwtService.generateOpaqueToken();
        String newHash = jwtService.hashToken(newRaw);
        session.setRevoked(true);
        session.setReplacedByTokenHash(newHash);
        sessionRepo.save(session);

        RefreshSession next = new RefreshSession();
        next.setUserId(user.getId());
        next.setTokenHash(newHash);
        next.setFamilyId(session.getFamilyId());
        next.setExpiresAt(Instant.now().plus(refreshDays, ChronoUnit.DAYS));
        sessionRepo.save(next);

        setCookie(res, newRaw);
        return buildTokenPayload(user, jwtService.createAccessToken(user.getId(), user.getRole()));
    }

    @PostMapping("/logout")
    public Map<String, String> logout(HttpServletRequest req, HttpServletResponse res) {
        String raw = extractCookie(req);
        if (raw != null) {
            sessionRepo.findByTokenHash(jwtService.hashToken(raw)).ifPresent(s -> {
                s.setRevoked(true);
                sessionRepo.save(s);
            });
        }
        ResponseCookie clear = ResponseCookie.from(REFRESH_COOKIE, "")
                .httpOnly(true).secure(production).sameSite("Lax").path("/api/v1/auth").maxAge(0).build();
        res.addHeader(HttpHeaders.SET_COOKIE, clear.toString());
        return Map.of("message", "Logged out successfully");
    }

    @PostMapping("/verify-email")
    public Map<String, String> verifyEmail(@RequestBody Map<String, String> body) {
        String raw = body.get("token");
        if (raw == null || raw.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "bad_request", "Verification token is required");
        }
        AuthActionToken token = actionTokenRepo.findByTokenHashAndTokenType(jwtService.hashToken(raw), "email_verify")
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "invalid_token", "Invalid verification token"));
        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "expired_token", "Verification token has expired");
        }
        token.setUsedAt(Instant.now());
        actionTokenRepo.save(token);
        userRepo.findById(token.getUserId()).ifPresent(u -> {
            u.setEmailVerified(true);
            userRepo.save(u);
        });
        return Map.of("message", "Email verified successfully");
    }

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@RequestBody Map<String, String> body) {
        if (!emailService.isConfigured()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "email_service_disabled",
                    "Password reset via email is disabled because no email service is configured.");
        }
        String email = String.valueOf(body.getOrDefault("email", "")).toLowerCase().trim();
        userRepo.findByEmailIgnoreCase(email).ifPresent(user -> {
            String raw = jwtService.generateOpaqueToken();
            AuthActionToken t = new AuthActionToken();
            t.setUserId(user.getId());
            t.setTokenType("password_reset");
            t.setTokenHash(jwtService.hashToken(raw));
            t.setExpiresAt(Instant.now().plus(1, ChronoUnit.HOURS));
            actionTokenRepo.save(t);
            String link = frontendUrl + "/reset-password?token=" + raw;
            emailService.sendEmail(user.getEmail(), "Reset your RoadConnect password",
                    "<p>Hello " + user.getFullName() + ",</p><p>Reset your password: <a href='" + link + "'>" + link + "</a></p>");
        });
        return Map.of("message", "If an account exists for that email, a password reset link has been sent.");
    }

    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@RequestBody Map<String, String> body) {
        String raw = body.get("token");
        String newPass = body.get("new_password");
        if (raw == null || newPass == null || newPass.length() < 8) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "bad_request", "Valid token and password (min 8 chars) are required");
        }
        AuthActionToken token = actionTokenRepo.findByTokenHashAndTokenType(jwtService.hashToken(raw), "password_reset")
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "invalid_token", "Invalid reset token"));
        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "expired_token", "Reset token has expired");
        }
        token.setUsedAt(Instant.now());
        actionTokenRepo.save(token);

        userRepo.findById(token.getUserId()).ifPresent(u -> {
            u.setPasswordHash(passwordEncoder.encode(newPass));
            userRepo.save(u);
        });
        sessionRepo.findByUserId(token.getUserId()).forEach(s -> {
            s.setRevoked(true);
            sessionRepo.save(s);
        });
        return Map.of("message", "Password has been reset successfully");
    }

    private Map<String, Object> issueSession(User user, HttpServletResponse res) {
        String rawRefresh = jwtService.generateOpaqueToken();
        RefreshSession session = new RefreshSession();
        session.setUserId(user.getId());
        session.setTokenHash(jwtService.hashToken(rawRefresh));
        session.setFamilyId(UUID.randomUUID().toString());
        session.setExpiresAt(Instant.now().plus(refreshDays, ChronoUnit.DAYS));
        sessionRepo.save(session);

        setCookie(res, rawRefresh);
        return buildTokenPayload(user, jwtService.createAccessToken(user.getId(), user.getRole()));
    }

    private void setCookie(HttpServletResponse res, String rawRefresh) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE, rawRefresh)
                .httpOnly(true)
                .secure(production)
                .sameSite("Lax")
                .path("/api/v1/auth")
                .maxAge(refreshDays * 24 * 60 * 60)
                .build();
        res.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private String extractCookie(HttpServletRequest req) {
        if (req.getCookies() == null) return null;
        for (Cookie c : req.getCookies()) {
            if (REFRESH_COOKIE.equals(c.getName())) return c.getValue();
        }
        return null;
    }

    private Map<String, Object> buildTokenPayload(User user, String accessToken) {
        return Map.of(
                "access_token", accessToken,
                "token_type", "bearer",
                "expires_in", accessMinutes * 60,
                "user", Map.of(
                        "id", user.getId(),
                        "full_name", user.getFullName(),
                        "email", user.getEmail(),
                        "phone_number", user.getPhoneNumber(),
                        "role", user.getRole(),
                        "is_active", user.isActive(),
                        "is_email_verified", user.isEmailVerified(),
                        "preferred_language", user.getPreferredLanguage()
                )
        );
    }
}
