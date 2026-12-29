package com.example.demo.dto;
import com.example.demo.model.Lote;
public record LoteResponse(Long id,String nome,String localizacao,Integer capacidade,long quantidadeAnimais){
    public static LoteResponse of(Lote l,long count){return new LoteResponse(l.getId(),l.getNome(),l.getLocalizacao(),l.getCapacidade(),count);}
}
