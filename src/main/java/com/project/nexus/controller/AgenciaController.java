package com.project.nexus.controller;

import com.project.nexus.entity.AgenciaEntity;
import com.project.nexus.service.AgenciaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/agencia")
public class AgenciaController {
    private final AgenciaService agenciaService;
    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public AgenciaEntity agenciaCriada(@RequestBody AgenciaEntity agencia){
        return agenciaService.agenciaSendoCriada(agencia);
    }
    @GetMapping("/{id}")
    public AgenciaEntity buscandoAgencia(@PathVariable  Long id){
        return agenciaService.buscandoAgencia(id);
    }
    @GetMapping("/all")
    public List<AgenciaEntity> lista(){
        return agenciaService.listaDeAgencia();
    }
    @PostMapping("/{id}")
    public AgenciaEntity updateDeAgencia(@PathVariable AgenciaEntity agencia, Long id){
        return agenciaService.updateDeAgencia(agencia,id);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDeAgencia(@PathVariable AgenciaEntity agencia){
        agenciaService.deletarAgencia(agencia);
        return ResponseEntity.noContent().build();
    }
}
