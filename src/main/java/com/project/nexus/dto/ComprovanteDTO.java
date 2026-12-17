package com.project.nexus.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ComprovanteDTO(String autenticacao, String tipo, BigDecimal valor, LocalDateTime dataHora,
                             String descricao, String origem, String destino, BigDecimal saldoAtual) {}
