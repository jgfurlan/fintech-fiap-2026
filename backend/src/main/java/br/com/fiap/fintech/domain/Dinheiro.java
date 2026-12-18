package br.com.fiap.fintech.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Regra única para valores em reais: duas casas, arredondamento HALF_EVEN. */
public final class Dinheiro {

    public static final BigDecimal ZERO = normalizar(new BigDecimal("0"));

    private Dinheiro() {
    }

    public static BigDecimal normalizar(BigDecimal valor) {
        return valor == null ? null : valor.setScale(2, RoundingMode.HALF_EVEN);
    }
}
