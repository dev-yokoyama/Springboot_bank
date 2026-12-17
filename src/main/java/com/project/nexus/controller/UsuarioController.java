package com.project.nexus.controller;

import com.project.nexus.entity.UsuarioEntity;
import com.project.nexus.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/usuario")
public class UsuarioController {

    //cadastrp de novo usuario
    private final UsuarioService usuarioService;
    @PostMapping("/cadastro")
    public UsuarioEntity cadastrar(@RequestBody UsuarioEntity usuario) {
        return usuarioService.cadastrarUsuario(usuario);
    }

}