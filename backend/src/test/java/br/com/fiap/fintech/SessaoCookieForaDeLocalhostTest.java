package br.com.fiap.fintech;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Pedido: cookie de sessão Secure quando o front não está em localhost. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "fintech.origem-do-front=https://app.exemplo.org")
class SessaoCookieForaDeLocalhostTest extends SessaoCookieBase {

    @Test
    void sessionCookieIsSecureWhenTheFrontIsNotOnLocalhost() throws Exception {
        List<String> cookies = cookiesDoLogin("https://app.exemplo.org");

        assertThat(cookies).singleElement().satisfies(cookie ->
                assertThat(cookie).containsIgnoringCase("HttpOnly").contains("SameSite=Lax").contains("Secure"));
    }
}
