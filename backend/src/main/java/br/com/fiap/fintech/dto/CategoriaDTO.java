package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;

import java.math.BigDecimal;

public record CategoriaDTO(
        Long id,

        String nome,

        String descricao,

        String icone,

        BigDecimal limiteMensal,

        TipoCategoria tipo) {

    public static CategoriaDTO fromEntity(Categoria c) {
        return new CategoriaDTO(c.getId(), c.getNome(), c.getDescricao(), c.getIcone(),
                c.getLimiteMensal(), c.getTipo());
    }
}
