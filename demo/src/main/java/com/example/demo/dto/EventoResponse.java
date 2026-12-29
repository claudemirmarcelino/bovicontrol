package com.example.demo.dto;
import com.example.demo.model.Evento;
import java.time.LocalDate;
public record EventoResponse(Long id,String tipo,LocalDate data,String descricao,Long animalId,String animalBrinco,Long loteId,String loteNome){
    public static EventoResponse of(Evento e){
        var a=e.getAnimal();var l=e.getLote();
        return new EventoResponse(e.getId(),e.getTipo(),e.getData(),e.getDescricao(),a==null?null:a.getId(),a==null?null:a.getBrinco(),l==null?null:l.getId(),l==null?null:l.getNome());
    }
}
