package com.project.nexus.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.project.nexus.util.User;
import jakarta.persistence.*;
import lombok.*;

import java.util.HashMap;

@Table (name = "users")
@Entity (name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode (of = "id")
public class UsuarioEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String login;
    // Nunca devolve o hash da senha nas respostas JSON
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false)
    private String senha;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private User role;
    @OneToOne
    @JoinColumn(name = "cliente_id")
    private ClienteEntity cliente;
}
