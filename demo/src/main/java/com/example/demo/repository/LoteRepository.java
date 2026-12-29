package com.example.demo.repository;
import com.example.demo.model.Lote;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface LoteRepository extends JpaRepository<Lote,Long>{
    List<Lote> findAllByOwnerIdOrderByNomeAsc(Long ownerId);
    Optional<Lote> findByIdAndOwnerId(Long id,Long ownerId);
    boolean existsByOwnerIdAndNome(Long ownerId,String nome);
    boolean existsByOwnerIdAndNomeAndIdNot(Long ownerId,String nome,Long id);
}
