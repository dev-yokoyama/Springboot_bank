package com.project.nexus.controller;

import com.project.nexus.dto.ResumoAdminDTO;
import com.project.nexus.repository.FuncionarioRepository;
import com.project.nexus.service.BancoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin")
public class AdminController {
    private final BancoService bancoService;
    private final FuncionarioRepository funcionarioRepository;

    @GetMapping("/resumo")
    public ResumoAdminDTO resumo() {
        return bancoService.resumo(funcionarioRepository.count());
    }
}
