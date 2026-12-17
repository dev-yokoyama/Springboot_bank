package com.project.nexus.util;

import com.project.nexus.entity.UsuarioEntity;

public enum User {
    ADMIN("admin"), FUNCIONARIO("funcionario"), CLIENTE("cliente");

    private String role;
    User(String role){
        this.role = role;
    }

    public String getRole(){
        return role;
    }
}
