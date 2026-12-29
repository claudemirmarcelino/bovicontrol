package com.example.demo.model;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity @Table(name="bovi_eventos")
public class Evento {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="owner_id",nullable=false) private Long ownerId;
    @Column(nullable=false,length=80) private String tipo;
    @Column(nullable=false) private LocalDate data;
    @Column(length=1000) private String descricao;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="animal_id",foreignKey=@ForeignKey(name="fk_bovi_evento_animal")) private Animal animal;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="lote_id",foreignKey=@ForeignKey(name="fk_bovi_evento_lote")) private Lote lote;
    protected Evento(){}
    public Evento(Long ownerId){this.ownerId=ownerId;}
    public void update(String tipo,LocalDate data,String descricao,Animal animal,Lote lote){
        this.tipo=tipo;this.data=data;this.descricao=descricao;this.animal=animal;this.lote=lote;
    }
    public Long getId(){return id;}
    public String getTipo(){return tipo;}
    public LocalDate getData(){return data;}
    public String getDescricao(){return descricao;}
    public Animal getAnimal(){return animal;}
    public Lote getLote(){return lote;}
}
