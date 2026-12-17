package com.project.nexus.repository;

import com.project.nexus.entity.UsuarioEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<UsuarioEntity, Long> {
    Optional<UsuarioEntity> findByLogin(String login);

    Optional<UsuarioEntity> findByCliente_EmailIgnoreCase(String email);
}
