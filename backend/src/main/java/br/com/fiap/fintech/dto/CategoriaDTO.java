package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoriaDTO {
    private Long id;
    private String nome;
    private String descricao;
    private String icone;
    private BigDecimal limiteMensal;
    private TipoCategoria tipo;

    public static CategoriaDTO fromEntity(Categoria c) {
        if (c == null) return null;
        return CategoriaDTO.builder()
                .id(c.getId())
                .nome(c.getNome())
                .descricao(c.getDescricao())
                .icone(c.getIcone())
                .limiteMensal(c.getLimiteMensal())
                .tipo(c.getTipo())
                .build();
    }
}
