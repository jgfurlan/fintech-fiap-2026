package br.com.fiap.fintech.config;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.repository.CategoriaRepository;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final TransacaoRepository transacaoRepository;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            log.info("Iniciando carga de dados padrão (Seeds) para o Fintech...");

            // 1. Usuários
            Usuario admin = Usuario.builder()
                    .nome("Administrador Fintech")
                    .email("admin@fintech.com")
                    .senha("admin123")
                    .cpf("123.456.789-00")
                    .telefone("(11) 98765-4321")
                    .dataCadastro(LocalDate.now().minusMonths(2))
                    .build();

            Usuario aluno = Usuario.builder()
                    .nome("Aluno Teste")
                    .email("aluno@example.com")
                    .senha("fiap2026")
                    .cpf("000.000.000-00")
                    .telefone("(11) 90000-0000")
                    .dataCadastro(LocalDate.now().minusMonths(1))
                    .build();

            usuarioRepository.saveAll(Arrays.asList(admin, aluno));

            // 2. Categorias
            Categoria salario = Categoria.builder()
                    .nome("Salário & Remuneração")
                    .descricao("Salário fixo, bônus e freelances")
                    .icone("briefcase")
                    .tipo(TipoCategoria.RECEITA)
                    .build();

            Categoria alimentacao = Categoria.builder()
                    .nome("Alimentação & Mercado")
                    .descricao("Supermercado, restaurantes e delivery")
                    .icone("shopping-cart")
                    .limiteMensal(new BigDecimal("1200.00"))
                    .tipo(TipoCategoria.DESPESA)
                    .build();

            Categoria moradia = Categoria.builder()
                    .nome("Moradia & Contas")
                    .descricao("Aluguel, condomínio, luz e internet")
                    .icone("home")
                    .limiteMensal(new BigDecimal("2500.00"))
                    .tipo(TipoCategoria.DESPESA)
                    .build();

            Categoria transporte = Categoria.builder()
                    .nome("Transporte")
                    .descricao("Combustível, transporte público e aplicativos")
                    .icone("car")
                    .limiteMensal(new BigDecimal("600.00"))
                    .tipo(TipoCategoria.DESPESA)
                    .build();

            Categoria lazer = Categoria.builder()
                    .nome("Lazer & Cultura")
                    .descricao("Cinema, viagens, jogos e entretenimento")
                    .icone("smile")
                    .limiteMensal(new BigDecimal("500.00"))
                    .tipo(TipoCategoria.DESPESA)
                    .build();

            categoriaRepository.saveAll(Arrays.asList(salario, alimentacao, moradia, transporte, lazer));

            // 3. Transações
            Transacao t1 = Transacao.builder()
                    .descricao("Salário Mensal Tech Lead")
                    .valor(new BigDecimal("8500.00"))
                    .data(LocalDate.now().minusDays(5))
                    .tipo(TipoTransacao.RECEITA)
                    .usuario(admin)
                    .categoria(salario)
                    .observacao("Depósito em conta corrente")
                    .build();

            Transacao t2 = Transacao.builder()
                    .descricao("Supermercado do Mês")
                    .valor(new BigDecimal("650.40"))
                    .data(LocalDate.now().minusDays(4))
                    .tipo(TipoTransacao.DESPESA)
                    .usuario(admin)
                    .categoria(alimentacao)
                    .observacao("Compras no Pão de Açúcar")
                    .build();

            Transacao t3 = Transacao.builder()
                    .descricao("Aluguel Apartamento")
                    .valor(new BigDecimal("2100.00"))
                    .data(LocalDate.now().minusDays(3))
                    .tipo(TipoTransacao.DESPESA)
                    .usuario(admin)
                    .categoria(moradia)
                    .observacao("Boleto QuintoAndar")
                    .build();

            Transacao t4 = Transacao.builder()
                    .descricao("Combustível Posto Shell")
                    .valor(new BigDecimal("180.00"))
                    .data(LocalDate.now().minusDays(2))
                    .tipo(TipoTransacao.DESPESA)
                    .usuario(admin)
                    .categoria(transporte)
                    .observacao("Abastecimento semanal")
                    .build();

            Transacao t5 = Transacao.builder()
                    .descricao("Cinema com Pipoca")
                    .valor(new BigDecimal("75.00"))
                    .data(LocalDate.now().minusDays(1))
                    .tipo(TipoTransacao.DESPESA)
                    .usuario(admin)
                    .categoria(lazer)
                    .observacao("Ingresso IMAX")
                    .build();

            transacaoRepository.saveAll(Arrays.asList(t1, t2, t3, t4, t5));

            log.info("Carga de dados padrão concluída com sucesso! 2 usuários, 5 categorias, 5 transações.");
        }
    }
}
