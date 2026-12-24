package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Transacao;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ReceitaDTO(Long id, String descricao, BigDecimal valor, LocalDate data) {

    public static ReceitaDTO fromEntity(Transacao t) {
        return new ReceitaDTO(t.getId(), t.getDescricao(), t.getValor(), t.getData().toLocalDate());
    }
}
