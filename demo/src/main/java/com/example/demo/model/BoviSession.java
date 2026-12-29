package com.example.demo.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="bovi_sessions",uniqueConstraints=@UniqueConstraint(name="uq_bovi_session_hash",columnNames="token_hash"))
public class BoviSession {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="token_hash",nullable=false,length=64) private String tokenHash;
    @ManyToOne(optional=false,fetch=FetchType.EAGER) @JoinColumn(name="user_id",nullable=false) private BoviUser user;
    @Column(name="expires_at",nullable=false) private Instant expiresAt;
    protected BoviSession(){}
    public BoviSession(String tokenHash,BoviUser user,Instant expiresAt){
        this.tokenHash=tokenHash;this.user=user;this.expiresAt=expiresAt;
    }
    public BoviUser getUser(){return user;}
    public Instant getExpiresAt(){return expiresAt;}
}
