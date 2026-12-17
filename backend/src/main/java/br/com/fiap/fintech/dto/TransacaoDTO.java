package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransacaoDTO {
    private Long id;
    private String descricao;
    private BigDecimal valor;
    private LocalDate data;
    private TipoTransacao tipo;
    private Long usuarioId;
    private String usuarioNome;
    private Long categoriaId;
    private String categoriaNome;
    private String observacao;

    public static TransacaoDTO fromEntity(Transacao t) {
        if (t == null) return null;
        return TransacaoDTO.builder()
                .id(t.getId())
                .descricao(t.getDescricao())
                .valor(t.getValor())
                .data(t.getData())
                .tipo(t.getTipo())
                .usuarioId(t.getUsuario() != null ? t.getUsuario().getId() : null)
                .usuarioNome(t.getUsuario() != null ? t.getUsuario().getNome() : null)
                .categoriaId(t.getCategoria() != null ? t.getCategoria().getId() : null)
                .categoriaNome(t.getCategoria() != null ? t.getCategoria().getNome() : null)
                .observacao(t.getObservacao())
                .build();
    }
}
