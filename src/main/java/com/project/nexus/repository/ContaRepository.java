package com.project.nexus.repository;

import com.project.nexus.entity.ContaEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ContaRepository extends JpaRepository<ContaEntity, Long> {

    List<ContaEntity> findByCliente_IdOrderByIdAsc(Long clienteId);

    Optional<ContaEntity> findByNumero(String numero);

    boolean existsByNumero(String numero);

    // Trava a linha da conta durante a transação para evitar saldo inconsistente em operações simultâneas
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from ContaEntity c where c.id = :id")
    Optional<ContaEntity> findByIdParaAtualizar(@Param("id") Long id);

    @Query("select coalesce(sum(c.saldo), 0) from ContaEntity c")
    BigDecimal somaSaldos();
}
