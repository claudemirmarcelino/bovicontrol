package com.example.demo.repository;
import com.example.demo.model.BoviUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface UserRepository extends JpaRepository<BoviUser,Long> {
    Optional<BoviUser> findByUsername(String username);
    Optional<BoviUser> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}
