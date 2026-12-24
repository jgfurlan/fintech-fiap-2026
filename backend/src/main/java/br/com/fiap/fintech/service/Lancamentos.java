package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.Dinheiro;
import br.com.fiap.fintech.exception.BusinessException;

import java.math.BigDecimal;

/** Regras comuns às entradas de dinheiro. */
final class Lancamentos {

    private Lancamentos() {
    }

    static void exigirValorPositivo(BigDecimal valor) {
        if (Dinheiro.normalizar(valor).compareTo(Dinheiro.ZERO) <= 0) {
            throw new BusinessException("O valor deve ser positivo e maior que zero");
        }
    }

    /** Campo opcional em branco é o mesmo que ausente. */
    static String opcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.strip();
    }
}
