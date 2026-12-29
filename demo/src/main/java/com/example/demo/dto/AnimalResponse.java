package com.example.demo.dto;
import com.example.demo.model.Animal;
import java.math.BigDecimal;
import java.time.LocalDate;
public record AnimalResponse(Long id,String brinco,LocalDate dataNascimento,String especie,String raca,BigDecimal peso,Long loteId,String loteNome,String fotoBase64){
    public static AnimalResponse of(Animal a,boolean includePhoto){
        return new AnimalResponse(a.getId(),a.getBrinco(),a.getDataNascimento(),a.getEspecie(),a.getRaca(),a.getPeso(),a.getLoteId(),a.getLoteNome(),includePhoto?a.getFotoBase64():null);
    }
}
