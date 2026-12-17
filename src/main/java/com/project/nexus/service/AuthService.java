package com.project.nexus.service;


import com.project.nexus.dto.LoginRequestDTO;
import com.project.nexus.dto.LoginRespondeDTO;
import com.project.nexus.entity.UsuarioEntity;
import com.project.nexus.exception.ApiException;
import com.project.nexus.repository.UsuarioRepository;
import com.project.nexus.util.Documentos;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final JwtService jwtService;
    private final UsuarioService usuarioService;
    private final UsuarioRepository usuarioRepository;
    private final LoginRateLimiter rateLimiter;

    // Verifica login (usuário, CPF/CNPJ com ou sem pontuação, ou e-mail) e senha, e devolve o token JWT
    public LoginRespondeDTO authenticar(LoginRequestDTO request){
        String login = request.getLogin() == null ? "" : request.getLogin().trim();
        String chave = login.toLowerCase();
        rateLimiter.verificar(chave);
        Optional<UsuarioEntity> encontrado = usuarioRepository.findByLogin(login);
        if (encontrado.isEmpty() && !Documentos.somenteDigitos(login).isEmpty())
            encontrado = usuarioRepository.findByLogin(Documentos.somenteDigitos(login));
        if (encontrado.isEmpty() && login.contains("@"))
            encontrado = usuarioRepository.findByCliente_EmailIgnoreCase(login);

        // Mesma mensagem para usuário inexistente e senha errada, para não revelar quem tem conta
        UsuarioEntity usuario = encontrado.orElse(null);
        if (usuario == null || request.getSenha() == null || !usuarioService.validarSenha(request.getSenha(), usuario.getSenha())) {
            rateLimiter.falhou(chave);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Usuário ou senha inválidos.");
        }
        rateLimiter.sucesso(chave);
        return new LoginRespondeDTO(jwtService.getToken(usuario.getLogin()), usuario.getRole().name());
    }
}
