package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TransacaoControllerTest extends ControllerTest {

    private Usuario usuario;
    private Categoria categoria;

    @BeforeEach
    void cadastrar() throws Exception {
        usuario = usuarios.save(Dados.usuario("transacoes@example.org"));
        categoria = categorias.save(Dados.categoria());
        sessao = entrar(usuario);
    }

    private String corpo(String valor) {
        return corpo(valor, categoria.getId());
    }

    private String corpo(String valor, Long categoriaId) {
        return """
                {"descricao":"Consulta médica","valor":%s,"data":"2026-12-10","tipo":"DESPESA",
                 "categoriaId":%d}""".formatted(valor, categoriaId);
    }

    private Long despesa() {
        return transacoes.save(Dados.despesa(usuario, categoria, "86.90", LocalDate.of(2026, 12, 1))).getId();
    }

    @Test
    void createsWith201() throws Exception {
        executar(json(post("/api/me/transacoes"), corpo("250.00")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.valor").value(250.00))
                .andExpect(jsonPath("$.data").value("2026-12-10"))
                .andExpect(jsonPath("$.categoriaNome").value("Saúde"));
    }

    @Test
    void readsAndUpdatesWith200() throws Exception {
        Long id = despesa();

        executar(get("/api/me/transacoes/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valor").value(86.90));
        executar(get("/api/me/transacoes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
        executar(get("/api/me/resumo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalDespesas").value(86.90));
        executar(json(put("/api/me/transacoes/{id}", id), corpo("90.00")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valor").value(90.00));
    }

    @Test
    void deletesWith204() throws Exception {
        Long id = despesa();

        executar(mudanca(delete("/api/me/transacoes/{id}", id))).andExpect(status().isNoContent());
        executar(get("/api/me/transacoes/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void zeroValueIs400() throws Exception {
        executar(json(post("/api/me/transacoes"), corpo("0")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.valor").value("O valor deve ser maior que zero"));
    }

    @Test
    void valueTooLargeForTheColumnIs400() throws Exception {
        executar(json(post("/api/me/transacoes"), corpo("10000000000000.00")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.valor").value("O valor é grande demais"));
    }

    @Test
    void unreadableJsonIs400() throws Exception {
        executar(json(post("/api/me/transacoes"), "{\"valor\":"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors").doesNotExist());
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            tipo        | "OUTRO"
            data        | "10/12/2026"
            valor       | "abc"
            categoriaId | "abc"
            """)
    void unconvertibleValueNamesTheField(String campo, String valor) throws Exception {
        executar(json(post("/api/me/transacoes"), "{\"%s\":%s}".formatted(campo, valor)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors." + campo).value("Valor inválido"));
    }

    @Test
    void missingTransactionOrCategoryIs404() throws Exception {
        executar(get("/api/me/transacoes/{id}", 999_999_999L)).andExpect(status().isNotFound());
        executar(mudanca(delete("/api/me/transacoes/{id}", 999_999_999L))).andExpect(status().isNotFound());
        executar(json(put("/api/me/transacoes/{id}", 999_999_999L), corpo("10.00"))).andExpect(status().isNotFound());
        executar(json(post("/api/me/transacoes"), corpo("10.00", 999_999_999L)))
                .andExpect(status().isNotFound());
    }
}
