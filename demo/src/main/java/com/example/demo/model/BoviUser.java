package com.example.demo.model;

import jakarta.persistence.*;

@Entity
@Table(name="bovi_users", uniqueConstraints={
    @UniqueConstraint(name="uq_bovi_username",columnNames="username"),
    @UniqueConstraint(name="uq_bovi_email",columnNames="email")})
public class BoviUser {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false,length=40) private String username;
    @Column(nullable=false,length=254) private String email;
    @Column(nullable=false,length=120) private String nome;
    @Column(name="password_hash",nullable=false,length=100) private String passwordHash;
    protected BoviUser() {}
    public BoviUser(String username,String email,String nome,String passwordHash) {
        this.username=username; this.email=email; this.nome=nome; this.passwordHash=passwordHash;
    }
    public Long getId(){return id;}
    public String getUsername(){return username;}
    public String getEmail(){return email;}
    public String getNome(){return nome;}
    public String getPasswordHash(){return passwordHash;}
}
