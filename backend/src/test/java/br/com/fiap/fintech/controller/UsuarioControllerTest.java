package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import org.junit.jupiter.api.Test;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UsuarioControllerTest extends ControllerTest {

    private static final String RAFAEL = """
            {"nome":"Rafael Lima","email":"rafael.lima@example.org","senha":"senha2026",
             "cpf":"555.666.777-88"}""";

    @Test
    void createsWith201() throws Exception {
        mvc.perform(json(post("/api/usuarios"), RAFAEL))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.senha").doesNotExist());
    }

    @Test
    void readsAndUpdatesWith200() throws Exception {
        Long id = usuarios.save(Dados.usuario()).getId();

        mvc.perform(get("/api/usuarios")).andExpect(status().isOk());
        mvc.perform(get("/api/usuarios/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("marina.souza@example.org"));
        mvc.perform(json(put("/api/usuarios/{id}", id), RAFAEL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Rafael Lima"));
    }

    @Test
    void deletesWith204() throws Exception {
        Long id = usuarios.save(Dados.usuario()).getId();

        mvc.perform(delete("/api/usuarios/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/usuarios/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void invalidBodyIs400WithTheFieldErrors() throws Exception {
        mvc.perform(json(post("/api/usuarios"), "{\"nome\":\"Rafael Lima\",\"senha\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").value("O email é obrigatório"))
                .andExpect(jsonPath("$.errors.senha").value("A senha deve ter no mínimo 6 caracteres"))
                .andExpect(jsonPath("$.errors.cpf").value("O CPF é obrigatório"));
    }

    @Test
    void missingUserIs404() throws Exception {
        mvc.perform(get("/api/usuarios/{id}", 999_999_999L)).andExpect(status().isNotFound());
        mvc.perform(json(put("/api/usuarios/{id}", 999_999_999L), RAFAEL)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/usuarios/{id}", 999_999_999L)).andExpect(status().isNotFound());
    }
}
