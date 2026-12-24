package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;

import java.time.Instant;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido: ver e alterar dados do próprio cadastro. */
class PerfilTest extends ControllerTest {

    @Test
    void updatesNameAndEmailOfTheSessionUser() throws Exception {
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("perfil@example.org")));

        mvc.perform(json(put("/api/me"), "{\"nome\":\"Marina S. Lima\",\"email\":\"Perfil.Novo@example.org\",\"nascimento\":\"1995-04-23\",\"genero\":\"FEMININO\"}")
                        .session(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Marina S. Lima"))
                .andExpect(jsonPath("$.email").value("perfil.novo@example.org"));
        mvc.perform(get("/api/me").session(sessao))
                .andExpect(jsonPath("$.nome").value("Marina S. Lima"))
                .andExpect(jsonPath("$.nascimento").value("1995-04-23"))
                .andExpect(jsonPath("$.genero").value("FEMININO"))
                .andExpect(jsonPath("$.cpf").doesNotExist())
                .andExpect(jsonPath("$.telefone").doesNotExist());
    }

    @Test
    void anEmailOfAnotherAccountIsRefused() throws Exception {
        usuarios.save(Dados.usuario("ocupado@example.org"));
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("quer.trocar@example.org")));

        mvc.perform(json(put("/api/me"), "{\"nome\":\"Marina Souza\",\"email\":\"ocupado@example.org\",\"nascimento\":\"1995-04-23\",\"genero\":\"OUTRO\"}")
                        .session(sessao))
                .andExpect(status().isConflict());
    }

    // Pedido (Quadro 5): o perfil tem nome, nascimento, gênero e e-mail.
    @Test
    void birthDateAndGenderAreRequiredAndTheBirthDateIsInThePast() throws Exception {
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("sem.nascimento@example.org")));

        mvc.perform(json(put("/api/me"), "{\"nome\":\"Marina\",\"email\":\"sem.nascimento@example.org\"}").session(sessao))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.nascimento").value("A data de nascimento é obrigatória"))
                .andExpect(jsonPath("$.errors.genero").value("O gênero é obrigatório"));
        mvc.perform(json(put("/api/me"), """
                        {"nome":"Marina","email":"sem.nascimento@example.org","nascimento":"2999-01-01","genero":"OUTRO"}""")
                        .session(sessao))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.nascimento").value("A data de nascimento precisa ser antes de hoje"));
    }

    // Pedido (Quadro 5): o dia de hoje é o de São Paulo. Às 23h30 de 31/10 lá já é 01/11 em UTC.
    @Test
    void theBirthDateMustBeBeforeTodayInSaoPauloNotInTheServerZone() throws Exception {
        relogio.definir(Instant.parse("2026-11-01T02:30:00Z"));
        try {
            MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("fuso@example.org")));
            String corpo = "{\"nome\":\"Marina\",\"email\":\"fuso@example.org\",\"genero\":\"OUTRO\",\"nascimento\":\"%s\"}";

            mvc.perform(json(put("/api/me"), corpo.formatted("2026-10-31")).session(sessao))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors.nascimento").value("A data de nascimento precisa ser antes de hoje"));
            mvc.perform(json(put("/api/me"), corpo.formatted("2026-10-30")).session(sessao))
                    .andExpect(status().isOk());
        } finally {
            relogio.definir(Instant.now());
        }
    }
}
