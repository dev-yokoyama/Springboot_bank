package com.project.nexus.model;

import com.project.nexus.util.TipoCliente;

public class Cliente extends Pessoa{
    private TipoCliente tipoCliente;

    public TipoCliente getTipoCliente() {
        return tipoCliente;
    }

    public Cliente(String cpfcnpj, String email, String nome) {
        super(cpfcnpj, email, nome);
    }

    public void setTipoCliente(TipoCliente tipoCliente) {
        this.tipoCliente = tipoCliente;
    }


    public Cliente() {
        super();
    }
}
