package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido (Quadro 5): painel do mês corrente no fuso America/Sao_Paulo. */
class PainelControllerTest extends ControllerTest {

    private Usuario usuario;
    private Categoria categoria;

    @BeforeEach
    void cadastrar() throws Exception {
        // Em UTC já é novembro; em São Paulo, ainda 31 de outubro.
        relogio.definir(Instant.parse("2026-11-01T02:30:00Z"));
        usuario = usuarios.save(Dados.usuario("painel@example.org"));
        categoria = categorias.save(Dados.categoria());
        sessao = entrar(usuario);
    }

    @AfterEach
    void voltarAoPresente() {
        relogio.definir(Instant.now());
    }

    private void gasto(String descricao, String valor, String quando) {
        transacoes.save(new Transacao(descricao, new BigDecimal(valor), LocalDateTime.parse(quando),
                TipoTransacao.DESPESA, usuario, categoria));
    }

    @Test
    void sumsOnlyTheCurrentMonthOfSaoPaulo() throws Exception {
        transacoes.save(Dados.receita(usuario, "3200.00", LocalDate.of(2026, 10, 1)));
        transacoes.save(Dados.receita(usuario, "999.00", LocalDate.of(2026, 9, 30)));
        transacoes.save(Dados.receita(usuario, "888.00", LocalDate.of(2026, 11, 1)));
        gasto("Primeiro do mês", "86.90", "2026-10-01T00:00");
        gasto("Último do mês", "0.10", "2026-10-31T23:59");
        gasto("Mês anterior", "500.00", "2026-09-30T23:59");
        investimentos.save(Dados.investimento(usuario, "1000.00"));
        investimentos.save(Dados.investimento(usuario, "250.50"));

        executar(get("/api/me/painel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Marina Souza"))
                .andExpect(jsonPath("$.recebimentosDoMes").value(3200.00))
                .andExpect(jsonPath("$.gastosDoMes").value(87.00))
                .andExpect(jsonPath("$.saldoDoMes").value(3113.00))
                .andExpect(jsonPath("$.totalInvestido").value(1250.50))
                .andExpect(jsonPath("$.ultimoGasto.descricao").value("Último do mês"))
                .andExpect(jsonPath("$.ultimoGasto.dataHora").value("2026-10-31T23:59:00"))
                .andExpect(jsonPath("$.gastosPorCategoria.Saúde").value(87.00));
    }

    @Test
    void anEmptyAccountHasZerosAndNoLastExpense() throws Exception {
        executar(get("/api/me/painel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recebimentosDoMes").value(0))
                .andExpect(jsonPath("$.totalInvestido").value(0))
                .andExpect(jsonPath("$.ultimoGasto").doesNotExist());
    }
}
