package com.project.nexus.controller;

import com.project.nexus.dto.LoginRequestDTO;
import com.project.nexus.dto.LoginRespondeDTO;
import com.project.nexus.service.AuthService;
import com.sun.net.httpserver.HttpServer;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class AuthController {
    private  final AuthService authService;


    // Fazendo o login do usuario
    @PostMapping("/login")
    public ResponseEntity<LoginRespondeDTO> login(@RequestBody LoginRequestDTO request){
        LoginRespondeDTO response = authService.authenticar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
