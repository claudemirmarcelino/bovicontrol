package com.example.demo.dto;
import java.time.Instant;
public record LoginResponse(String token,Instant expiresAt,UserResponse user){}
