package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.TipoCategoria;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CategoriaCreateDTO(
        @NotBlank(message = "O nome da categoria é obrigatório")
        @Size(min = 2, max = 60, message = "O nome da categoria deve ter entre 2 e 60 caracteres")
        String nome,

        @Size(max = 255, message = "A descrição deve ter no máximo 255 caracteres")
        String descricao,

        @Size(max = 50, message = "O ícone deve ter no máximo 50 caracteres")
        String icone,

        @DecimalMin(value = "-9999999999999.99", message = "O limite mensal é pequeno demais")
        @DecimalMax(value = "9999999999999.99", message = "O limite mensal é grande demais")
        BigDecimal limiteMensal,

        @NotNull(message = "O tipo da categoria é obrigatório (RECEITA, DESPESA, AMBOS)")
        TipoCategoria tipo) {
}
