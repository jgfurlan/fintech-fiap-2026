package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.Calendario;
import br.com.fiap.fintech.domain.Dinheiro;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.dto.GastoDTO;
import br.com.fiap.fintech.dto.PainelDTO;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.InvestimentoRepository;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.Map;

@Service
public class PainelService {

    private final UsuarioRepository usuarios;
    private final TransacaoRepository transacoes;
    private final InvestimentoRepository investimentos;
    private final Calendario calendario;

    public PainelService(UsuarioRepository usuarios, TransacaoRepository transacoes,
            InvestimentoRepository investimentos, Calendario calendario) {
        this.usuarios = usuarios;
        this.transacoes = transacoes;
        this.investimentos = investimentos;
        this.calendario = calendario;
    }

    @Transactional(readOnly = true)
    public PainelDTO doMes(Long usuarioId) {
        String nome = usuarios.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"))
                .getNome();
        YearMonth mes = calendario.mesAtual();

        BigDecimal recebimentos = Dinheiro.ZERO;
        BigDecimal gastos = Dinheiro.ZERO;
        Map<String, BigDecimal> porCategoria = new HashMap<>();
        for (Transacao t : transacoes.findByUsuarioIdAndDataGreaterThanEqualAndDataLessThan(usuarioId,
                mes.atDay(1).atStartOfDay(), mes.plusMonths(1).atDay(1).atStartOfDay())) {
            if (t.getTipo() == TipoTransacao.RECEITA) {
                recebimentos = recebimentos.add(t.getValor());
            } else {
                gastos = gastos.add(t.getValor());
                porCategoria.merge(t.getCategoria().getNome(), t.getValor(), BigDecimal::add);
            }
        }

        GastoDTO ultimoGasto = transacoes
                .findFirstByUsuarioIdAndTipoOrderByDataDescIdDesc(usuarioId, TipoTransacao.DESPESA)
                .map(GastoDTO::fromEntity)
                .orElse(null);

        return new PainelDTO(nome, recebimentos, gastos, recebimentos.subtract(gastos), ultimoGasto,
                Dinheiro.normalizar(investimentos.somarDoUsuario(usuarioId)), porCategoria);
    }
}
