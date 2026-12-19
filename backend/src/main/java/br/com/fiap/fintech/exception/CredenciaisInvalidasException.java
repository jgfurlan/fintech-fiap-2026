package br.com.fiap.fintech.exception;

/** E-mail ou senha errados, ou senha atual errada: a mensagem não diz qual dos dois. */
public class CredenciaisInvalidasException extends RuntimeException {
    public CredenciaisInvalidasException(String message) {
        super(message);
    }
}
