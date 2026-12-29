package com.example.demo.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name="bovi_animals",uniqueConstraints=@UniqueConstraint(name="uq_bovi_owner_brinco",columnNames={"owner_id","brinco"}))
public class Animal {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="owner_id",nullable=false) private Long ownerId;
    @Column(nullable=false,length=60) private String brinco;
    @Column(name="data_nascimento",nullable=false) private LocalDate dataNascimento;
    @Column(nullable=false,length=60) private String especie;
    @Column(nullable=false,length=60) private String raca;
    @Column(precision=9,scale=2) private BigDecimal peso;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="lote_id",foreignKey=@ForeignKey(name="fk_bovi_animal_lote")) private Lote lote;
    @Column(name="foto_base64",columnDefinition="TEXT") private String fotoBase64;
    protected Animal(){}
    public Animal(Long ownerId){this.ownerId=ownerId;}
    public void update(String brinco,LocalDate dataNascimento,String especie,String raca,BigDecimal peso,Lote lote,String fotoBase64){
        this.brinco=brinco;this.dataNascimento=dataNascimento;this.especie=especie;this.raca=raca;
        this.peso=peso;this.lote=lote;this.fotoBase64=fotoBase64;
    }
    public Long getId(){return id;}
    public String getBrinco(){return brinco;}
    public LocalDate getDataNascimento(){return dataNascimento;}
    public String getEspecie(){return especie;}
    public String getRaca(){return raca;}
    public BigDecimal getPeso(){return peso;}
    public Long getLoteId(){return lote==null?null:lote.getId();}
    public String getLoteNome(){return lote==null?null:lote.getNome();}
    public String getFotoBase64(){return fotoBase64;}
}
