package com.example.demo.model;
import jakarta.persistence.*;

@Entity
@Table(name="bovi_lotes",uniqueConstraints=@UniqueConstraint(name="uq_bovi_owner_lote",columnNames={"owner_id","nome"}))
public class Lote {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="owner_id",nullable=false) private Long ownerId;
    @Column(nullable=false,length=100) private String nome;
    @Column(length=200) private String localizacao;
    private Integer capacidade;
    protected Lote(){}
    public Lote(Long ownerId){this.ownerId=ownerId;}
    public void update(String nome,String localizacao,Integer capacidade){this.nome=nome;this.localizacao=localizacao;this.capacidade=capacidade;}
    public Long getId(){return id;}
    public String getNome(){return nome;}
    public String getLocalizacao(){return localizacao;}
    public Integer getCapacidade(){return capacidade;}
}
