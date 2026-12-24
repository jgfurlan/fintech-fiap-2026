package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido (Quadro 5): investimentos com tipo, nome, banco ou corretora, valor, data e vencimento opcional. */
class InvestimentoControllerTest extends ControllerTest {

    private static final String BASE = "/api/me/investimentos";
    private static final String TESOURO = """
            {"tipo":"TESOURO","nome":"Tesouro Selic","instituicao":"Corretora Exemplo","valor":1500.50,
             "data":"2026-02-03","vencimento":"2029-03-01"}""";

    private Usuario usuario;

    @BeforeEach
    void cadastrar() throws Exception {
        usuario = usuarios.save(Dados.usuario("investimentos@example.org"));
        sessao = entrar(usuario);
    }

    private Long cdb() {
        return investimentos.save(Dados.investimento(usuario, "1000.00")).getId();
    }

    @Test
    void createsWith201() throws Exception {
        executar(json(post(BASE), TESOURO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tipo").value("TESOURO"))
                .andExpect(jsonPath("$.instituicao").value("Corretora Exemplo"))
                .andExpect(jsonPath("$.valor").value(1500.50))
                .andExpect(jsonPath("$.vencimento").value("2029-03-01"));
    }

    @ParameterizedTest
    @CsvSource({"CDB", "TESOURO", "POUPANCA", "FIIS", "ACOES"})
    void everyTypeIsAcceptedWithoutMaturity(String tipo) throws Exception {
        executar(json(post(BASE), """
                        {"tipo":"%s","nome":"Aplicação","instituicao":"Banco Exemplo","valor":10,"data":"2026-02-03"}"""
                        .formatted(tipo)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.vencimento").doesNotExist());
    }

    @Test
    void listsReadsAndUpdatesWith200() throws Exception {
        Long id = cdb();

        executar(get(BASE)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        executar(get(BASE + "/{id}", id)).andExpect(status().isOk()).andExpect(jsonPath("$.tipo").value("CDB"));
        executar(json(put(BASE + "/{id}", id), TESOURO))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tipo").value("TESOURO"))
                .andExpect(jsonPath("$.data").value("2026-02-03"));
    }

    @Test
    void deletesWith204() throws Exception {
        Long id = cdb();

        executar(mudanca(delete(BASE + "/{id}", id))).andExpect(status().isNoContent());
        executar(get(BASE + "/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void maturityBeforeThePurchaseDateIs400() throws Exception {
        executar(json(post(BASE), TESOURO.replace("2029-03-01", "2026-02-02")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.vencimentoValido")
                        .value("O vencimento não pode ser antes da data do investimento"));
    }

    @Test
    void missingFieldsAndUnknownTypeAre400() throws Exception {
        executar(json(post(BASE), "{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.tipo").exists())
                .andExpect(jsonPath("$.errors.nome").exists())
                .andExpect(jsonPath("$.errors.instituicao").exists())
                .andExpect(jsonPath("$.errors.valor").exists())
                .andExpect(jsonPath("$.errors.data").exists())
                .andExpect(jsonPath("$.errors.vencimento").doesNotExist());
        executar(json(post(BASE), TESOURO.replace("\"TESOURO\"", "\"BITCOIN\"")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.tipo").value("Valor inválido"));
    }

    @Test
    void aMissingRecordIs404() throws Exception {
        executar(get(BASE + "/{id}", 999_999_999L)).andExpect(status().isNotFound());
        executar(json(put(BASE + "/{id}", 999_999_999L), TESOURO)).andExpect(status().isNotFound());
        executar(mudanca(delete(BASE + "/{id}", 999_999_999L))).andExpect(status().isNotFound());
    }
}
