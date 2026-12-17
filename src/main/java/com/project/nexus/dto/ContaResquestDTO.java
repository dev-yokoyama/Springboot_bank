package com.project.nexus.dto;

import com.project.nexus.util.TipoConta;

import java.math.BigDecimal;

public record ContaResquestDTO(TipoConta tipo_conta,BigDecimal saldo, String cliente_cpfCnpj, Long agencia_id) {
}
