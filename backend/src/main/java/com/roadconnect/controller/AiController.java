package com.roadconnect.controller;

import com.roadconnect.model.*;
import com.roadconnect.repository.*;
import com.roadconnect.service.ProviderSearchService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {
    private final AIConversationRepository convRepo;
    private final AIMessageRepository msgRepo;
    private final ProviderSearchService searchService;

    public AiController(
            AIConversationRepository convRepo,
            AIMessageRepository msgRepo,
            ProviderSearchService searchService
    ) {
        this.convRepo = convRepo;
        this.msgRepo = msgRepo;
        this.searchService = searchService;
    }

    @PostMapping("/chat")
    @SuppressWarnings("unchecked")
    public Map<String, Object> chat(@RequestBody Map<String, Object> body, @AuthenticationPrincipal User user) {
        String message = String.valueOf(body.getOrDefault("message", "")).trim();
        String convId = body.get("conversation_id") != null ? String.valueOf(body.get("conversation_id")) : null;
        Double lat = body.get("latitude") instanceof Number n ? n.doubleValue() : null;
        Double lng = body.get("longitude") instanceof Number n ? n.doubleValue() : null;
        String lang = body.get("language") != null ? String.valueOf(body.get("language")) : user.getPreferredLanguage();

        AIConversation conv = convId != null
                ? convRepo.findByIdAndUserId(convId, user.getId()).orElseGet(() -> createConv(user, message))
                : createConv(user, message);

        AIMessage userMsg = new AIMessage();
        userMsg.setConversationId(conv.getId());
        userMsg.setRole("user");
        userMsg.setContent(message);
        msgRepo.save(userMsg);

        String text = message.toLowerCase();
        String problemType = null;
        if (text.contains("puncture") || text.contains("tyre") || text.contains("tire")) problemType = "tyre_puncture";
        else if (text.contains("battery")) problemType = "battery_failure";
        else if (text.contains("engine") || text.contains("overheat")) problemType = "engine_breakdown";
        else if (text.contains("start")) problemType = "starting_issue";
        else if (text.contains("tow")) problemType = "towing";

        String category = null;
        boolean onSite = false;
        if (text.contains("continue") || text.contains("cannot be repaired") || text.contains("replacement")) {
            category = "cab-services";
        } else if (problemType != null || text.contains("mechanic") || text.contains("roadside")) {
            category = "roadside-assistance";
            onSite = true;
        } else if (text.contains("cab") || text.contains("taxi")) {
            category = "cab-services";
        } else if (text.contains("rent") || text.contains("seater")) {
            category = "car-rentals";
        }

        Map<String, Object> searchRes = searchService.searchProviders(
                null, category, problemType, lat, lng, 25.0, null, null, onSite, false,
                lat != null ? "distance" : "rating", 1, 5
        );
        List<Map<String, Object>> providers = (List<Map<String, Object>>) searchRes.get("items");

        StringBuilder reply = new StringBuilder();
        if (text.contains("accident") || text.contains("fire") || text.contains("injury")) {
            reply.append("Safety Notice: If there is an accident, fire, or injury, call official emergency services (112 / 108) immediately.\n\n");
        }
        if ("ta".equals(lang)) {
            reply.append("உங்கள் தேவைக்கு ஏற்ப சரிபார்க்கப்பட்ட RoadConnect சேவையாளர்கள் கீழே உள்ளனர்:\n");
        } else {
            reply.append("Here are verified RoadConnect providers matching your request:\n");
        }
        if (providers.isEmpty()) {
            reply.append("No approved providers matched your exact filter nearby. Try expanding your radius on the Explore page.");
        } else {
            for (int i = 0; i < Math.min(3, providers.size()); i++) {
                Map<String, Object> p = providers.get(i);
                reply.append("• ").append(p.get("business_name"))
                        .append(" (").append(p.get("distance_km") != null ? p.get("distance_km") + " km away" : p.get("city"))
                        .append(") — Status: ").append(p.get("availability_status"))
                        .append(", Rating: ").append(p.get("average_rating")).append("/5\n");
            }
        }

        AIMessage botMsg = new AIMessage();
        botMsg.setConversationId(conv.getId());
        botMsg.setRole("assistant");
        botMsg.setContent(reply.toString().trim());
        msgRepo.save(botMsg);

        return Map.of(
                "conversation_id", conv.getId(),
                "reply", botMsg.getContent(),
                "recommended_providers", providers,
                "disclaimer", "AI-generated guidance based on current RoadConnect listings. Always confirm pricing, availability, and safety directly with the service provider."
        );
    }

    private AIConversation createConv(User user, String title) {
        AIConversation c = new AIConversation();
        c.setUserId(user.getId());
        c.setTitle(title.length() > 80 ? title.substring(0, 80) : title);
        return convRepo.save(c);
    }
}
