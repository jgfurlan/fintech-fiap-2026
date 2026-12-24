package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.TipoInvestimento;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record InvestimentoEntradaDTO(
        @NotNull(message = "O tipo é obrigatório")
        TipoInvestimento tipo,

        @NotBlank(message = "O nome é obrigatório")
        @Size(min = 2, max = 100, message = "O nome deve ter entre 2 e 100 caracteres")
        String nome,

        @NotBlank(message = "O banco ou corretora é obrigatório")
        @Size(min = 2, max = 100, message = "O banco ou corretora deve ter entre 2 e 100 caracteres")
        String instituicao,

        @NotNull(message = "O valor é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
        @DecimalMax(value = "9999999999999.99", message = "O valor é grande demais")
        BigDecimal valor,

        @NotNull(message = "A data é obrigatória")
        LocalDate data,

        LocalDate vencimento) {

    @JsonIgnore
    @AssertTrue(message = "O vencimento não pode ser antes da data do investimento")
    public boolean isVencimentoValido() {
        return data == null || vencimento == null || !vencimento.isBefore(data);
    }
}
