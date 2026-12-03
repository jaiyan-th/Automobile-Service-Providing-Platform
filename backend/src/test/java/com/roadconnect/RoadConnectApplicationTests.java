package com.roadconnect;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class RoadConnectApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void healthAndSeededProvidersWork() throws Exception {
        mockMvc.perform(get("/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.backend").value("Java Spring Boot"));

        mockMvc.perform(get("/api/v1/providers/nearby")
                        .param("lat", "11.30")
                        .param("lng", "76.94")
                        .param("radius_km", "15")
                        .param("problem_type", "tyre_puncture")
                        .param("on_site_only", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1));
    }

    @Test
    void authRbacAndAiAssistantFlow() throws Exception {
        // 1. Admin role registration must be rejected
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "full_name": "Fake Admin",
                                  "email": "fake@roadconnect.example",
                                  "phone_number": "+919876543211",
                                  "password": "StrongPassword1",
                                  "role": "admin"
                                }
                                """))
                .andExpect(status().isUnprocessableEntity());

        // 2. Register customer
        MvcResult regRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "full_name": "Test Traveller",
                                  "email": "traveller1@roadconnect.example",
                                  "phone_number": "+919876543299",
                                  "password": "StrongPassword1",
                                  "role": "customer"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("customer"))
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regRes.getResponse().getContentAsString());
        String custToken = regJson.get("access_token").asText();

        // 3. Customer cannot access admin or partner endpoints
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + custToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/partner/profile")
                        .header("Authorization", "Bearer " + custToken))
                .andExpect(status().isForbidden());

        // 4. AI assistant returns grounded providers
        mockMvc.perform(post("/api/v1/ai/chat")
                        .header("Authorization", "Bearer " + custToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "message": "My car has a tyre puncture, find someone who can come to my location.",
                                  "latitude": 11.30,
                                  "longitude": 76.94
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommended_providers[0].business_name").value("Kovai Roadside & Auto Care"));
    }
}
