package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.TipoCategoria;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoriaCreateDTO {

    @NotBlank(message = "O nome da categoria é obrigatório")
    @Size(min = 2, max = 60, message = "O nome da categoria deve ter entre 2 e 60 caracteres")
    private String nome;

    private String descricao;

    private String icone;

    private BigDecimal limiteMensal;

    @NotNull(message = "O tipo da categoria é obrigatório (RECEITA, DESPESA, AMBOS)")
    private TipoCategoria tipo;
}
