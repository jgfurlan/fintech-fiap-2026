package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Transacao;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record GastoDTO(Long id, String descricao, BigDecimal valor, LocalDateTime dataHora, Long categoriaId,
        String categoriaNome) {

    public static GastoDTO fromEntity(Transacao t) {
        return new GastoDTO(t.getId(), t.getDescricao(), t.getValor(), t.getData(), t.getCategoria().getId(),
                t.getCategoria().getNome());
    }
}
