package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.Dinheiro;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.DashboardSummaryDTO;
import br.com.fiap.fintech.dto.TransacaoCreateDTO;
import br.com.fiap.fintech.dto.TransacaoDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.CategoriaRepository;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TransacaoService {

    private final TransacaoRepository transacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;

    public TransacaoService(TransacaoRepository transacaoRepository, UsuarioRepository usuarioRepository, CategoriaRepository categoriaRepository) {
        this.transacaoRepository = transacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<TransacaoDTO> listar(Long usuarioId) {
        return transacaoRepository.findByUsuarioIdOrderByDataDesc(usuarioId).stream()
                .map(TransacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TransacaoDTO buscar(Long usuarioId, Long id) {
        return TransacaoDTO.fromEntity(daUsuario(usuarioId, id));
    }

    @Transactional
    public TransacaoDTO criar(Long usuarioId, TransacaoCreateDTO dto) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        Categoria categoria = categoria(dto.categoriaId());
        exigirValorPositivo(dto.valor());

        Transacao transacao = new Transacao(dto.descricao(), dto.valor(),
                dto.data() != null ? dto.data() : LocalDate.now(),
                dto.tipo(), usuario, categoria, dto.observacao());
        return TransacaoDTO.fromEntity(transacaoRepository.save(transacao));
    }

    @Transactional
    public TransacaoDTO atualizar(Long usuarioId, Long id, TransacaoCreateDTO dto) {
        Transacao transacao = daUsuario(usuarioId, id);
        Categoria categoria = categoria(dto.categoriaId());
        exigirValorPositivo(dto.valor());

        transacao.setDescricao(dto.descricao());
        transacao.setValor(dto.valor());
        if (dto.data() != null) {
            transacao.setData(dto.data());
        }
        transacao.setTipo(dto.tipo());
        transacao.setCategoria(categoria);
        transacao.setObservacao(dto.observacao());
        return TransacaoDTO.fromEntity(transacaoRepository.save(transacao));
    }

    @Transactional
    public void deletar(Long usuarioId, Long id) {
        transacaoRepository.delete(daUsuario(usuarioId, id));
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDTO obterResumo(Long usuarioId) {
        List<Transacao> transacoes = transacaoRepository.findByUsuarioIdOrderByDataDesc(usuarioId);

        BigDecimal totalReceitas = Dinheiro.ZERO;
        BigDecimal totalDespesas = Dinheiro.ZERO;
        Map<String, BigDecimal> despesasPorCategoria = new HashMap<>();

        for (Transacao t : transacoes) {
            if (t.getTipo() == TipoTransacao.RECEITA) {
                totalReceitas = totalReceitas.add(t.getValor());
            } else if (t.getTipo() == TipoTransacao.DESPESA) {
                totalDespesas = totalDespesas.add(t.getValor());
                despesasPorCategoria.merge(t.getCategoria().getNome(), t.getValor(), BigDecimal::add);
            }
        }

        BigDecimal saldoAtual = totalReceitas.subtract(totalDespesas);

        List<TransacaoDTO> ultimas = transacoes.stream()
                .limit(5)
                .map(TransacaoDTO::fromEntity)
                .collect(Collectors.toList());

        return new DashboardSummaryDTO(saldoAtual, totalReceitas, totalDespesas, transacoes.size(),
                ultimas, despesasPorCategoria);
    }

    /** A transação de outro usuário responde igual a uma que não existe: o 404 não confirma o id. */
    private Transacao daUsuario(Long usuarioId, Long id) {
        return transacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada"));
    }

    private Categoria categoria(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + id));
    }

    private static void exigirValorPositivo(BigDecimal valor) {
        if (Dinheiro.normalizar(valor).compareTo(Dinheiro.ZERO) <= 0) {
            throw new BusinessException("O valor da transação deve ser positivo e maior que zero");
        }
    }
}
