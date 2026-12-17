package com.project.nexus.dto;

import com.project.nexus.util.TipoConta;

// Abertura de conta pelo próprio cliente (cria cliente + usuário + conta)
public record RegistroRequestDTO(String nome, String email, String cpfCnpj, String telefone,
                                 String endereco, String senha, TipoConta tipoConta) {}
