package com.example.demo.dto;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
public record EventoRequest(@NotBlank @Size(max=80) String tipo,@NotNull LocalDate data,@Size(max=1000) String descricao,@Positive Long animalId,@Positive Long loteId){}
