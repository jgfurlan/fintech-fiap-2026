package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido: ver e alterar dados do próprio cadastro. */
class PerfilTest extends ControllerTest {

    @Test
    void updatesNameAndEmailOfTheSessionUser() throws Exception {
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("perfil@example.org")));

        mvc.perform(json(put("/api/me"), "{\"nome\":\"Marina S. Lima\",\"email\":\"Perfil.Novo@example.org\"}")
                        .session(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Marina S. Lima"))
                .andExpect(jsonPath("$.email").value("perfil.novo@example.org"));
        mvc.perform(get("/api/me").session(sessao)).andExpect(jsonPath("$.nome").value("Marina S. Lima"));
    }

    @Test
    void anEmailOfAnotherAccountIsRefused() throws Exception {
        usuarios.save(Dados.usuario("ocupado@example.org"));
        MockHttpSession sessao = entrar(usuarios.save(Dados.usuario("quer.trocar@example.org")));

        mvc.perform(json(put("/api/me"), "{\"nome\":\"Marina Souza\",\"email\":\"ocupado@example.org\"}")
                        .session(sessao))
                .andExpect(status().isConflict());
    }
}
