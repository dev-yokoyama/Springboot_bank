package com.project.nexus.util;

// Validação de CPF/CNPJ pelos dígitos verificadores e utilitários de formatação
public final class Documentos {
    private Documentos() {}

    public static String somenteDigitos(String valor) {
        return valor == null ? "" : valor.replaceAll("\\D", "");
    }

    public static boolean cpfValido(String cpf) {
        String d = somenteDigitos(cpf);
        if (d.length() != 11 || d.chars().distinct().count() == 1) return false;
        for (int j = 9; j <= 10; j++) {
            int soma = 0;
            for (int i = 0; i < j; i++) soma += (d.charAt(i) - '0') * (j + 1 - i);
            int dv = (soma * 10) % 11 % 10;
            if (dv != d.charAt(j) - '0') return false;
        }
        return true;
    }

    public static boolean cnpjValido(String cnpj) {
        String d = somenteDigitos(cnpj);
        if (d.length() != 14 || d.chars().distinct().count() == 1) return false;
        int[] p1 = {5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        int[] p2 = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        return digito(d, p1) == d.charAt(12) - '0' && digito(d, p2) == d.charAt(13) - '0';
    }

    private static int digito(String d, int[] pesos) {
        int soma = 0;
        for (int i = 0; i < pesos.length; i++) soma += (d.charAt(i) - '0') * pesos[i];
        int r = soma % 11;
        return r < 2 ? 0 : 11 - r;
    }

    public static boolean documentoValido(String doc) {
        String d = somenteDigitos(doc);
        return d.length() == 11 ? cpfValido(d) : cnpjValido(d);
    }

    // 529.982.247-25 -> ***.982.247-**
    public static String mascarar(String doc) {
        String d = somenteDigitos(doc);
        if (d.length() == 11) return "***." + d.substring(3, 6) + "." + d.substring(6, 9) + "-**";
        if (d.length() == 14) return "**." + d.substring(2, 5) + "." + d.substring(5, 8) + "/****-**";
        return "***";
    }
}
