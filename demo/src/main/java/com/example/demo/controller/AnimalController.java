package com.example.demo.controller;

import com.example.demo.dto.*;
import com.example.demo.model.*;
import com.example.demo.repository.*;
import jakarta.validation.Valid;
import java.util.Base64;
import java.util.List;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/animais") @Transactional(readOnly=true)
public class AnimalController {
    private final AnimalRepository animals;
    private final LoteRepository lotes;
    private final EventoRepository events;
    public AnimalController(AnimalRepository animals,LoteRepository lotes,EventoRepository events){this.animals=animals;this.lotes=lotes;this.events=events;}
    @GetMapping public List<AnimalResponse> list(@AuthenticationPrincipal Long owner){
        return animals.findAllByOwnerIdOrderByIdDesc(owner).stream().map(a->AnimalResponse.of(a,false)).toList();
    }
    @GetMapping("/{id}") public AnimalResponse get(@AuthenticationPrincipal Long owner,@PathVariable Long id){
        return AnimalResponse.of(find(owner,id),true);
    }
    @PostMapping @Transactional public ResponseEntity<AnimalResponse> create(@AuthenticationPrincipal Long owner,@Valid @RequestBody AnimalRequest r){
        if(animals.existsByOwnerIdAndBrinco(owner,r.brinco().trim()))duplicate();
        Animal a=new Animal(owner);apply(a,owner,r);
        return ResponseEntity.status(HttpStatus.CREATED).body(AnimalResponse.of(animals.saveAndFlush(a),true));
    }
    @PutMapping("/{id}") @Transactional public AnimalResponse update(@AuthenticationPrincipal Long owner,@PathVariable Long id,@Valid @RequestBody AnimalRequest r){
        Animal a=find(owner,id);
        if(animals.existsByOwnerIdAndBrincoAndIdNot(owner,r.brinco().trim(),id))duplicate();
        apply(a,owner,r);return AnimalResponse.of(animals.saveAndFlush(a),true);
    }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional public void delete(@AuthenticationPrincipal Long owner,@PathVariable Long id){
        Animal a=find(owner,id);
        if(events.existsByOwnerIdAndAnimal_Id(owner,id))throw new ResponseStatusException(HttpStatus.CONFLICT,"Animal possui eventos vinculados. Remova os vínculos antes de excluir.");
        animals.delete(a);animals.flush();
    }
    private Animal find(Long owner,Long id){return animals.findByIdAndOwnerId(id,owner).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Animal não encontrado"));}
    private static void duplicate(){throw new ResponseStatusException(HttpStatus.CONFLICT,"Brinco já cadastrado");}
    private void apply(Animal a,Long owner,AnimalRequest r){
        Lote lote=r.loteId()==null?null:lotes.findByIdAndOwnerId(r.loteId(),owner).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Lote não encontrado"));
        String photo=r.fotoBase64();
        if(photo!=null&&!photo.isBlank()){
            int comma=photo.indexOf(',');
            if(comma<0||!photo.substring(0,comma).matches("data:image/(jpeg|png|webp);base64"))
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Formato de foto inválido");
            try{if(Base64.getDecoder().decode(photo.substring(comma+1)).length>2_000_000)
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Foto excede 2 MB");}
            catch(IllegalArgumentException e){throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Foto inválida");}
        }else photo=null;
        a.update(r.brinco().trim(),r.dataNascimento(),r.especie().trim(),r.raca().trim(),r.peso(),lote,photo);
    }
}
