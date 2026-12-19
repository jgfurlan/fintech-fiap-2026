package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Investimento;
import br.com.fiap.fintech.domain.model.TipoInvestimento;

import java.math.BigDecimal;
import java.time.LocalDate;

public record InvestimentoDTO(Long id, TipoInvestimento tipo, String nome, String instituicao, BigDecimal valor,
        LocalDate data, LocalDate vencimento) {

    public static InvestimentoDTO fromEntity(Investimento i) {
        return new InvestimentoDTO(i.getId(), i.getTipo(), i.getNome(), i.getInstituicao(), i.getValor(),
                i.getData(), i.getVencimento());
    }
}
