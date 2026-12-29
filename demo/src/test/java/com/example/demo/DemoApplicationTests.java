package com.example.demo;

import com.example.demo.repository.UserRepository;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class DemoApplicationTests {
    @LocalServerPort int port;
    @Autowired UserRepository users;
    @Autowired JdbcTemplate jdbc;
    private final HttpClient client=HttpClient.newHttpClient();
    private static final String PASS="Pass-teste-Longa!";
    private HttpResponse<String> request(String method,String path,String token,String body)throws Exception{
        var b=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+path));
        if(token!=null)b.header("Authorization","Bearer "+token);
        if(body!=null)b.header("Content-Type","application/json");
        b.method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(body));
        return client.send(b.build(),HttpResponse.BodyHandlers.ofString());
    }
    private static String token(HttpResponse<String> r){
        var m=Pattern.compile("\"token\"\\s*:\\s*\"([A-Za-z0-9_-]{43})\"").matcher(r.body());
        assertTrue(m.find(),"response must contain session token");
        return m.group(1);
    }
    private static long id(HttpResponse<String> r){
        var m=Pattern.compile("\"id\"\\s*:\\s*(\\d+)").matcher(r.body());
        assertTrue(m.find(),"response must contain ID");
        return Long.parseLong(m.group(1));
    }
    private static String registration(String username,String password){
        return "{\"username\":\""+username+"\",\"email\":\""+username+"@example.test\",\"nome\":\"Produtor Teste\",\"password\":\""+password+"\"}";
    }
    private static String login(String username,String password){
        return "{\"username\":\""+username+"\",\"password\":\""+password+"\"}";
    }
    private static String animal(String tag,String weight){
        return "{\"brinco\":\""+tag+"\",\"dataNascimento\":\"2022-03-15\",\"especie\":\"Bovino\",\"raca\":\"Nelore\",\"peso\":"+weight+"}";
    }
    @Test void authAndOwnershipCrud()throws Exception{
        assertEquals(200,request("GET","/health",null,null).statusCode());
        assertEquals(401,request("GET","/animais",null,null).statusCode());
        assertEquals(401,request("GET","/animais","x".repeat(43),null).statusCode());
        String username="a"+UUID.randomUUID().toString().substring(0,8),other="b"+UUID.randomUUID().toString().substring(0,8);
        assertEquals(400,request("POST","/auth/register",null,registration(username,"123")).statusCode());
        var reg=request("POST","/auth/register",null,registration(username,PASS));
        assertEquals(201,reg.statusCode());String a=token(reg);
        assertFalse(reg.body().contains(PASS));assertFalse(reg.body().contains("passwordHash"));
        var account=users.findByUsername(username).orElseThrow();
        assertTrue(account.getPasswordHash().startsWith("$2"));assertNotEquals(PASS,account.getPasswordHash());
        String stored=jdbc.queryForObject("select token_hash from bovi_sessions where user_id=?",String.class,account.getId());
        assertNotEquals(a,stored);assertEquals(64,stored.length());
        assertEquals(409,request("POST","/auth/register",null,registration(username,PASS)).statusCode());
        assertEquals(401,request("POST","/auth/login",null,login(username,"wrong-password")).statusCode());
        assertEquals(401,request("POST","/auth/login",null,login("missing-user",PASS)).statusCode());
        assertEquals(200,request("GET","/auth/me",a,null).statusCode());
        var loginResponse=request("POST","/auth/login",null,login(username.toUpperCase()+"@EXAMPLE.TEST",PASS));
        assertEquals(200,loginResponse.statusCode());String a2=token(loginResponse);
        var br=request("POST","/auth/register",null,registration(other,PASS));assertEquals(201,br.statusCode());String b=token(br);
        var created=request("POST","/animais",a,animal("TESTE-001","350.50"));
        assertEquals(201,created.statusCode());long id=id(created);
        assertEquals(409,request("POST","/animais",a,animal("TESTE-001","350")).statusCode());
        assertEquals(400,request("POST","/animais",a,animal("INVALIDO","-1")).statusCode());
        assertTrue(request("GET","/animais",a,null).body().contains("TESTE-001"));
        assertEquals("[]",request("GET","/animais",b,null).body());
        assertEquals(404,request("GET","/animais/"+id,b,null).statusCode());
        assertEquals(404,request("PUT","/animais/"+id,b,animal("ROUBO","100")).statusCode());
        assertEquals(404,request("DELETE","/animais/"+id,b,null).statusCode());
        assertEquals(201,request("POST","/animais",b,animal("TESTE-001","420")).statusCode());
        assertEquals(200,request("GET","/animais/"+id,a,null).statusCode());
        var edit=request("PUT","/animais/"+id,a,animal("TESTE-EDITADO","400"));
        assertEquals(200,edit.statusCode());assertTrue(edit.body().contains("TESTE-EDITADO"));
        assertEquals(204,request("DELETE","/animais/"+id,a,null).statusCode());
        assertEquals(404,request("GET","/animais/"+id,a,null).statusCode());
        assertEquals(204,request("POST","/auth/logout",a,null).statusCode());
        assertEquals(401,request("GET","/auth/me",a,null).statusCode());
        assertEquals(200,request("GET","/auth/me",a2,null).statusCode());
        String hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(a2.getBytes(StandardCharsets.UTF_8)));
        jdbc.update("update bovi_sessions set expires_at=? where token_hash=?",Timestamp.from(Instant.now().minusSeconds(60)),hash);
        assertEquals(401,request("GET","/auth/me",a2,null).statusCode());
    }

    @Test void lotesEventosAndRelationships()throws Exception{
        String username="l"+UUID.randomUUID().toString().substring(0,8),other="e"+UUID.randomUUID().toString().substring(0,8);
        String a=token(request("POST","/auth/register",null,registration(username,PASS)));
        String b=token(request("POST","/auth/register",null,registration(other,PASS)));
        assertEquals(401,request("GET","/lotes",null,null).statusCode());
        assertEquals(401,request("GET","/eventos",null,null).statusCode());
        String lot="{\"nome\":\"Lote teste\",\"localizacao\":\"Pasto norte\",\"capacidade\":30}";
        var lotResponse=request("POST","/lotes",a,lot);assertEquals(201,lotResponse.statusCode());long l=id(lotResponse);
        assertEquals(409,request("POST","/lotes",a,lot).statusCode());
        assertEquals(400,request("POST","/lotes",a,"{\"nome\":\"x\",\"capacidade\":-1}").statusCode());
        assertEquals("[]",request("GET","/lotes",b,null).body());
        assertEquals(404,request("GET","/lotes/"+l,b,null).statusCode());
        assertEquals(404,request("PUT","/lotes/"+l,b,lot).statusCode());
        String renamed="{\"nome\":\"Lote norte\",\"localizacao\":\"Pasto norte\",\"capacidade\":40}";
        assertEquals(200,request("PUT","/lotes/"+l,a,renamed).statusCode());
        String linked=animal("LOTE-001","300").substring(0,animal("LOTE-001","300").length()-1)+",\"loteId\":"+l+"}";
        assertEquals(404,request("POST","/animais",b,linked).statusCode());
        var ar=request("POST","/animais",a,linked);assertEquals(201,ar.statusCode());long ai=id(ar);
        assertTrue(request("GET","/lotes/"+l,a,null).body().matches("(?s).*\"quantidadeAnimais\"\\s*:\\s*1.*"));
        assertEquals(409,request("DELETE","/lotes/"+l,a,null).statusCode());
        String event="{\"tipo\":\"Vacinação\",\"data\":\"2027-01-10\",\"descricao\":\"Dose planejada\",\"animalId\":"+ai+",\"loteId\":"+l+"}";
        assertEquals(400,request("POST","/eventos",a,"{\"tipo\":\"Teste\",\"data\":\"2027-01-01\"}").statusCode());
        assertEquals(404,request("POST","/eventos",b,event).statusCode());
        var er=request("POST","/eventos",a,event);assertEquals(201,er.statusCode());long e=id(er);
        assertTrue(er.body().contains("LOTE-001"));assertTrue(er.body().contains("Lote norte"));
        assertTrue(request("GET","/eventos",a,null).body().contains("Vacinação"));
        assertEquals("[]",request("GET","/eventos",b,null).body());
        assertEquals(404,request("GET","/eventos/"+e,b,null).statusCode());
        assertEquals(404,request("PUT","/eventos/"+e,b,event).statusCode());
        assertEquals(404,request("DELETE","/eventos/"+e,b,null).statusCode());
        assertEquals(409,request("DELETE","/animais/"+ai,a,null).statusCode());
        assertEquals(200,request("PUT","/eventos/"+e,a,event.replace("Vacinação","Pesagem")).statusCode());
        assertTrue(request("GET","/eventos/"+e,a,null).body().contains("Pesagem"));
        assertEquals(204,request("DELETE","/eventos/"+e,a,null).statusCode());
        assertEquals(204,request("DELETE","/animais/"+ai,a,null).statusCode());
        assertTrue(request("GET","/lotes/"+l,a,null).body().matches("(?s).*\"quantidadeAnimais\"\\s*:\\s*0.*"));
        assertEquals(204,request("DELETE","/lotes/"+l,a,null).statusCode());
        assertEquals(404,request("GET","/lotes/"+l,a,null).statusCode());
    }

}
