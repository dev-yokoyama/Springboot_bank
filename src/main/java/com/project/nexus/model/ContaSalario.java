package com.project.nexus.model;

import com.project.nexus.util.TipoConta;

public class ContaSalario extends Conta {

    @Override
    public TipoConta getTipoConta() {
        return TipoConta.SALARIO;
    }

    public ContaSalario(int id, double saldo, String cpfcnpj, String numero) {
        super(id, saldo, cpfcnpj, numero);
    }

    public ContaSalario() {
        super();
    }
}
