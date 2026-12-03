package com.roadconnect.repository;

import com.roadconnect.model.AIMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AIMessageRepository extends JpaRepository<AIMessage, String> {
    List<AIMessage> findByConversationIdOrderByCreatedAtAsc(String conversationId);
    long countByRole(String role);
}
