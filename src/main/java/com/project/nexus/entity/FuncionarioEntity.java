package com.project.nexus.entity;

import com.project.nexus.util.Cargo;
import com.project.nexus.util.Setor;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter
@Setter
public class FuncionarioEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column
    private String name;
    @Column
    private String cpf;
    @Column
    private String email;
    @Column
    private String telefone;
    @Enumerated(EnumType.STRING)
    @Column
    private Cargo cargo;
    @Enumerated(EnumType.STRING)
    @Column
    private Setor setor;
    @Column
    private BigDecimal salario = BigDecimal.valueOf(1.621);
    @Column
    private LocalDate dataDeContratacao;
    @Column
    private Boolean status;
    @ManyToOne
    @JoinColumn(name = "agencia_id")
    private AgenciaEntity agencia;
}
