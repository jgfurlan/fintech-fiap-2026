package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockHttpSession;

import java.time.LocalDate;
import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido: todo dado vem do usuário da sessão; o dado de outro usuário dá 404; sem login, 401; sem listagem de usuários. */
class IsolamentoDeDadosTest extends ControllerTest {

    private Usuario ana;
    private Usuario bruno;
    private Categoria categoria;
    private Long gastoDaAna;
    private Long receitaDaAna;
    private Long investimentoDaAna;
    private Long objetivoDaAna;
    private MockHttpSession sessaoDoBruno;
    private MockHttpSession sessaoDaAna;

    @BeforeEach
    void cadastrar() throws Exception {
        ana = usuarios.save(Dados.usuario("ana.isolamento@example.org"));
        bruno = usuarios.save(Dados.usuario("bruno.isolamento@example.org"));
        categoria = categorias.save(Dados.categoria());
        LocalDate hoje = LocalDate.now(ZoneId.of("America/Sao_Paulo"));
        gastoDaAna = transacoes.save(Dados.despesa(ana, categoria, "86.90", hoje.withDayOfMonth(1))).getId();
        receitaDaAna = transacoes.save(Dados.receita(ana, "3200.00", hoje.withDayOfMonth(1))).getId();
        investimentoDaAna = investimentos.save(Dados.investimento(ana, "1000.00")).getId();
        objetivoDaAna = objetivos.save(Dados.objetivo(ana, "18000.00")).getId();
        sessaoDaAna = entrar(ana);
        sessaoDoBruno = entrar(bruno);
    }

    private String gasto(String valor) {
        return """
                {"descricao":"Consulta médica","valor":%s,"dataHora":"2026-12-10T10:00","categoriaId":%d}"""
                .formatted(valor, categoria.getId());
    }

    @Test
    void anotherUsersRecordsAre404OnReadUpdateAndDeleteAndStayUntouched() throws Exception {
        String[][] recursos = {
                {"gastos/" + gastoDaAna, gasto("1.00")},
                {"receitas/" + receitaDaAna, "{\"descricao\":\"Minha\",\"valor\":1}"},
                {"investimentos/" + investimentoDaAna,
                        "{\"tipo\":\"CDB\",\"nome\":\"Meu\",\"instituicao\":\"Banco\",\"valor\":1,\"data\":\"2026-01-01\"}"},
                {"objetivos/" + objetivoDaAna, "{\"nome\":\"Meu\",\"valorNecessario\":1,\"dataAlvo\":\"2027-01-01\"}"}};

        for (String[] recurso : recursos) {
            String caminho = "/api/me/" + recurso[0];
            mvc.perform(get(caminho).session(sessaoDoBruno)).andExpect(status().isNotFound());
            mvc.perform(json(put(caminho), recurso[1]).session(sessaoDoBruno)).andExpect(status().isNotFound());
            mvc.perform(mudanca(delete(caminho)).session(sessaoDoBruno)).andExpect(status().isNotFound());
            mvc.perform(get(caminho).session(sessaoDaAna)).andExpect(status().isOk());
        }

        assertThat(transacoes.findById(gastoDaAna).orElseThrow().getValor()).isEqualByComparingTo("86.90");
        assertThat(transacoes.findById(receitaDaAna).orElseThrow().getValor()).isEqualByComparingTo("3200.00");
        assertThat(investimentos.findById(investimentoDaAna).orElseThrow().getValor()).isEqualByComparingTo("1000.00");
        assertThat(objetivos.findById(objetivoDaAna).orElseThrow().getValorNecessario())
                .isEqualByComparingTo("18000.00");
    }

    @Test
    void listsAndDashboardHoldOnlyTheSessionUsersData() throws Exception {
        for (String lista : new String[] {"gastos", "receitas", "investimentos", "objetivos"}) {
            mvc.perform(get("/api/me/" + lista).session(sessaoDoBruno))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.length()").value(0));
        }
        mvc.perform(get("/api/me/painel").session(sessaoDoBruno))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.gastosDoMes").value(0))
                .andExpect(jsonPath("$.totalInvestido").value(0))
                .andExpect(jsonPath("$.ultimoGasto").doesNotExist());
        mvc.perform(get("/api/me/painel").session(sessaoDaAna))
                .andExpect(jsonPath("$.gastosDoMes").value(86.90))
                .andExpect(jsonPath("$.totalInvestido").value(1000.00));
    }

    @Test
    void createdExpenseBelongsToTheSessionUserEvenIfTheBodyNamesAnotherOwner() throws Exception {
        String comDonoAlheio = gasto("10.00").replace("\"categoriaId\"",
                "\"usuarioId\":" + ana.getId() + ",\"categoriaId\"");

        mvc.perform(json(post("/api/me/gastos"), comDonoAlheio).session(sessaoDoBruno))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.usuarioId").doesNotExist());

        assertThat(transacoes.findByUsuarioIdAndTipoOrderByDataDescIdDesc(bruno.getId(), TipoTransacao.DESPESA)).hasSize(1);
        assertThat(transacoes.findByUsuarioIdAndTipoOrderByDataDescIdDesc(ana.getId(), TipoTransacao.DESPESA)).hasSize(1);
    }

    @Test
    void profileIsTheSessionUsersAndNeverShowsTheIdOrPassword() throws Exception {
        mvc.perform(get("/api/me").session(sessaoDoBruno))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("bruno.isolamento@example.org"))
                .andExpect(jsonPath("$.id").doesNotExist())
                .andExpect(jsonPath("$.senha").doesNotExist());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/me", "/api/me/receitas", "/api/me/gastos", "/api/me/investimentos",
            "/api/me/objetivos", "/api/me/painel", "/api/categorias", "/api/usuarios"})
    void withoutLoginEverythingExceptTheAuthRoutesIs401(String caminho) throws Exception {
        mvc.perform(get(caminho)).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/usuarios", "/api/usuarios/1", "/api/transacoes", "/api/transacoes/usuario/1",
            "/api/transacoes/dashboard/1",
            "/api/me/transacoes", "/api/me/resumo"})
    void theOldRoutesThatTookAnIdAreGone(String caminho) throws Exception {
        mvc.perform(get(caminho).session(sessaoDoBruno)).andExpect(status().isNotFound());
    }
}
