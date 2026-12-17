package com.project.nexus.controller;

import com.project.nexus.entity.FuncionarioEntity;
import com.project.nexus.service.FuncionarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/funcionario")
public class FuncionarioController {

    private final FuncionarioService funcionarioService;

    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public FuncionarioEntity criacao(@RequestBody FuncionarioEntity funcionario){
        return funcionarioService.cadastroDeFuncionario(funcionario);
    }
    @GetMapping("/{id}")
    public FuncionarioEntity busca(@PathVariable  Long id){
        return funcionarioService.busca(id);
    }
    @GetMapping("/all")
    public List<FuncionarioEntity> lista(){
        return funcionarioService.lista();
    }
    @PostMapping("/{id}")
    public FuncionarioEntity update(@PathVariable Long id, @RequestBody FuncionarioEntity funcionario){
        return funcionarioService.updateDeFuncionario(id, funcionario);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        funcionarioService.deletando(id);
        return ResponseEntity.noContent().build();
    }
}
