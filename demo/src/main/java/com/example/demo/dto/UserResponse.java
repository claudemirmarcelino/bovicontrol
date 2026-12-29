package com.example.demo.dto;
import com.example.demo.model.BoviUser;
public record UserResponse(Long id,String username,String email,String nome){
    public static UserResponse of(BoviUser u){return new UserResponse(u.getId(),u.getUsername(),u.getEmail(),u.getNome());}
}
