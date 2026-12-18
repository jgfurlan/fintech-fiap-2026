package br.com.fiap.fintech.exception;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.context.request.ServletWebRequest;

import java.sql.SQLException;

import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(OutputCaptureExtension.class)
class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();
    private final ServletWebRequest request =
            new ServletWebRequest(new MockHttpServletRequest("POST", "/api/usuarios"));

    // Mensagem real do Oracle Database Free para e-mail repetido.
    private final DataIntegrityViolationException repetido = new DataIntegrityViolationException("could not execute",
            new SQLException("ORA-03301: a linha com valores de coluna (DS_EMAIL:'marina.souza@example.org') já existe",
                    "23000", 1));

    @Test
    void conflictIsLoggedByCodeWithoutColumnValues(CapturedOutput log) {
        handler.conflito(repetido, request);

        assertThat(log).contains("ORA-00001", "/api/usuarios").doesNotContain("marina.souza@example.org");
    }

    @Test
    void unexpectedDatabaseErrorIsLoggedByCodeWithoutColumnValues(CapturedOutput log) {
        handler.inesperado(repetido, request);

        assertThat(log).contains("ORA-00001").doesNotContain("marina.souza@example.org");
    }
}
