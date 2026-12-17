package com.project.nexus.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "cliente")
public class ClienteEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private  String name;
    @Column(nullable = false)
    private String email;
    @Column(nullable = false)
    private String cpfCnpj;
    @Column(nullable = false)
    private String telefone;
    @Column(name = "endereco", nullable = false)
    private String endereco;
}
