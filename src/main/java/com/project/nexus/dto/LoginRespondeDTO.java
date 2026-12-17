package com.project.nexus.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoginRespondeDTO {
    // contém o token JWT (mantido com esse nome por compatibilidade)
    private String mensagem;
    private String role;
}
