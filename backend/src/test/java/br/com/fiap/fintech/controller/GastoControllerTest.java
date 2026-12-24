package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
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

/** Pedido (Quadro 5): gastos com categoria de despesa, descrição opcional, valor, data e hora. */
class GastoControllerTest extends ControllerTest {

    private static final String BASE = "/api/me/gastos";

    private Usuario usuario;
    private Categoria categoria;

    @BeforeEach
    void cadastrar() throws Exception {
        relogio.definir(Instant.parse("2026-11-01T02:30:45Z"));
        usuario = usuarios.save(Dados.usuario("gastos@example.org"));
        categoria = categorias.save(Dados.categoria());
        sessao = entrar(usuario);
    }

    @AfterEach
    void voltarAoPresente() {
        relogio.definir(Instant.now());
    }

    private String corpo(String valor) {
        return corpo(valor, categoria.getId());
    }

    private static String corpo(String valor, Long categoriaId) {
        return """
                {"descricao":"Consulta médica","valor":%s,"dataHora":"2026-10-10T18:45","categoriaId":%d}"""
                .formatted(valor, categoriaId);
    }

    private Long gasto(String data) {
        return transacoes.save(Dados.despesa(usuario, categoria, "86.90", LocalDate.parse(data))).getId();
    }

    @Test
    void createsWith201KeepingDateAndTime() throws Exception {
        executar(json(post(BASE), corpo("250.00")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.valor").value(250.00))
                .andExpect(jsonPath("$.dataHora").value("2026-10-10T18:45:00"))
                .andExpect(jsonPath("$.categoriaNome").value("Saúde"));
    }

    @Test
    void withoutDescriptionAndDateItIsNowInSaoPaulo() throws Exception {
        executar(json(post(BASE), "{\"valor\":10,\"descricao\":\"  \",\"categoriaId\":%d}".formatted(categoria.getId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.descricao").doesNotExist())
                .andExpect(jsonPath("$.dataHora").value("2026-10-31T23:30:00"));
    }

    @Test
    void listsNewestFirst() throws Exception {
        Long antigo = gasto("2026-08-01");
        Long novo = gasto("2026-10-01");
        Long medio = gasto("2026-09-01");

        executar(get(BASE))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(org.hamcrest.Matchers.contains(
                        novo.intValue(), medio.intValue(), antigo.intValue())));
    }

    @Test
    void readsAndUpdatesWith200() throws Exception {
        Long id = gasto("2026-10-01");

        executar(get(BASE + "/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valor").value(86.90))
                .andExpect(jsonPath("$.dataHora").value("2026-10-01T14:30:00"));
        executar(json(put(BASE + "/{id}", id), corpo("90.00")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valor").value(90.00))
                .andExpect(jsonPath("$.dataHora").value("2026-10-10T18:45:00"));
    }

    @Test
    void deletesWith204() throws Exception {
        Long id = gasto("2026-10-01");

        executar(mudanca(delete(BASE + "/{id}", id))).andExpect(status().isNoContent());
        executar(get(BASE + "/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void anIncomeCategoryIs400() throws Exception {
        Categoria salario = categorias.save(new Categoria("Bônus", null, "briefcase", null, TipoCategoria.RECEITA));

        executar(json(post(BASE), corpo("10.00", salario.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Escolha uma categoria de despesa"));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            {"valor":10}                                     | categoriaId | A categoria é obrigatória
            {"valor":0,"categoriaId":1}                      | valor       | O valor deve ser maior que zero
            {"valor":10,"categoriaId":"abc"}                 | categoriaId | Valor inválido
            {"valor":10,"categoriaId":1,"dataHora":"ontem"}  | dataHora    | Valor inválido
            """)
    void invalidBodyIs400NamingTheField(String corpo, String campo, String mensagem) throws Exception {
        executar(json(post(BASE), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors." + campo).value(mensagem));
    }

    @Test
    void aMissingRecordAnIncomeIdOrAMissingCategoryIs404() throws Exception {
        Long receita = transacoes.save(Dados.receita(usuario, "10.00", LocalDate.of(2026, 10, 1))).getId();

        for (Long id : new Long[] {999_999_999L, receita}) {
            executar(get(BASE + "/{id}", id)).andExpect(status().isNotFound());
            executar(json(put(BASE + "/{id}", id), corpo("10.00"))).andExpect(status().isNotFound());
            executar(mudanca(delete(BASE + "/{id}", id))).andExpect(status().isNotFound());
        }
        executar(json(post(BASE), corpo("10.00", 999_999_999L))).andExpect(status().isNotFound());
    }
}
