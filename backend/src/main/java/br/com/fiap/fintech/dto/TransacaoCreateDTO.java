package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.TipoTransacao;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransacaoCreateDTO {

    @NotBlank(message = "A descrição da transação é obrigatória")
    @Size(min = 2, max = 150, message = "A descrição deve ter entre 2 e 150 caracteres")
    private String descricao;

    @NotNull(message = "O valor da transação é obrigatório")
    @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
    private BigDecimal valor;

    private LocalDate data;

    @NotNull(message = "O tipo da transação é obrigatório (RECEITA, DESPESA)")
    private TipoTransacao tipo;

    @NotNull(message = "O ID do usuário é obrigatório")
    private Long usuarioId;

    @NotNull(message = "O ID da categoria é obrigatório")
    private Long categoriaId;

    private String observacao;
}
