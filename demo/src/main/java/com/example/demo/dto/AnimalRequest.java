package com.example.demo.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
public record AnimalRequest(
    @NotBlank @Size(max=60) String brinco,
    @NotNull @PastOrPresent LocalDate dataNascimento,
    @NotBlank @Size(max=60) String especie,
    @NotBlank @Size(max=60) String raca,
    @Positive @Digits(integer=7,fraction=2) BigDecimal peso,
    @Positive Long loteId,
    @Size(max=2800000,message="Foto excede o limite permitido") String fotoBase64
){}
