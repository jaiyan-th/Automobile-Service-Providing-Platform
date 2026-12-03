package com.roadconnect.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class RateLimitFilter extends OncePerRequestFilter {
    @Value("${roadconnect.rate-limit-enabled:true}")
    private boolean enabled;

    private record WindowCounter(long windowEpochMinute, AtomicInteger count) {}
    private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        if (!enabled) {
            filterChain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI();
        int limit = 0;
        if (path.startsWith("/api/v1/auth/login") || path.startsWith("/api/v1/auth/register")
                || path.startsWith("/api/v1/auth/forgot-password")) {
            limit = 20; // 20 auth attempts per minute per IP
        } else if (path.startsWith("/api/v1/ai/chat")) {
            limit = 30; // 30 AI requests per minute per IP
        }

        if (limit > 0) {
            String ip = request.getHeader("X-Forwarded-For");
            if (ip == null || ip.isBlank()) ip = request.getRemoteAddr();
            String key = ip + ":" + path;
            long currentMinute = Instant.now().getEpochSecond() / 60;

            WindowCounter wc = counters.compute(key, (k, existing) -> {
                if (existing == null || existing.windowEpochMinute() != currentMinute) {
                    return new WindowCounter(currentMinute, new AtomicInteger(1));
                }
                existing.count().incrementAndGet();
                return existing;
            });

            if (wc.count().get() > limit) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.getWriter().write(
                        "{\"error\":{\"code\":\"rate_limit_exceeded\",\"message\":\"Too many requests. Please wait a minute and try again.\"}}"
                );
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
