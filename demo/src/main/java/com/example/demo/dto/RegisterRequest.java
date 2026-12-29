package com.example.demo.dto;
import jakarta.validation.constraints.*;
public record RegisterRequest(
    @NotBlank @Pattern(regexp="[a-zA-Z0-9._-]{3,40}",message="Usuário deve ter 3 a 40 caracteres, letras, números, ponto, hífen ou sublinhado") String username,
    @NotBlank @Email @Size(max=254) String email,
    @NotBlank @Size(max=120) String nome,
    @NotBlank @Size(min=8,max=72,message="Senha deve ter de 8 a 72 caracteres") String password
){}
