package com.example.demo.controller;

import com.example.demo.dto.*;
import com.example.demo.model.Lote;
import com.example.demo.repository.*;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/lotes") @Transactional(readOnly=true)
public class LoteController {
    private final LoteRepository lotes;
    private final AnimalRepository animals;
    private final EventoRepository events;
    public LoteController(LoteRepository lotes,AnimalRepository animals,EventoRepository events){this.lotes=lotes;this.animals=animals;this.events=events;}
    @GetMapping public List<LoteResponse> list(@AuthenticationPrincipal Long owner){
        return lotes.findAllByOwnerIdOrderByNomeAsc(owner).stream().map(l->response(owner,l)).toList();
    }
    @GetMapping("/{id}") public LoteResponse get(@AuthenticationPrincipal Long owner,@PathVariable Long id){return response(owner,find(owner,id));}
    @PostMapping @Transactional public ResponseEntity<LoteResponse> create(@AuthenticationPrincipal Long owner,@Valid @RequestBody LoteRequest r){
        if(lotes.existsByOwnerIdAndNome(owner,r.nome().trim()))duplicate();
        Lote l=new Lote(owner);apply(l,r);
        return ResponseEntity.status(HttpStatus.CREATED).body(response(owner,lotes.saveAndFlush(l)));
    }
    @PutMapping("/{id}") @Transactional public LoteResponse update(@AuthenticationPrincipal Long owner,@PathVariable Long id,@Valid @RequestBody LoteRequest r){
        Lote l=find(owner,id);
        if(lotes.existsByOwnerIdAndNomeAndIdNot(owner,r.nome().trim(),id))duplicate();
        apply(l,r);return response(owner,lotes.saveAndFlush(l));
    }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional public void delete(@AuthenticationPrincipal Long owner,@PathVariable Long id){
        Lote l=find(owner,id);
        if(animals.existsByOwnerIdAndLote_Id(owner,id)||events.existsByOwnerIdAndLote_Id(owner,id))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Lote possui animais ou eventos vinculados. Remova os vínculos antes de excluir.");
        lotes.delete(l);lotes.flush();
    }
    private Lote find(Long owner,Long id){return lotes.findByIdAndOwnerId(id,owner).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Lote não encontrado"));}
    private LoteResponse response(Long owner,Lote l){return LoteResponse.of(l,animals.countByOwnerIdAndLote_Id(owner,l.getId()));}
    private static void duplicate(){throw new ResponseStatusException(HttpStatus.CONFLICT,"Já existe lote com este nome");}
    private static void apply(Lote l,LoteRequest r){l.update(r.nome().trim(),r.localizacao()==null?null:r.localizacao().trim(),r.capacidade());}
}
