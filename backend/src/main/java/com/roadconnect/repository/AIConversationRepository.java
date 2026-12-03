package com.roadconnect.repository;

import com.roadconnect.model.AIConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AIConversationRepository extends JpaRepository<AIConversation, String> {
    List<AIConversation> findByUserIdOrderByUpdatedAtDesc(String userId);
    Optional<AIConversation> findByIdAndUserId(String id, String userId);
}
