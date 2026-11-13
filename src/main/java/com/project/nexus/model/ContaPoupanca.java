package com.project.nexus.model;


import com.project.nexus.util.TipoConta;

public class ContaPoupanca extends Conta{

    public ContaPoupanca() {
        super();
    }

    @Override
    public TipoConta getTipoConta() {
        return TipoConta.POUPANCA;
    }

    public ContaPoupanca(int id, double saldo, String cpfcnpj, String numero) {
        super(id, saldo, cpfcnpj, numero);
    }
}
