package com.project.nexus.model;

import com.project.nexus.util.TipoConta;

public class Conta {
    protected TipoConta tipoConta;

    protected int id;
    protected double saldo;
    protected String cpfcnpj;
    protected String numero;
    protected Long idAgencia;
    public Long getIdAgencia() {
        return idAgencia;
    }
    public void setIdAgencia(Long idAgencia) {
        this.idAgencia = idAgencia;
    }
    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public double getSaldo() {
        return saldo;
    }

    public void setSaldo(double saldo) {
        this.saldo = saldo;
    }

    public String getCpfcnpj() {
        return cpfcnpj;
    }

    public void setCpfcnpj(String cpfcnpj) {
        this.cpfcnpj = cpfcnpj;
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public Conta(int id, double saldo, String cpfcnpj, String numero) {
        this.id = id;
        this.saldo = saldo;
        this.cpfcnpj = cpfcnpj;
        this.numero = numero;
    }

    public Conta() {
    }

    public TipoConta getTipoConta() {
        return tipoConta;
    }

    public void setTipoConta(TipoConta tipoConta) {
        this.tipoConta = tipoConta;
    }
}
