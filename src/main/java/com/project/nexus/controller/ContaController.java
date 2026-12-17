package com.project.nexus.controller;

import com.project.nexus.dto.ContaResquestDTO;
import com.project.nexus.entity.ContaEntity;
import com.project.nexus.service.ContaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

// Gestão de contas (área administrativa)
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/conta")
public class ContaController {

    private final ContaService contaService;

    @PostMapping("/contas")
    @ResponseStatus(HttpStatus.CREATED)
    public ContaEntity cadastrarConta(@RequestBody ContaResquestDTO conta) {
        return contaService.contaSendoCriada(conta);
    }

    @GetMapping("/{id}")
    public ContaEntity procurandoConta(@PathVariable Long id) {
        return contaService.procurandoConta(id);
    }

    @GetMapping("/all")
    public List<ContaEntity> listaToda() {
        return contaService.lista();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletandoConta(@PathVariable Long id) {
        contaService.deleteConta(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/saldo/{id}")
    public BigDecimal verSaldo(@PathVariable Long id) {
        return contaService.consultarSaldo(id);
    }
}
