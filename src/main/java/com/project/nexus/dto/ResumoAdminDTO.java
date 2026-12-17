package com.project.nexus.dto;

import com.project.nexus.entity.TransacaoEntity;

import java.math.BigDecimal;
import java.util.List;

public record ResumoAdminDTO(long clientes, long contas, long agencias, long funcionarios,
                             BigDecimal totalEmCustodia, long transacoesHoje, List<TransacaoEntity> ultimas) {}
