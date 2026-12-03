package com.roadconnect.repository;

import com.roadconnect.model.AuthActionToken;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AuthActionTokenRepository extends JpaRepository<AuthActionToken, String> {
    Optional<AuthActionToken> findByTokenHashAndTokenType(String tokenHash, String tokenType);
}
