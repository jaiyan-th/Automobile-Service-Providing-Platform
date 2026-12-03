package com.roadconnect.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.roadconnect.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {
    @Value("${roadconnect.email-enabled:false}")
    private boolean emailEnabled;

    @Value("${roadconnect.email-api-key:}")
    private String apiKey;

    @Value("${roadconnect.email-from:noreply@roadconnect.example}")
    private String fromEmail;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public EmailService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public boolean isConfigured() {
        return emailEnabled && apiKey != null && !apiKey.isBlank();
    }

    public void sendEmail(String to, String subject, String htmlBody) {
        if (!isConfigured()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "email_service_disabled",
                    "Email delivery is disabled because no email service is configured.");
        }
        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "from", fromEmail,
                    "to", List.of(to),
                    "subject", subject,
                    "html", htmlBody
            ));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 400) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "email_delivery_failed", "Failed to send email");
            }
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "email_delivery_failed", "Email service error");
        }
    }
}
