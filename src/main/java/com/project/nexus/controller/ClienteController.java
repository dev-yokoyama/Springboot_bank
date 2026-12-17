package com.project.nexus.controller;

import com.project.nexus.entity.ClienteEntity;
import com.project.nexus.service.ClienteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cliente")
public class ClienteController {
    private final ClienteService clienteService;
    @PostMapping("/cadastro")
    public ClienteEntity cadastrarCliente(@RequestBody ClienteEntity criandoConta){
        return clienteService.criandoConta(criandoConta);
    }
    @GetMapping("/{id}")
    public ClienteEntity buscarCliente(@PathVariable Long id) {
        return clienteService.buscandoPorId(id);
    }
    @GetMapping("/all")
    public List<ClienteEntity> listamento(){
        return clienteService.lista();
    }
    @PostMapping("/{id}")
    public ClienteEntity atualizacaoCliente(@PathVariable Long id, @RequestBody ClienteEntity clienteDadosAtt ){
        return clienteService.updateCliente(id, clienteDadosAtt);
    }
    @DeleteMapping("{id}")
    public ResponseEntity<Void> deleteDoCliente(@PathVariable Long id) {
        clienteService.deleteDeCliente(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/names")
    public List<String> getAllName(){return clienteService.getAllName();}
}
