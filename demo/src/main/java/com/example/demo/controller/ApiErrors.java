package com.example.demo.controller;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(ResponseStatusException.class) ResponseEntity<Map<String,String>> status(ResponseStatusException ex){
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message",ex.getReason()==null?"Requisição inválida":ex.getReason()));
    }
    @ExceptionHandler(MethodArgumentNotValidException.class) ResponseEntity<Map<String,String>> validation(MethodArgumentNotValidException ex){
        var e=ex.getBindingResult().getFieldError();
        return ResponseEntity.badRequest().body(Map.of("message",e==null?"Dados inválidos":e.getField()+": "+e.getDefaultMessage()));
    }
    @ExceptionHandler(HttpMessageNotReadableException.class) ResponseEntity<Map<String,String>> malformed(){
        return ResponseEntity.badRequest().body(Map.of("message","Dados em formato inválido"));
    }
    @ExceptionHandler(DataIntegrityViolationException.class) ResponseEntity<Map<String,String>> conflict(){
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message","Registro já existente ou dados em conflito"));
    }
}
