package br.com.fiap.fintech;

import br.com.fiap.fintech.repository.UsuarioRepository;
import org.junit.jupiter.api.AfterEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Servidor de verdade: o MockMvc não emite Set-Cookie. */
abstract class SessaoCookieBase {

    @LocalServerPort
    int porta;

    @Autowired
    private UsuarioRepository usuarios;

    @AfterEach
    void limpar() {
        usuarios.findByEmail("cookie@example.org").ifPresent(usuarios::delete);
    }

    List<String> cookiesDoLogin(String origem) throws Exception {
        usuarios.save(Dados.usuario("cookie@example.org"));
        HttpResponse<String> resposta = HttpClient.newHttpClient().send(
                HttpRequest.newBuilder(URI.create("http://localhost:" + porta + "/api/auth/login"))
                        .header("Origin", origem)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(
                                "{\"email\":\"cookie@example.org\",\"senha\":\"senha2026\"}"))
                        .build(),
                HttpResponse.BodyHandlers.ofString());
        assertThat(resposta.statusCode()).isEqualTo(200);
        return resposta.headers().allValues("Set-Cookie");
    }
}
