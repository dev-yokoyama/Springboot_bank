package com.project.nexus.model;

public abstract class Pessoa{
    protected String cpfcnpj;
    protected String email;
    protected String nome;

    public String getCpfcnpj() {
        return cpfcnpj;
    }

    public void setCpfcnpj(String cpfcnpj) {
        this.cpfcnpj = cpfcnpj;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public Pessoa(String cpfcnpj, String email, String nome) {
        this.cpfcnpj = cpfcnpj;
        this.email = email;
        this.nome = nome;
    }

    public Pessoa() {
    }

    @Override
    public String toString() {
        return "Pessoa{" +
                "cpfcnpj=" + cpfcnpj +
                ", email='" + email + '\'' +
                ", nome='" + nome + '\'' +
                '}';
    }
}
