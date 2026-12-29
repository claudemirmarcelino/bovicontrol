package com.example.demo.repository;
import com.example.demo.model.BoviSession;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface SessionRepository extends JpaRepository<BoviSession,Long> {
    Optional<BoviSession> findByTokenHashAndExpiresAtAfter(String hash,Instant now);
    void deleteByTokenHash(String hash);
    void deleteByExpiresAtBefore(Instant now);
}
