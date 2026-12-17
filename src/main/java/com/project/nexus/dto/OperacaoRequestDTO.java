package com.project.nexus.dto;

import java.math.BigDecimal;

public record OperacaoRequestDTO(BigDecimal valor, String descricao) {}
