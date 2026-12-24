package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.time.Instant;
import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido (Quadro 5): receitas com valor, data (hoje por padrão, aceita retroativa) e descrição. */
class ReceitaControllerTest extends ControllerTest {

    private static final String BASE = "/api/me/receitas";

    private Usuario usuario;

    @BeforeEach
    void cadastrar() throws Exception {
        // 02:30 UTC de 1º de novembro ainda é 31 de outubro em São Paulo.
        relogio.definir(Instant.parse("2026-11-01T02:30:00Z"));
        usuario = usuarios.save(Dados.usuario("receitas@example.org"));
        sessao = entrar(usuario);
    }

    @AfterEach
    void voltarAoPresente() {
        relogio.definir(Instant.now());
    }

    private static String corpo(String valor) {
        return "{\"descricao\":\"Freelance\",\"valor\":%s,\"data\":\"2025-03-10\"}".formatted(valor);
    }

    private Long receita(String data) {
        return transacoes.save(Dados.receita(usuario, "3200.00", LocalDate.parse(data))).getId();
    }

    @Test
    void createsWith201DatedTodayInSaoPauloWhenTheDateIsOmitted() throws Exception {
        executar(json(post(BASE), "{\"descricao\":\"Salário\",\"valor\":1000.005}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.valor").value(1000.00))
                .andExpect(jsonPath("$.data").value("2026-10-31"));
    }

    @Test
    void acceptsARetroactiveDate() throws Exception {
        executar(json(post(BASE), corpo("250.00")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data").value("2025-03-10"));
    }

    @Test
    void listsNewestFirst() throws Exception {
        Long antiga = receita("2026-08-01");
        Long nova = receita("2026-10-01");
        Long media = receita("2026-09-01");

        executar(get(BASE))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(org.hamcrest.Matchers.contains(
                        nova.intValue(), media.intValue(), antiga.intValue())));
    }

    @Test
    void readsAndUpdatesWith200() throws Exception {
        Long id = receita("2026-10-01");

        executar(get(BASE + "/{id}", id)).andExpect(status().isOk()).andExpect(jsonPath("$.valor").value(3200.00));
        executar(json(put(BASE + "/{id}", id), corpo("90.00")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valor").value(90.00))
                .andExpect(jsonPath("$.data").value("2025-03-10"));
    }

    @Test
    void deletesWith204() throws Exception {
        Long id = receita("2026-10-01");

        executar(mudanca(delete(BASE + "/{id}", id))).andExpect(status().isNoContent());
        executar(get(BASE + "/{id}", id)).andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            {"descricao":"Freelance","valor":0}                 | valor     | O valor deve ser maior que zero
            {"descricao":"Freelance","valor":10000000000000.00} | valor     | O valor é grande demais
            {"descricao":"Freelance"}                           | valor     | O valor é obrigatório
            {"descricao":" ","valor":10}                        | descricao | A descrição
            {"descricao":"Freelance","valor":10,"data":"10/12/2026"} | data | Valor inválido
            {"descricao":"Freelance","valor":"abc"}             | valor     | Valor inválido
            """)
    void invalidBodyIs400NamingTheField(String corpo, String campo, String mensagem) throws Exception {
        executar(json(post(BASE), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors." + campo).value(org.hamcrest.Matchers.startsWith(mensagem)));
    }

    @Test
    void unreadableJsonIs400() throws Exception {
        executar(json(post(BASE), "{\"valor\":"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors").doesNotExist());
    }

    @Test
    void aMissingRecordOrAnExpenseIdIs404() throws Exception {
        Long gasto = transacoes.save(Dados.despesa(usuario, categorias.save(Dados.categoria()), "10.00",
                LocalDate.of(2026, 10, 1))).getId();

        for (Long id : new Long[] {999_999_999L, gasto}) {
            executar(get(BASE + "/{id}", id)).andExpect(status().isNotFound());
            executar(json(put(BASE + "/{id}", id), corpo("10.00"))).andExpect(status().isNotFound());
            executar(mudanca(delete(BASE + "/{id}", id))).andExpect(status().isNotFound());
        }
    }
}
