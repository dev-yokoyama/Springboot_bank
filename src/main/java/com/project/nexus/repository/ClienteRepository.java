package com.project.nexus.repository;

import com.project.nexus.entity.ClienteEntity;
import org.springframework.data.jpa.repository.JpaRepository;



public interface ClienteRepository extends JpaRepository <ClienteEntity, Long> {
    boolean existsByCpfCnpj(String cpfCnpj);
}
