package com.roadconnect.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class JwtService {
    private static final String DEFAULT_INSECURE = "change-this-to-a-long-random-secret-key-at-least-32-chars";
    private final SecretKey key;
    private final long accessTokenMinutes;
    private final SecureRandom secureRandom = new SecureRandom();

    public JwtService(
            @Value("${roadconnect.jwt-secret}") String secret,
            @Value("${roadconnect.access-token-minutes}") long accessTokenMinutes,
            @Value("${roadconnect.production:false}") boolean production
    ) {
        if (production && (secret == null || secret.isBlank() || DEFAULT_INSECURE.equals(secret) || secret.length() < 32)) {
            throw new IllegalStateException("Production mode requires a strong JWT_SECRET_KEY (at least 32 characters).");
        }
        byte[] raw = secret.getBytes(StandardCharsets.UTF_8);
        if (raw.length < 32) {
            raw = (secret + "0".repeat(32 - raw.length)).getBytes(StandardCharsets.UTF_8);
        }
        this.key = Keys.hmacShaKeyFor(raw);
        this.accessTokenMinutes = accessTokenMinutes;
    }

    public String createAccessToken(String userId, String role) {
        Instant now = Instant.now();
        Instant exp = now.plusSeconds(accessTokenMinutes * 60);
        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .claim("type", "access")
                .id(UUID.randomUUID().toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(exp))
                .signWith(key)
                .compact();
    }

    public Claims parseAccessToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        if (!"access".equals(claims.get("type", String.class))) {
            throw new IllegalArgumentException("Invalid token type");
        }
        return claims;
    }

    public String generateOpaqueToken() {
        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String hashToken(String token) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
