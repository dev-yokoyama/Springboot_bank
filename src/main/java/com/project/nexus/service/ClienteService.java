package com.project.nexus.service;

import com.project.nexus.entity.ClienteEntity;
import com.project.nexus.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;

    // Criar conta para o cliente
    public ClienteEntity criandoConta(ClienteEntity criandoConta) {
        if (criandoConta == null) {
            throw new IllegalArgumentException("Os dados do cliente não podem ser nulos.");
        }

        if (clienteRepository.existsByCpfCnpj(criandoConta.getCpfCnpj())) {
            throw new RuntimeException("Já existe uma conta cadastrada com este CPF ou CNPJ.");
        }

        return clienteRepository.save(criandoConta);
    }

    public List<String> getAllName(){
        return clienteRepository.getAllName();
    }
    
    // Buscar cliente pelo id
    public ClienteEntity buscandoPorId(Long id) {
        if (id == null) {
            throw new IllegalArgumentException("O ID fornecido não pode ser nulo.");
        }
        return clienteRepository.findById(id).orElseThrow(() -> new RuntimeException("cliente nao encontrado"));
    }

    // Listar todos os clientes
    public List<ClienteEntity> lista() {
        return clienteRepository.findAll();
    }

    // Update do cliente
    public ClienteEntity updateCliente(Long id, ClienteEntity dadosNovo) {
        if (id == null || dadosNovo == null) {
            throw new IllegalArgumentException("ID ou novos dados não podem ser nulos.");
        }

        return clienteRepository.findById(id)
                .map(clienteExistente -> {
                    clienteExistente.setName(dadosNovo.getName());
                    clienteExistente.setEmail(dadosNovo.getEmail());
                    clienteExistente.setEndereco(dadosNovo.getEndereco());
                    clienteExistente.setTelefone(dadosNovo.getTelefone());
                    return clienteRepository.save(clienteExistente);
                })
                .orElseThrow(() -> new RuntimeException("Cliente com o ID " + id + " não encontrado."));
    }

    // Delete cliente
    public void deleteDeCliente(Long id) {
        if (!clienteRepository.existsById(id)) {
            throw new RuntimeException("Cliente não encontrado com o ID: " + id);
        }
        clienteRepository.deleteById(id);
    }
}