package br.com.fiap.fintech.service;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.DashboardSummaryDTO;
import br.com.fiap.fintech.dto.TransacaoCreateDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.repository.CategoriaRepository;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Intenção: dinheiro em BigDecimal com duas casas (HALF_EVEN) e totais do painel.
@ExtendWith(MockitoExtension.class)
class TransacaoServiceTest {

    @Mock
    private TransacaoRepository transacoes;
    @Mock
    private UsuarioRepository usuarios;
    @Mock
    private CategoriaRepository categorias;
    @InjectMocks
    private TransacaoService service;

    private final Usuario usuario = Dados.usuario();
    private final Categoria saude = Dados.categoria();

    @Test
    void dashboardAddsIncomeAndExpensesPerCategory() {
        LocalDate dia = LocalDate.of(2026, 12, 5);
        Categoria salario = new Categoria("Salário", null, "briefcase", null, TipoCategoria.RECEITA);
        Transacao receita = new Transacao("Salário de dezembro", new BigDecimal("3200"), dia,
                TipoTransacao.RECEITA, usuario, salario, null);
        when(transacoes.findByUsuarioIdOrderByDataDesc(7L)).thenReturn(List.of(receita,
                Dados.despesa(usuario, saude, "86.90", dia),
                Dados.despesa(usuario, saude, "0.10", dia)));

        DashboardSummaryDTO resumo = service.obterResumo(7L);

        assertThat(resumo.totalReceitas()).isEqualTo(new BigDecimal("3200.00"));
        assertThat(resumo.totalDespesas()).isEqualTo(new BigDecimal("87.00"));
        assertThat(resumo.saldoAtual()).isEqualTo(new BigDecimal("3113.00"));
        assertThat(resumo.despesasPorCategoria()).containsOnlyKeys("Saúde")
                .containsEntry("Saúde", new BigDecimal("87.00"));
    }

    @Test
    void valueThatRoundsToZeroIsRefused() {
        when(usuarios.findById(1L)).thenReturn(Optional.of(usuario));
        when(categorias.findById(2L)).thenReturn(Optional.of(saude));
        TransacaoCreateDTO dto = new TransacaoCreateDTO("Troco", new BigDecimal("0.005"), null,
                TipoTransacao.DESPESA, 1L, 2L, null);

        assertThatThrownBy(() -> service.criar(dto)).isInstanceOf(BusinessException.class);
        verify(transacoes, never()).save(org.mockito.ArgumentMatchers.any());
    }
}
