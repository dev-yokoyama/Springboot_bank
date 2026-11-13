package com.project.nexus.model;

import com.project.nexus.util.Cargo;
import com.project.nexus.util.Setor;

public class Funcionario extends Pessoa{

    private Cargo cargo;
    private double salario;
    private Setor setor;
    public Cargo getCargo() {
        return cargo;
    }
    public long id;
    public Funcionario(String cpfcnpj, String email, String nome, Cargo cargo, Setor setor, long id) {
        super(cpfcnpj, email, nome);
        this.cargo = cargo;
        this.setor = setor;
        this.id = id;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public Funcionario() {
        super();
    }
    public void setCargo(Cargo cargo) {
        this.cargo = cargo;
    }

    public Setor getSetor() {
        return setor;
    }

    public void setSetor(Setor setor) {
        this.setor = setor;
    }

    public double getSalario() {
        return salario;
    }

    public void setSalario(double salario) {
        if (salario >= cargo.getSalario () && salario <= cargo.getSalarioMax()) {
            this.salario = salario;
        }else{
            throw new RuntimeException("salario incopativel");
        }
    }




}