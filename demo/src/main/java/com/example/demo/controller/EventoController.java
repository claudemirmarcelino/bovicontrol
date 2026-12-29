package com.example.demo.controller;

import com.example.demo.dto.*;
import com.example.demo.model.*;
import com.example.demo.repository.*;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/eventos") @Transactional(readOnly=true)
public class EventoController {
    private final EventoRepository events;
    private final AnimalRepository animals;
    private final LoteRepository lotes;
    public EventoController(EventoRepository events,AnimalRepository animals,LoteRepository lotes){this.events=events;this.animals=animals;this.lotes=lotes;}
    @GetMapping public List<EventoResponse> list(@AuthenticationPrincipal Long owner){
        return events.findAllByOwnerIdOrderByDataDescIdDesc(owner).stream().map(EventoResponse::of).toList();
    }
    @GetMapping("/{id}") public EventoResponse get(@AuthenticationPrincipal Long owner,@PathVariable Long id){return EventoResponse.of(find(owner,id));}
    @PostMapping @Transactional public ResponseEntity<EventoResponse> create(@AuthenticationPrincipal Long owner,@Valid @RequestBody EventoRequest r){
        Evento e=new Evento(owner);apply(e,owner,r);
        return ResponseEntity.status(HttpStatus.CREATED).body(EventoResponse.of(events.saveAndFlush(e)));
    }
    @PutMapping("/{id}") @Transactional public EventoResponse update(@AuthenticationPrincipal Long owner,@PathVariable Long id,@Valid @RequestBody EventoRequest r){
        Evento e=find(owner,id);apply(e,owner,r);return EventoResponse.of(events.saveAndFlush(e));
    }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional public void delete(@AuthenticationPrincipal Long owner,@PathVariable Long id){events.delete(find(owner,id));}
    private Evento find(Long owner,Long id){return events.findByIdAndOwnerId(id,owner).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Evento não encontrado"));}
    private void apply(Evento e,Long owner,EventoRequest r){
        if(r.animalId()==null&&r.loteId()==null)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Vincule um animal ou um lote ao evento");
        Animal a=r.animalId()==null?null:animals.findByIdAndOwnerId(r.animalId(),owner).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Animal não encontrado"));
        Lote l=r.loteId()==null?null:lotes.findByIdAndOwnerId(r.loteId(),owner).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Lote não encontrado"));
        e.update(r.tipo().trim(),r.data(),r.descricao()==null?null:r.descricao().trim(),a,l);
    }
}
