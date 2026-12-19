package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido: login com uma mensagem só, limite de tentativas, id de sessão trocado no login e invalidado no sair. */
class LoginTest extends ControllerTest {

    private static String credenciais(String email, String senha) {
        return "{\"email\":\"%s\",\"senha\":\"%s\"}".formatted(email, senha);
    }

    @Test
    void loginReturnsTheUserWithoutPasswordOrToken() throws Exception {
        Usuario marina = usuarios.save(Dados.usuario("login.ok@example.org"));

        mvc.perform(json(post("/api/auth/login"), credenciais(marina.getEmail(), Dados.SENHA)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Marina Souza"))
                .andExpect(jsonPath("$.senha").doesNotExist())
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void unknownEmailAndWrongPasswordGetTheSameAnswer() throws Exception {
        usuarios.save(Dados.usuario("conhecido@example.org"));

        String semConta = mvc.perform(json(post("/api/auth/login"), credenciais("ninguem@example.org", "senha2026")))
                .andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();
        String senhaErrada = mvc.perform(json(post("/api/auth/login"), credenciais("conhecido@example.org", "outra2026")))
                .andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();

        assertThat(senhaErrada).isEqualTo(semConta).contains("E-mail ou senha incorretos.");
    }

    @Test
    void invalidBodyNamesEachField() throws Exception {
        mvc.perform(json(post("/api/auth/login"), "{\"email\":\"sem-arroba\",\"senha\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").value("O email fornecido é inválido"))
                .andExpect(jsonPath("$.errors.senha").value("A senha é obrigatória"));
    }

    @Test
    void fifthFailureLocksTheEmailEvenForTheRightPasswordUntilTheWindowEnds() throws Exception {
        usuarios.save(Dados.usuario("bloqueio@example.org"));
        for (int i = 0; i < 5; i++) {
            mvc.perform(json(post("/api/auth/login"), credenciais("bloqueio@example.org", "errada" + i)))
                    .andExpect(status().isUnauthorized());
        }

        mvc.perform(json(post("/api/auth/login"), credenciais("bloqueio@example.org", Dados.SENHA)))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string("Retry-After", "900"));

        relogio.avancar(Duration.ofMinutes(15));
        mvc.perform(json(post("/api/auth/login"), credenciais("bloqueio@example.org", Dados.SENHA)))
                .andExpect(status().isOk());
    }

    @Test
    void loginIssuesANewSessionIdEvenWhenOneWasAlreadyOpen() throws Exception {
        Usuario marina = usuarios.save(Dados.usuario("fixacao@example.org"));
        MockHttpSession plantada = new MockHttpSession();
        String idPlantado = plantada.getId();

        MockHttpSession nova = (MockHttpSession) mvc.perform(
                        json(post("/api/auth/login"), credenciais(marina.getEmail(), Dados.SENHA)).session(plantada))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession(false);

        assertThat(nova).isNotNull();
        assertThat(nova.getId()).isNotEqualTo(idPlantado);
        mvc.perform(get("/api/me").session(plantada)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/me").session(nova)).andExpect(status().isOk());
    }

    @Test
    void logoutEndsTheSession() throws Exception {
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("sair@example.org")));

        mvc.perform(mudanca(post("/api/auth/logout")).session(sessao)).andExpect(status().isNoContent());

        mvc.perform(get("/api/me").session(sessao)).andExpect(status().isUnauthorized());
    }

    @Test
    void sessionExpiresAfterTheAbsoluteLimit() throws Exception {
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("expira@example.org")));
        mvc.perform(get("/api/me").session(sessao)).andExpect(status().isOk());

        relogio.avancar(Duration.ofHours(8));

        mvc.perform(get("/api/me").session(sessao)).andExpect(status().isUnauthorized());
    }
}
