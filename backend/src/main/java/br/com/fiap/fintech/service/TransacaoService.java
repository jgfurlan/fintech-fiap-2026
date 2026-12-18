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
    public List<TransacaoDTO> listarTodas() {
        return transacaoRepository.findAll().stream()
                .map(TransacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TransacaoDTO> listarPorUsuario(Long usuarioId) {
        if (!usuarioRepository.existsById(usuarioId)) {
            throw new ResourceNotFoundException("Usuário não encontrado com ID: " + usuarioId);
        }
        return transacaoRepository.findByUsuarioIdOrderByDataDesc(usuarioId).stream()
                .map(TransacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TransacaoDTO buscarPorId(Long id) {
        Transacao transacao = transacaoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada com ID: " + id));
        return TransacaoDTO.fromEntity(transacao);
    }

    @Transactional
    public TransacaoDTO criar(TransacaoCreateDTO dto) {
        Usuario usuario = usuarioRepository.findById(dto.usuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + dto.usuarioId()));

        Categoria categoria = categoriaRepository.findById(dto.categoriaId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + dto.categoriaId()));

        exigirValorPositivo(dto.valor());

        Transacao transacao = new Transacao(dto.descricao(), dto.valor(),
                dto.data() != null ? dto.data() : LocalDate.now(),
                dto.tipo(), usuario, categoria, dto.observacao());

        Transacao salva = transacaoRepository.save(transacao);
        return TransacaoDTO.fromEntity(salva);
    }

    @Transactional
    public TransacaoDTO atualizar(Long id, TransacaoCreateDTO dto) {
        Transacao transacao = transacaoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada com ID: " + id));

        Usuario usuario = usuarioRepository.findById(dto.usuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + dto.usuarioId()));

        Categoria categoria = categoriaRepository.findById(dto.categoriaId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + dto.categoriaId()));

        exigirValorPositivo(dto.valor());

        transacao.setDescricao(dto.descricao());
        transacao.setValor(dto.valor());
        if (dto.data() != null) {
            transacao.setData(dto.data());
        }
        transacao.setTipo(dto.tipo());
        transacao.setUsuario(usuario);
        transacao.setCategoria(categoria);
        transacao.setObservacao(dto.observacao());

        Transacao atualizada = transacaoRepository.save(transacao);
        return TransacaoDTO.fromEntity(atualizada);
    }

    @Transactional
    public void deletar(Long id) {
        if (!transacaoRepository.existsById(id)) {
            throw new ResourceNotFoundException("Transação não encontrada com ID: " + id);
        }
        transacaoRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDTO obterResumo(Long usuarioId) {
        List<Transacao> transacoes = (usuarioId != null)
                ? transacaoRepository.findByUsuarioIdOrderByDataDesc(usuarioId)
                : transacaoRepository.findAll();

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

    private static void exigirValorPositivo(BigDecimal valor) {
        if (Dinheiro.normalizar(valor).compareTo(Dinheiro.ZERO) <= 0) {
            throw new BusinessException("O valor da transação deve ser positivo e maior que zero");
        }
    }
}
