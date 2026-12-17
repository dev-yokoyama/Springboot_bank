package com.project.nexus.dto;

import java.math.BigDecimal;

public record PagamentoRequestDTO(String codigoBarras, BigDecimal valor, String descricao) {}
