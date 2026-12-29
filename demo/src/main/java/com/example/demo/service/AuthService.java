package com.example.demo.service;

import com.example.demo.dto.*;
import com.example.demo.model.*;
import com.example.demo.repository.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserRepository users;
    private final SessionRepository sessions;
    private final PasswordEncoder passwords;
    private final Duration lifetime;
    private final String dummyHash;
    private final SecureRandom random=new SecureRandom();
    public AuthService(UserRepository users,SessionRepository sessions,PasswordEncoder passwords,@Value("${bovi.session.hours:12}") long hours){
        this.users=users;this.sessions=sessions;this.passwords=passwords;
        this.lifetime=Duration.ofHours(hours);
        this.dummyHash=passwords.encode(UUID.randomUUID().toString());
    }
    private static String normalize(String value){return value.trim().toLowerCase(Locale.ROOT);}
    private static boolean validBytes(String value){return value.getBytes(StandardCharsets.UTF_8).length<=72;}
    @Transactional
    public LoginResponse register(RegisterRequest request){
        String username=normalize(request.username()),email=normalize(request.email());
        if(!validBytes(request.password()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Senha excede 72 bytes");
        if(users.existsByUsername(username)||users.existsByEmail(email))throw new ResponseStatusException(HttpStatus.CONFLICT,"Usuário ou email já cadastrado");
        BoviUser user=users.saveAndFlush(new BoviUser(username,email,request.nome().trim(),passwords.encode(request.password())));
        return issue(user);
    }
    @Transactional
    public LoginResponse login(LoginRequest request){
        String value=normalize(request.username());
        Optional<BoviUser> found=value.contains("@")?users.findByEmail(value):users.findByUsername(value);
        if(!validBytes(request.password()))throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Credenciais inválidas");
        String hash=found.map(BoviUser::getPasswordHash).orElse(dummyHash);
        boolean matches=passwords.matches(request.password(),hash);
        if(found.isEmpty()||!matches)throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Credenciais inválidas");
        return issue(found.get());
    }
    private LoginResponse issue(BoviUser user){
        Instant now=Instant.now(),expiry=now.plus(lifetime);
        sessions.deleteByExpiresAtBefore(now);
        byte[] bytes=new byte[32];random.nextBytes(bytes);
        String token=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        sessions.save(new BoviSession(hash(token),user,expiry));
        return new LoginResponse(token,expiry,UserResponse.of(user));
    }
    public Optional<Long> authenticate(String token){
        if(token==null||!token.matches("[A-Za-z0-9_-]{43}"))return Optional.empty();
        return sessions.findByTokenHashAndExpiresAtAfter(hash(token),Instant.now()).map(s->s.getUser().getId());
    }
    public UserResponse me(Long id){
        return users.findById(id).map(UserResponse::of).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Sessão inválida"));
    }
    @Transactional public void logout(String token){if(token!=null&&token.matches("[A-Za-z0-9_-]{43}"))sessions.deleteByTokenHash(hash(token));}
    private static String hash(String token){
        try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));}
        catch(NoSuchAlgorithmException e){throw new IllegalStateException(e);}
    }
}
