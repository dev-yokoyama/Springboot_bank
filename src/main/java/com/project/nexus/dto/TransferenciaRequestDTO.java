package com.project.nexus.dto;

import java.math.BigDecimal;

// destino: chave Pix (CPF/CNPJ, e-mail, telefone) ou número da conta (12345-6)
// modalidade: PIX ou TED
public record TransferenciaRequestDTO(String destino, BigDecimal valor, String descricao, String modalidade) {}
