package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.mock.web.MockHttpSession;

import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido: alterar senha (antiga + nova duas vezes) e relembrar senha com token de uso único, 30 min, link no log. */
@ExtendWith(OutputCaptureExtension.class)
class SenhaTest extends ControllerTest {

    private static final Pattern LINK = Pattern.compile("redefinir-senha\\?token=([A-Za-z0-9_-]+)");

    private static String troca(String atual, String nova, String confirmacao) {
        return "{\"senhaAtual\":\"%s\",\"novaSenha\":\"%s\",\"confirmacao\":\"%s\"}".formatted(atual, nova, confirmacao);
    }

    private static String login(String email, String senha) {
        return "{\"email\":\"%s\",\"senha\":\"%s\"}".formatted(email, senha);
    }

    private static String redefinir(String token, String nova) {
        return "{\"token\":\"%s\",\"novaSenha\":\"%s\",\"confirmacao\":\"%s\"}".formatted(token, nova, nova);
    }

    private String tokenDoLog(CapturedOutput log) {
        Matcher m = LINK.matcher(log.getOut());
        String ultimo = null;
        while (m.find()) {
            ultimo = m.group(1);
        }
        assertThat(ultimo).as("link no log").isNotNull();
        return ultimo;
    }

    @Test
    void changingThePasswordNeedsTheOldOneAndEndsTheOtherSessions() throws Exception {
        Usuario marina = usuarios.save(Dados.usuario("troca@example.org"));
        MockHttpSession aqui = entrar(marina);
        MockHttpSession outra = entrar(marina);
        String idAntes = aqui.getId();

        MockHttpSession depois = (MockHttpSession) mvc.perform(
                        json(put("/api/me/senha"), troca(Dados.SENHA, "nova2027", "nova2027")).session(aqui))
                .andExpect(status().isNoContent())
                .andReturn().getRequest().getSession(false);

        assertThat(depois.getId()).isNotEqualTo(idAntes);
        mvc.perform(get("/api/me").session(depois)).andExpect(status().isOk());
        mvc.perform(get("/api/me").session(outra)).andExpect(status().isUnauthorized());
        mvc.perform(json(post("/api/auth/login"), login("troca@example.org", Dados.SENHA)))
                .andExpect(status().isUnauthorized());
        mvc.perform(json(post("/api/auth/login"), login("troca@example.org", "nova2027")))
                .andExpect(status().isOk());
    }

    @Test
    void wrongOldPasswordMismatchAndWeakNewPasswordAreRefusedAndNothingChanges() throws Exception {
        Usuario marina = usuarios.save(Dados.usuario("recusa@example.org"));
        MockHttpSession sessao = entrar(marina);

        mvc.perform(json(put("/api/me/senha"), troca("errada123", "nova2027", "nova2027")).session(sessao))
                .andExpect(status().isUnauthorized());
        mvc.perform(json(put("/api/me/senha"), troca(Dados.SENHA, "nova2027", "nova2028")).session(sessao))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.confirmacaoConfere").value("A confirmação não é igual à nova senha"));
        mvc.perform(json(put("/api/me/senha"), troca(Dados.SENHA, "123456", "123456")).session(sessao))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.novaSenha").exists());

        mvc.perform(json(post("/api/auth/login"), login("recusa@example.org", Dados.SENHA))).andExpect(status().isOk());
    }

    @Test
    void repeatedWrongOldPasswordsAreLimited() throws Exception {
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("limite.senha@example.org")));
        for (int i = 0; i < 5; i++) {
            mvc.perform(json(put("/api/me/senha"), troca("errada" + i, "nova2027", "nova2027")).session(sessao))
                    .andExpect(status().isUnauthorized());
        }

        mvc.perform(json(put("/api/me/senha"), troca(Dados.SENHA, "nova2027", "nova2027")).session(sessao))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void theResetLinkIsLoggedOnlyForAKnownEmailAndBothAnswerTheSame(CapturedOutput log) throws Exception {
        usuarios.save(Dados.usuario("conhecida@example.org"));

        String desconhecido = mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"ninguem.sabe@example.org\"}"))
                .andExpect(status().isAccepted()).andReturn().getResponse().getContentAsString();
        assertThat(log.getOut()).doesNotContain("redefinir-senha?token=");

        String conhecido = mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"conhecida@example.org\"}"))
                .andExpect(status().isAccepted()).andReturn().getResponse().getContentAsString();

        assertThat(conhecido).isEqualTo(desconhecido);
        assertThat(log.getOut()).contains("redefinir-senha?token=").doesNotContain("conhecida@example.org");
    }

    @Test
    void resettingAnotherAccountWithASessionOpenDoesNotSignInAsThatAccount(CapturedOutput log) throws Exception {
        Usuario a = usuarios.save(Dados.usuario("conta.a@example.org"));
        usuarios.save(Dados.usuario("conta.b@example.org"));
        MockHttpSession sessaoDeA = entrar(a);
        mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"conta.b@example.org\"}"))
                .andExpect(status().isAccepted());
        String token = tokenDoLog(log);

        var resposta = mvc.perform(json(post("/api/auth/senha/redefinir").session(sessaoDeA), redefinir(token, "nova2027")))
                .andExpect(status().isNoContent()).andReturn();

        assertThat(resposta.getRequest().getSession(false)).isNull();
        mvc.perform(get("/api/me").session(sessaoDeA)).andExpect(status().isUnauthorized());
    }

    @Test
    void resettingThePasswordLiftsTheLoginLockout(CapturedOutput log) throws Exception {
        usuarios.save(Dados.usuario("travada@example.org"));
        for (int i = 0; i < 5; i++) {
            mvc.perform(json(post("/api/auth/login"), login("travada@example.org", "errada" + i)))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(json(post("/api/auth/login"), login("travada@example.org", Dados.SENHA)))
                .andExpect(status().isTooManyRequests());
        mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"travada@example.org\"}"))
                .andExpect(status().isAccepted());

        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(tokenDoLog(log), "nova2027")))
                .andExpect(status().isNoContent());

        mvc.perform(json(post("/api/auth/login"), login("travada@example.org", "nova2027"))).andExpect(status().isOk());
    }

    @Test
    void theLinkWorksOnceAndEndsOpenSessions(CapturedOutput log) throws Exception {
        Usuario marina = usuarios.save(Dados.usuario("esqueceu@example.org"));
        MockHttpSession aberta = entrar(marina);
        mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"esqueceu@example.org\"}"))
                .andExpect(status().isAccepted());
        String token = tokenDoLog(log);

        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(token, "nova2027")))
                .andExpect(status().isNoContent());

        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(token, "outra2027")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("O link é inválido ou expirou. Peça um novo."));
        mvc.perform(get("/api/me").session(aberta)).andExpect(status().isUnauthorized());
        mvc.perform(json(post("/api/auth/login"), login("esqueceu@example.org", "nova2027"))).andExpect(status().isOk());
        mvc.perform(json(post("/api/auth/login"), login("esqueceu@example.org", Dados.SENHA)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void theLinkExpiresAfter30MinutesAndATamperedTokenIsRefusedTheSameWay(CapturedOutput log) throws Exception {
        usuarios.save(Dados.usuario("expirou@example.org"));
        mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"expirou@example.org\"}"))
                .andExpect(status().isAccepted());
        String token = tokenDoLog(log);

        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(token + "x", "nova2027")))
                .andExpect(status().isBadRequest());
        relogio.avancar(Duration.ofMinutes(30));
        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(token, "nova2027")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("O link é inválido ou expirou. Peça um novo."));
    }

    @Test
    void aWeakNewPasswordDoesNotUseUpTheLink(CapturedOutput log) throws Exception {
        usuarios.save(Dados.usuario("fraca@example.org"));
        mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"fraca@example.org\"}"));
        String token = tokenDoLog(log);

        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(token, "abcdef")))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(token, "nova2027")))
                .andExpect(status().isNoContent());
    }

    @Test
    void aNewRequestReplacesThePreviousLink(CapturedOutput log) throws Exception {
        usuarios.save(Dados.usuario("duas.vezes@example.org"));
        mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"duas.vezes@example.org\"}"));
        String primeiro = tokenDoLog(log);
        mvc.perform(json(post("/api/auth/senha/relembrar"), "{\"email\":\"duas.vezes@example.org\"}"));
        String segundo = tokenDoLog(log);

        assertThat(segundo).isNotEqualTo(primeiro);
        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(primeiro, "nova2027")))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/auth/senha/redefinir"), redefinir(segundo, "nova2027")))
                .andExpect(status().isNoContent());
    }
}
