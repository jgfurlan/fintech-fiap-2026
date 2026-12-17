package br.com.fiap.fintech.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardSummaryDTO {
    private BigDecimal saldoAtual;
    private BigDecimal totalReceitas;
    private BigDecimal totalDespesas;
    private long quantidadeTransacoes;
    private List<TransacaoDTO> ultimasTransacoes;
    private Map<String, BigDecimal> despesasPorCategoria;
}
