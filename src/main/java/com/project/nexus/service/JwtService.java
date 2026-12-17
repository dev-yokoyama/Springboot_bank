package com.project.nexus.service;
import io.jsonwebtoken.Jwts;
import org.springframework.stereotype.Service;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;

import java.util.Date;

@Service
public class JwtService {
    // representa a chave criptografada
    private SecretKey secretKey;
    // define o quanto o token vai durar, 86400000 = 24 horas
    private long expiration = 86400000;

    public JwtService(
            //@value procura algum valor no aplication properties
            //${api.security.token.secret} nome da propriedade que conte a chave secreta, que esta no aplication.properties
            // Decoders.BASE64.decode(secret) ele decodifica a chave que esta em base64, que base64 é um dado binario que converte em uma sequencia de 64 caracteres e permite transportar dados por canais e formatos que aceitam apenas texto
            //Keys.hmacShaKeyFor(...) ele cria uma chave adequada para assinatura hmac
            @Value("${api.security.token.secret}") String secret){
        // Sem chave configurada (so em desenvolvimento): gera uma aleatoria a cada inicio.
        // Em producao o perfil prod exige JWT_SECRET e nao chega aqui vazio.
        this.secretKey = (secret == null || secret.isBlank())
                ? Jwts.SIG.HS384.key().build()
                : Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    public String getToken(String login) {
        // ele calcula a data atual com expiração de token
        Date dataAtual = new Date();
        Date dataExpiracao = new Date(dataAtual
                .getTime() + expiration);

        return Jwts.builder().subject(login).issuedAt(dataAtual).expiration(dataExpiracao).signWith(secretKey).compact();
    }
    public String extrairLogin(String token){
        return Jwts.parser().verifyWith(secretKey).build().parseSignedClaims(token).getPayload().getSubject();
    }
}
