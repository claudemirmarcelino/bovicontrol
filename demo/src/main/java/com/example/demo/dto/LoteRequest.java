package com.example.demo.dto;
import jakarta.validation.constraints.*;
public record LoteRequest(@NotBlank @Size(max=100) String nome,@Size(max=200) String localizacao,@Positive Integer capacidade){}
