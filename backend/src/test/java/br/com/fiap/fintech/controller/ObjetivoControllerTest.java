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

/** Pedido (Quadro 5): objetivos com nome, descrição opcional, valor necessário e data alvo. */
class ObjetivoControllerTest extends ControllerTest {

    private static final String BASE = "/api/me/objetivos";
    private static final String VIAGEM = """
            {"nome":"Viagem","descricao":"Férias","valorNecessario":6500.00,"dataAlvo":"2027-07-01"}""";

    private Usuario usuario;

    @BeforeEach
    void cadastrar() throws Exception {
        usuario = usuarios.save(Dados.usuario("objetivos@example.org"));
        sessao = entrar(usuario);
    }

    private Long reserva() {
        return objetivos.save(Dados.objetivo(usuario, "18000.00")).getId();
    }

    @Test
    void createsWith201WithOrWithoutDescription() throws Exception {
        executar(json(post(BASE), VIAGEM))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.valorNecessario").value(6500.00))
                .andExpect(jsonPath("$.dataAlvo").value("2027-07-01"));
        executar(json(post(BASE), "{\"nome\":\"Carro\",\"valorNecessario\":40000,\"dataAlvo\":\"2028-01-01\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.descricao").doesNotExist());
    }

    @Test
    void listsReadsAndUpdatesWith200() throws Exception {
        Long id = reserva();

        executar(get(BASE)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        executar(get(BASE + "/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Reserva de emergência"));
        executar(json(put(BASE + "/{id}", id), VIAGEM))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Viagem"));
    }

    @Test
    void deletesWith204() throws Exception {
        Long id = reserva();

        executar(mudanca(delete(BASE + "/{id}", id))).andExpect(status().isNoContent());
        executar(get(BASE + "/{id}", id)).andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            {"valorNecessario":10,"dataAlvo":"2027-01-01"}           | nome            | O nome é obrigatório
            {"nome":"Viagem","valorNecessario":0,"dataAlvo":"2027-01-01"} | valorNecessario | O valor necessário deve ser maior que zero
            {"nome":"Viagem","valorNecessario":10}                   | dataAlvo        | A data alvo é obrigatória
            """)
    void invalidBodyIs400NamingTheField(String corpo, String campo, String mensagem) throws Exception {
        executar(json(post(BASE), corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors." + campo).value(mensagem));
    }

    @Test
    void aMissingRecordIs404() throws Exception {
        executar(get(BASE + "/{id}", 999_999_999L)).andExpect(status().isNotFound());
        executar(json(put(BASE + "/{id}", 999_999_999L), VIAGEM)).andExpect(status().isNotFound());
        executar(mudanca(delete(BASE + "/{id}", 999_999_999L))).andExpect(status().isNotFound());
    }
}
