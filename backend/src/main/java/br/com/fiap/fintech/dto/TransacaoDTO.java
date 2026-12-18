package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.TipoTransacao;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransacaoDTO(
        Long id,

        String descricao,

        BigDecimal valor,

        LocalDate data,

        TipoTransacao tipo,

        Long usuarioId,

        String usuarioNome,

        Long categoriaId,

        String categoriaNome,

        String observacao) {

    public static TransacaoDTO fromEntity(Transacao t) {
        return new TransacaoDTO(t.getId(), t.getDescricao(), t.getValor(), t.getData(), t.getTipo(),
                t.getUsuario().getId(), t.getUsuario().getNome(),
                t.getCategoria().getId(), t.getCategoria().getNome(),
                t.getObservacao());
    }
}
