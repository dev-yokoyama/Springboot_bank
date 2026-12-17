package com.project.nexus.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.project.nexus.util.TipoTransacao;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Cada linha do extrato de uma conta
@Entity
@Getter
@Setter
@Table(name = "transacao")
public class TransacaoEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(optional = false)
    @JoinColumn(name = "conta_id")
    private ContaEntity conta;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoTransacao tipo;

    // true = dinheiro entrando na conta, false = saindo
    @Column(nullable = false)
    private boolean entrada;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal valor;

    @Column(precision = 15, scale = 2)
    private BigDecimal saldoApos;

    @Column
    private String descricao;

    // Nome de quem enviou/recebeu
    @Column
    private String contraparte;

    // Código de autenticação do comprovante (igual nas duas pontas de uma transferência)
    @Column(nullable = false, length = 40)
    private String autenticacao;

    @Column(nullable = false)
    private LocalDateTime dataHora;
}
