package br.com.fiap.fintech.dto;

import java.math.BigDecimal;
import java.util.Map;

/** Recebimentos, gastos e saldo são do mês corrente; o último gasto e o total investido, de sempre. */
public record PainelDTO(
        String nome,

        BigDecimal recebimentosDoMes,

        BigDecimal gastosDoMes,

        BigDecimal saldoDoMes,

        GastoDTO ultimoGasto,

        BigDecimal totalInvestido,

        Map<String, BigDecimal> gastosPorCategoria) {
}
