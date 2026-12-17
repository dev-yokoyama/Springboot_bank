package com.project.nexus.repository;

import com.project.nexus.entity.TransacaoEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface TransacaoRepository extends JpaRepository<TransacaoEntity, Long> {
    List<TransacaoEntity> findByConta_IdOrderByDataHoraDescIdDesc(Long contaId);

    List<TransacaoEntity> findByConta_IdAndDataHoraAfterOrderByDataHoraDescIdDesc(Long contaId, LocalDateTime desde);

    long countByDataHoraAfter(LocalDateTime desde);

    List<TransacaoEntity> findTop8ByOrderByDataHoraDescIdDesc();
}
