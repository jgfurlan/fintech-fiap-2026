package br.com.fiap.fintech.security;

import org.springframework.stereotype.Component;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Hash de senha com PBKDF2WithHmacSHA256 do JDK. O valor guardado é
 * {@code v1$pbkdf2-sha256$<iterações>$<salt>$<hash>} (Base64 sem preenchimento): a versão e as
 * iterações vão junto para um parâmetro futuro não invalidar as senhas já guardadas.
 * Cabe nos 100 caracteres de DS_SENHA (90 no formato atual).
 */
@Component
public class SenhaHash {

    public static final int ITERACOES = 600_000;
    public static final int BYTES_DO_SALT = 16;
    static final int BYTES_DO_HASH = 32;
    private static final String VERSAO = "v1$pbkdf2-sha256$";
    // Um valor guardado só chega aqui vindo do banco; o teto evita que um valor adulterado
    // prenda a CPU numa verificação.
    private static final int MAXIMO_DE_ITERACOES = 5_000_000;

    private final SecureRandom aleatorio = new SecureRandom();
    private final Base64.Encoder codificador = Base64.getEncoder().withoutPadding();
    private final Base64.Decoder decodificador = Base64.getDecoder();

    public String gerar(String senha) {
        byte[] salt = new byte[BYTES_DO_SALT];
        aleatorio.nextBytes(salt);
        int iteracoes = iteracoes();
        byte[] hash = derivar(senha, salt, iteracoes, BYTES_DO_HASH);
        return VERSAO + iteracoes + "$" + codificador.encodeToString(salt) + "$" + codificador.encodeToString(hash);
    }

    /** Falso para qualquer valor guardado fora do formato, sem lançar. */
    public boolean confere(String senha, String guardado) {
        String[] partes = guardado == null ? new String[0] : guardado.split("\\$", -1);
        if (partes.length != 5 || !"v1".equals(partes[0]) || !"pbkdf2-sha256".equals(partes[1])) {
            return false;
        }
        try {
            int iteracoes = Integer.parseInt(partes[2]);
            byte[] salt = decodificador.decode(partes[3]);
            byte[] esperado = decodificador.decode(partes[4]);
            if (iteracoes < 1 || iteracoes > MAXIMO_DE_ITERACOES || salt.length != BYTES_DO_SALT
                    || esperado.length != BYTES_DO_HASH) {
                return false;
            }
            return MessageDigest.isEqual(esperado, derivar(senha, salt, iteracoes, esperado.length));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    /** Gasta o tempo de uma verificação, para o e-mail inexistente não responder mais rápido que a senha errada. */
    public void gastarTempo(String senha) {
        derivar(senha, new byte[BYTES_DO_SALT], iteracoes(), BYTES_DO_HASH);
    }

    // Só existe para o código de teste trocar o custo; em produção não há como mudá-lo por configuração.
    protected int iteracoes() {
        return ITERACOES;
    }

    private static byte[] derivar(String senha, byte[] salt, int iteracoes, int bytes) {
        char[] caracteres = senha.toCharArray();
        PBEKeySpec especificacao = new PBEKeySpec(caracteres, salt, iteracoes, bytes * 8);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(especificacao).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("PBKDF2WithHmacSHA256 indisponível neste JDK", e);
        } finally {
            especificacao.clearPassword();
            java.util.Arrays.fill(caracteres, '\0');
        }
    }
}
