package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido: pedidos que mudam estado só com JSON e Origin do front (defesa CSRF). */
class CsrfTest extends ControllerTest {

    private static final String LOGIN = "{\"email\":\"csrf@example.org\",\"senha\":\"senha2026\"}";

    @Test
    void foreignOriginIsForbiddenEvenOnThePublicLogin() throws Exception {
        usuarios.save(Dados.usuario("csrf@example.org"));

        mvc.perform(post("/api/auth/login").header(HttpHeaders.ORIGIN, "https://site-malicioso.example")
                        .contentType(MediaType.APPLICATION_JSON).content(LOGIN))
                .andExpect(status().isForbidden());
    }

    @Test
    void missingOriginIsForbidden() throws Exception {
        usuarios.save(Dados.usuario("csrf@example.org"));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN))
                .andExpect(status().isForbidden());
    }

    @Test
    void aFormEncodedPostFromTheFrontOriginIsUnsupported() throws Exception {
        usuarios.save(Dados.usuario("csrf@example.org"));

        mvc.perform(post("/api/auth/login").header(HttpHeaders.ORIGIN, FRONT)
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED).content("email=csrf@example.org&senha=senha2026"))
                .andExpect(status().isUnsupportedMediaType());
    }

    @Test
    void everyStateChangingVerbIsGuardedForALoggedInUser() throws Exception {
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("csrf@example.org")));

        mvc.perform(put("/api/me").session(sessao).header(HttpHeaders.ORIGIN, "https://site-malicioso.example")
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nome\":\"Eu\",\"email\":\"eu@example.org\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/api/me/transacoes/1").session(sessao).header(HttpHeaders.ORIGIN, FRONT))
                .andExpect(status().isUnsupportedMediaType());
        mvc.perform(post("/api/auth/logout").session(sessao).header(HttpHeaders.ORIGIN, "https://site-malicioso.example")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/me").session(sessao)).andExpect(status().isOk());
    }

    @Test
    void thePreflightOfTheFrontOriginStillPasses() throws Exception {
        mvc.perform(options("/api/auth/login").header(HttpHeaders.ORIGIN, FRONT)
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, FRONT));
    }
}
