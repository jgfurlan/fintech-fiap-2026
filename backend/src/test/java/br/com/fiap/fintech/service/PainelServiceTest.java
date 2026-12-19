package br.com.fiap.fintech.service;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.Calendario;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.PainelDTO;
import br.com.fiap.fintech.repository.InvestimentoRepository;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PainelServiceTest {

    @Mock
    private UsuarioRepository usuarios;
    @Mock
    private TransacaoRepository transacoes;
    @Mock
    private InvestimentoRepository investimentos;
    @Mock
    private Calendario calendario;
    @InjectMocks
    private PainelService service;

    private final Usuario usuario = Dados.usuario();
    private final Categoria saude = Dados.categoria();

    @Test
    void dashboardAddsIncomeAndExpensesPerCategory() {
        LocalDate dia = LocalDate.of(2026, 12, 5);
        when(usuarios.findById(7L)).thenReturn(Optional.of(usuario));
        when(calendario.mesAtual()).thenReturn(YearMonth.of(2026, 12));
        when(transacoes.findByUsuarioIdAndDataGreaterThanEqualAndDataLessThan(7L,
                LocalDateTime.of(2026, 12, 1, 0, 0), LocalDateTime.of(2027, 1, 1, 0, 0))).thenReturn(List.of(
                        Dados.receita(usuario, "3200", dia),
                        Dados.despesa(usuario, saude, "86.90", dia),
                        Dados.despesa(usuario, saude, "0.10", dia)));
        when(transacoes.findFirstByUsuarioIdAndTipoOrderByDataDescIdDesc(7L, TipoTransacao.DESPESA))
                .thenReturn(Optional.empty());
        when(investimentos.somarDoUsuario(7L)).thenReturn(BigDecimal.ZERO);

        PainelDTO painel = service.doMes(7L);

        assertThat(painel.recebimentosDoMes()).isEqualTo(new BigDecimal("3200.00"));
        assertThat(painel.gastosDoMes()).isEqualTo(new BigDecimal("87.00"));
        assertThat(painel.saldoDoMes()).isEqualTo(new BigDecimal("3113.00"));
        assertThat(painel.gastosPorCategoria()).containsOnlyKeys("Saúde")
                .containsEntry("Saúde", new BigDecimal("87.00"));
    }
}
