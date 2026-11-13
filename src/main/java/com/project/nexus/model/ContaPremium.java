package com.project.nexus.model;

import com.project.nexus.util.TipoConta;

import java.util.Date;

public class ContaPremium extends Conta{
    private double limite;
    private Date validade;

    public double getLimite() {
        return limite;
    }


    @Override
    public TipoConta getTipoConta() {
        return TipoConta.CREDITO;
    }

    public void setLimite(double limite) {
        this.limite = limite;
    }

    public Date getValidade() {
        return validade;
    }

    public void setValidade(Date validade) {
        this.validade = validade;
    }

    public ContaPremium(int id, double saldo, String cpfcnpj, String numero, double limite, Date validade) {
        super(id, saldo, cpfcnpj, numero);
        this.limite = limite;
        this.validade = validade;
    }

    public ContaPremium() {
        super();
    }
}
