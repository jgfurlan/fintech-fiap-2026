package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import org.junit.jupiter.api.Test;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthControllerTest extends ControllerTest {

    @Test
    void loginReturnsTheUserWithoutThePassword() throws Exception {
        usuarios.save(Dados.usuario());

        mvc.perform(json(post("/api/auth/login"),
                        "{\"email\":\"marina.souza@example.org\",\"senha\":\"senha2026\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.usuario.nome").value("Marina Souza"))
                .andExpect(jsonPath("$.usuario.senha").doesNotExist());
    }

    @Test
    void invalidBodyNamesEachField() throws Exception {
        mvc.perform(json(post("/api/auth/login"), "{\"email\":\"sem-arroba\",\"senha\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.errors.email").value("O email fornecido é inválido"))
                .andExpect(jsonPath("$.errors.senha").value("A senha é obrigatória"));
    }
}
