package com.project.nexus.repository;

import com.project.nexus.entity.ClienteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;


public interface ClienteRepository extends JpaRepository <ClienteEntity, Long> {
    boolean existsByCpfCnpj(String cpfCnpj);

    boolean existsByEmailIgnoreCase(String email);

    Optional<ClienteEntity> findByCpfCnpj(String cpfCnpj);

    Optional<ClienteEntity> findFirstByEmailIgnoreCase(String email);

    Optional<ClienteEntity> findFirstByTelefone(String telefone);

    @Query(value = "SELECT name FROM cliente",nativeQuery = true)
    List<String> getAllName();
}
