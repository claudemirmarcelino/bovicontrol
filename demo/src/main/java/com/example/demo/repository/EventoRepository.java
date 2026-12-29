package com.example.demo.repository;
import com.example.demo.model.Evento;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface EventoRepository extends JpaRepository<Evento,Long>{
    List<Evento> findAllByOwnerIdOrderByDataDescIdDesc(Long ownerId);
    Optional<Evento> findByIdAndOwnerId(Long id,Long ownerId);
    boolean existsByOwnerIdAndAnimal_Id(Long ownerId,Long animalId);
    boolean existsByOwnerIdAndLote_Id(Long ownerId,Long loteId);
}
