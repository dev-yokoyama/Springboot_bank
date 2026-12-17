package com.project.nexus.service;

import com.project.nexus.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// Bloqueia temporariamente um login após várias senhas erradas (proteção contra força bruta)
@Component
public class LoginRateLimiter {
    private static final int MAX_TENTATIVAS = 5;
    private static final Duration JANELA = Duration.ofMinutes(15);

    private record Registro(int falhas, Instant inicio) {}
    private final Map<String, Registro> tentativas = new ConcurrentHashMap<>();

    public void verificar(String chave) {
        Registro r = tentativas.get(chave);
        if (r == null) return;
        if (Instant.now().isAfter(r.inicio().plus(JANELA))) { tentativas.remove(chave); return; }
        if (r.falhas() >= MAX_TENTATIVAS)
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas. Tente novamente em alguns minutos.");
    }

    public void falhou(String chave) {
        tentativas.compute(chave, (k, r) -> r == null || Instant.now().isAfter(r.inicio().plus(JANELA))
                ? new Registro(1, Instant.now()) : new Registro(r.falhas() + 1, r.inicio()));
        if (tentativas.size() > 100_000) tentativas.clear(); // evita crescer sem limite
    }

    public void sucesso(String chave) { tentativas.remove(chave); }
}
