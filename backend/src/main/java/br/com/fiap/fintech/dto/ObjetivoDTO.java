package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Objetivo;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ObjetivoDTO(Long id, String nome, String descricao, BigDecimal valorNecessario, LocalDate dataAlvo) {

    public static ObjetivoDTO fromEntity(Objetivo o) {
        return new ObjetivoDTO(o.getId(), o.getNome(), o.getDescricao(), o.getValorNecessario(), o.getDataAlvo());
    }
}
