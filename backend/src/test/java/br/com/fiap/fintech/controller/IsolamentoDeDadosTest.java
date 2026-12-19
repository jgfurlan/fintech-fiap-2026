package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockHttpSession;

import java.time.LocalDate;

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
    private Long transacaoDaAna;
    private MockHttpSession sessaoDoBruno;
    private MockHttpSession sessaoDaAna;

    @BeforeEach
    void cadastrar() throws Exception {
        ana = usuarios.save(Dados.usuario("ana.isolamento@example.org"));
        bruno = usuarios.save(Dados.usuario("bruno.isolamento@example.org"));
        categoria = categorias.save(Dados.categoria());
        transacaoDaAna = transacoes.save(Dados.despesa(ana, categoria, "86.90", LocalDate.of(2026, 12, 1))).getId();
        sessaoDaAna = entrar(ana);
        sessaoDoBruno = entrar(bruno);
    }

    private String corpo(String valor) {
        return """
                {"descricao":"Consulta médica","valor":%s,"data":"2026-12-10","tipo":"DESPESA",
                 "categoriaId":%d}""".formatted(valor, categoria.getId());
    }

    @Test
    void anotherUsersTransactionIs404OnReadUpdateAndDeleteAndStaysUntouched() throws Exception {
        mvc.perform(get("/api/me/transacoes/{id}", transacaoDaAna).session(sessaoDoBruno))
                .andExpect(status().isNotFound());
        mvc.perform(json(put("/api/me/transacoes/{id}", transacaoDaAna), corpo("1.00")).session(sessaoDoBruno))
                .andExpect(status().isNotFound());
        mvc.perform(mudanca(delete("/api/me/transacoes/{id}", transacaoDaAna)).session(sessaoDoBruno))
                .andExpect(status().isNotFound());

        var intacta = transacoes.findById(transacaoDaAna).orElseThrow();
        assertThat(intacta.getValor()).isEqualByComparingTo("86.90");
        assertThat(intacta.getUsuario().getId()).isEqualTo(ana.getId());
        mvc.perform(get("/api/me/transacoes/{id}", transacaoDaAna).session(sessaoDaAna))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valor").value(86.90));
    }

    @Test
    void listAndSummaryHoldOnlyTheSessionUsersData() throws Exception {
        mvc.perform(get("/api/me/transacoes").session(sessaoDoBruno))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/api/me/resumo").session(sessaoDoBruno))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantidadeTransacoes").value(0))
                .andExpect(jsonPath("$.totalDespesas").value(0));
        mvc.perform(get("/api/me/resumo").session(sessaoDaAna))
                .andExpect(jsonPath("$.totalDespesas").value(86.90));
    }

    @Test
    void createdTransactionBelongsToTheSessionUserEvenIfTheBodyNamesAnotherOwner() throws Exception {
        String comDonoAlheio = corpo("10.00").replace("\"categoriaId\"",
                "\"usuarioId\":" + ana.getId() + ",\"categoriaId\"");

        mvc.perform(json(post("/api/me/transacoes"), comDonoAlheio).session(sessaoDoBruno))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.usuarioId").doesNotExist());

        assertThat(transacoes.findByUsuarioIdOrderByDataDesc(bruno.getId())).hasSize(1);
        assertThat(transacoes.findByUsuarioIdOrderByDataDesc(ana.getId())).hasSize(1);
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
    @ValueSource(strings = {"/api/me", "/api/me/transacoes", "/api/me/resumo", "/api/categorias", "/api/usuarios"})
    void withoutLoginEverythingExceptTheAuthRoutesIs401(String caminho) throws Exception {
        mvc.perform(get(caminho)).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/usuarios", "/api/usuarios/1", "/api/transacoes", "/api/transacoes/usuario/1",
            "/api/transacoes/dashboard/1"})
    void theOldRoutesThatTookAnIdAreGone(String caminho) throws Exception {
        mvc.perform(get(caminho).session(sessaoDoBruno)).andExpect(status().isNotFound());
    }
}
