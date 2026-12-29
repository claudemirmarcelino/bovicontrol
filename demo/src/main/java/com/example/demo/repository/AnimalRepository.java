package com.example.demo.repository;
import com.example.demo.model.Animal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AnimalRepository extends JpaRepository<Animal,Long> {
    List<Animal> findAllByOwnerIdOrderByIdDesc(Long ownerId);
    Optional<Animal> findByIdAndOwnerId(Long id,Long ownerId);
    boolean existsByOwnerIdAndBrinco(Long ownerId,String brinco);
    boolean existsByOwnerIdAndBrincoAndIdNot(Long ownerId,String brinco,Long id);
    long countByOwnerIdAndLote_Id(Long ownerId,Long loteId);
    boolean existsByOwnerIdAndLote_Id(Long ownerId,Long loteId);
}
