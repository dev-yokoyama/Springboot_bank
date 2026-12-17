package com.project.nexus.service;

import com.project.nexus.entity.ClienteEntity;
import com.project.nexus.entity.UsuarioEntity;
import com.project.nexus.repository.ClienteRepository;
import com.project.nexus.repository.UsuarioRepository;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Getter
@Setter
public class UsuarioService {
    private final PasswordEncoder passwordEncoder;
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;

    public UsuarioEntity getLogin(String login) {
        return usuarioRepository.findByLogin(login)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }
    public UsuarioEntity usuarioExiste(Long id){
        return usuarioRepository.findById(id).orElseThrow(() -> new RuntimeException("id do usuario nao encontrado"));
    }
    public UsuarioEntity cadastrarUsuario(UsuarioEntity usuario) {
        String senhaCriptografada = criptografarSenha(usuario.getSenha());
        usuario.setSenha(senhaCriptografada);
        if (usuario.getCliente() != null) {
            Long clienteId = usuario.getCliente().getId();
            ClienteEntity cliente = clienteRepository.findById(clienteId)
                    .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
            usuario.setCliente(cliente);
        }
        return usuarioRepository.save(usuario);
    }
    public String criptografarSenha(String senha) {
        return passwordEncoder.encode(senha);
    }

    public boolean validarSenha(String senhaDigitada, String senhaCriptografada) {
        return passwordEncoder.matches(senhaDigitada, senhaCriptografada);
    }
    public boolean autenticarUsuario(String login, String senha) {
        UsuarioEntity usuario = getLogin(login);
        return validarSenha(senha, usuario.getSenha());
    }
    }

