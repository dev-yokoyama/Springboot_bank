package com.project.nexus.dto;

import com.project.nexus.entity.ClienteEntity;
import com.project.nexus.entity.ContaEntity;

import java.util.List;

public record PerfilResponseDTO(Long usuarioId, String login, String role, ClienteEntity cliente, List<ContaEntity> contas) {}
