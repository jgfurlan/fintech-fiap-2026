package br.com.fiap.fintech.security;

import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

/**
 * Só nos testes de Spring: o CI roda o Oracle numa VM emulada de 2 CPUs, onde centenas de hashes de 600.000
 * iterações disputam CPU com o banco. SenhaHashTest continua provando os 600.000 do SenhaHash de produção.
 */
@Component
@Primary
public class SenhaHashDeTeste extends SenhaHash {

    public static final int ITERACOES_DE_TESTE = 1_000;

    @Override
    protected int iteracoes() {
        return ITERACOES_DE_TESTE;
    }
}
