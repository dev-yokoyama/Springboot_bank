package com.project.nexus.entity;

import com.project.nexus.util.Status;
import com.project.nexus.util.TipoConta;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter
@Setter
public class ContaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Número da conta no formato 12345-6
    @Column(unique = true, length = 10)
    private String numero;

    @Column(precision = 15, scale = 2)
    private BigDecimal saldo = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_conta", nullable = false)
    private TipoConta tipoConta;

    @ManyToOne
    @JoinColumn(name = "cliente_id")
    private ClienteEntity cliente;

    @ManyToOne
    @JoinColumn(name = "agencia_id")
    private AgenciaEntity agencia;

    @Enumerated(EnumType.STRING)
    @Column
    private Status statusConta;

    @Column
    private LocalDate dataAbertura;
}
