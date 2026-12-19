package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido: cadastro com regra de senha da Fase 2 em Bean Validation e senha guardada só como hash. */
class CadastroTest extends ControllerTest {

    private static String corpo(String nome, String email, String senha) {
        return "{\"nome\":\"%s\",\"email\":\"%s\",\"senha\":\"%s\"}".formatted(nome, email, senha);
    }

    @Test
    void createsTheAccountAndStoresOnlyAVersionedHash() throws Exception {
        mvc.perform(json(post("/api/auth/cadastro"), corpo("Rafael Lima", "Rafael.Lima@Example.org", "senha2026")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("rafael.lima@example.org"))
                .andExpect(jsonPath("$.senha").doesNotExist());

        Usuario gravado = usuarios.findByEmail("rafael.lima@example.org").orElseThrow();
        assertThat(gravado.getSenha()).startsWith("v1$pbkdf2-sha256$" + br.com.fiap.fintech.security.SenhaHashDeTeste.ITERACOES_DE_TESTE + "$").doesNotContain("senha2026");
    }

    @Test
    void aCommonPasswordIsRefusedWithItsOwnMessage() throws Exception {
        mvc.perform(json(post("/api/auth/cadastro"), corpo("Rafael Lima", "rafael.comum@example.org", "abc123")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.senha").value("Essa senha é muito comum. Escolha outra."));
        assertThat(usuarios.existsByEmail("rafael.comum@example.org")).isFalse();
    }

    @Test
    void weakPasswordsNameTheRule() throws Exception {
        for (String fraca : new String[] {"abc12", "abcdefgh", "12345678"}) {
            mvc.perform(json(post("/api/auth/cadastro"), corpo("Rafael Lima", "rafael.fraca@example.org", fraca)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors.senha")
                            .value("A senha deve ter de 6 a 128 caracteres, com letras e números"));
        }
        assertThat(usuarios.existsByEmail("rafael.fraca@example.org")).isFalse();
    }

    @Test
    void takenEmailIsRefusedWithoutConfirmingItExists() throws Exception {
        usuarios.save(br.com.fiap.fintech.Dados.usuario("ja.existe@example.org"));

        mvc.perform(json(post("/api/auth/cadastro"), corpo("Outra Pessoa", "ja.existe@example.org", "senha2026")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.not(
                        org.hamcrest.Matchers.containsString("ja.existe@example.org"))));
    }
}
