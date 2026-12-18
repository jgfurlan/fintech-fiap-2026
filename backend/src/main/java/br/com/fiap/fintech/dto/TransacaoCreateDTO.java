package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.TipoTransacao;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransacaoCreateDTO(
        @NotBlank(message = "A descrição da transação é obrigatória")
        @Size(min = 2, max = 150, message = "A descrição deve ter entre 2 e 150 caracteres")
        String descricao,

        @NotNull(message = "O valor da transação é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
        @DecimalMax(value = "9999999999999.99", message = "O valor é grande demais")
        BigDecimal valor,

        LocalDate data,

        @NotNull(message = "O tipo da transação é obrigatório (RECEITA, DESPESA)")
        TipoTransacao tipo,

        @NotNull(message = "O ID do usuário é obrigatório")
        Long usuarioId,

        @NotNull(message = "O ID da categoria é obrigatório")
        Long categoriaId,

        @Size(max = 255, message = "A observação deve ter no máximo 255 caracteres")
        String observacao) {
}
