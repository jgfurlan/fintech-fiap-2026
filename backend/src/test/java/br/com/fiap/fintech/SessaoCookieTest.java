package br.com.fiap.fintech;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Pedido: sessão por HttpSession com cookie HttpOnly e SameSite=Lax; Secure só fora de localhost. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class SessaoCookieTest extends SessaoCookieBase {

    @Test
    void sessionCookieIsHttpOnlyAndLaxAndNotSecureOnLocalhost() throws Exception {
        List<String> cookies = cookiesDoLogin("http://localhost:5173");

        assertThat(cookies).singleElement().satisfies(cookie -> {
            assertThat(cookie).startsWith("FINTECH_SESSAO=");
            assertThat(cookie).containsIgnoringCase("HttpOnly").contains("SameSite=Lax").doesNotContain("Secure");
        });
    }
}
