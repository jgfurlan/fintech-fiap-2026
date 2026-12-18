package br.com.fiap.fintech.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardSummaryDTO(
        BigDecimal saldoAtual,

        BigDecimal totalReceitas,

        BigDecimal totalDespesas,

        long quantidadeTransacoes,

        List<TransacaoDTO> ultimasTransacoes,

        Map<String, BigDecimal> despesasPorCategoria) {
}
