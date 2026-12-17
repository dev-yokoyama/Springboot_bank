package com.project.nexus.controller;

import com.project.nexus.dto.*;
import com.project.nexus.entity.ContaEntity;
import com.project.nexus.entity.TransacaoEntity;
import com.project.nexus.service.BancoService;
import com.project.nexus.util.Status;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Endpoints usados pelo app do cliente (precisam do token JWT, exceto /registro)
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/banco")
public class BancoController {

    private final BancoService bancoService;

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public LoginRespondeDTO registrar(@RequestBody RegistroRequestDTO req) {
        return bancoService.registrar(req);
    }

    @GetMapping("/me")
    public PerfilResponseDTO me(Authentication auth) {
        return bancoService.perfil(auth.getName());
    }

    @PostMapping("/contas")
    @ResponseStatus(HttpStatus.CREATED)
    public ContaEntity abrirConta(Authentication auth, @RequestBody(required = false) AbrirContaRequestDTO req) {
        return bancoService.abrirConta(auth.getName(), req);
    }

    @PostMapping("/contas/{id}/bloquear")
    public ContaEntity bloquear(Authentication auth, @PathVariable Long id) {
        return bancoService.alterarStatus(auth.getName(), id, Status.BLOQUEADA);
    }

    @PostMapping("/contas/{id}/desbloquear")
    public ContaEntity desbloquear(Authentication auth, @PathVariable Long id) {
        return bancoService.alterarStatus(auth.getName(), id, Status.ATIVA);
    }

    @GetMapping("/contas/{id}/extrato")
    public List<TransacaoEntity> extrato(Authentication auth, @PathVariable Long id, @RequestParam(required = false) Integer dias) {
        return bancoService.extrato(auth.getName(), id, dias);
    }

    @PostMapping("/contas/{id}/deposito")
    public ComprovanteDTO deposito(Authentication auth, @PathVariable Long id, @RequestBody OperacaoRequestDTO req) {
        return bancoService.depositar(auth.getName(), id, req);
    }

    @PostMapping("/contas/{id}/saque")
    public ComprovanteDTO saque(Authentication auth, @PathVariable Long id, @RequestBody OperacaoRequestDTO req) {
        return bancoService.sacar(auth.getName(), id, req);
    }

    @PostMapping("/contas/{id}/transferencia")
    public ComprovanteDTO transferencia(Authentication auth, @PathVariable Long id, @RequestBody TransferenciaRequestDTO req) {
        return bancoService.transferir(auth.getName(), id, req);
    }

    @PostMapping("/contas/{id}/pagamento")
    public ComprovanteDTO pagamento(Authentication auth, @PathVariable Long id, @RequestBody PagamentoRequestDTO req) {
        return bancoService.pagar(auth.getName(), id, req);
    }

    @GetMapping("/destinatario")
    public DestinatarioDTO destinatario(@RequestParam String chave) {
        return bancoService.consultarDestinatario(chave);
    }
}
