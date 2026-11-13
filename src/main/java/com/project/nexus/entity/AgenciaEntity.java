package com.project.nexus.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class AgenciaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column
    private String name;
    @Column
    private String endereco;
    @Column
    private String telefone;
    @Column
    private String email;
    @Column
    private Boolean ativa;
}
