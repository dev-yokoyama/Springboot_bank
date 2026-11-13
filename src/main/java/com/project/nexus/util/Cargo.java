package com.project.nexus.util;

public enum Cargo {

    DIRETOR("D", 3000.00, 7000.00),
    GERENTE("G", 2300.00, 5500.00),
    CAIXA("C", 1800.00, 3500.00);

    private String abreviacao;
    private double salarioMin;
    private double salarioMax;

    Cargo(String abreviacao, double salarioMin, double salarioMax) {
        this.abreviacao = abreviacao;
        this.salarioMin = salarioMin;
        this.salarioMax = salarioMax;
    }

    public String getAbreviacao() {
        return abreviacao;
    }

    public double getSalario() {
        return salarioMin;
    }

    public double getSalarioMax() {
        return salarioMax;
    }

}