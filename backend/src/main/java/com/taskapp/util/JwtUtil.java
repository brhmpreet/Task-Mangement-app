package com.taskapp.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Component
public class JwtUtil {

    private final SecretKey secretKey;
    private final int expirationHours;

    public JwtUtil(@Value("${jwt.secret}") String secret,
                  @Value("${jwt.expiration-hours:24}") int expirationHours) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationHours = expirationHours;
    }

    public String generateToken(Long userId, Instant expiresAt) {
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .expiration(Date.from(expiresAt))
                .issuedAt(new Date())
                .signWith(secretKey)
                .compact();
    }

    public Instant expirationFromNow() {
        return Instant.now().plusSeconds(expirationHours * 3600L);
    }

    public Long getUserIdFromToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Long.parseLong(claims.getSubject());
        } catch (ExpiredJwtException e) {
            return null;
        }
    }
}
