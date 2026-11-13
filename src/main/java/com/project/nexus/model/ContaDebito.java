package com.project.nexus.model;

import com.project.nexus.util.TipoConta;

public class ContaDebito extends Conta {

    @Override
    public TipoConta getTipoConta() {
        return TipoConta.DEBITO;
    }

    public ContaDebito(int id, double saldo, String cpfcnpj, String numero) {
        super(id, saldo, cpfcnpj, numero);
    }

    public ContaDebito() {
        super();
    }
}
