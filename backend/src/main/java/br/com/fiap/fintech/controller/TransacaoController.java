package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.DashboardSummaryDTO;
import br.com.fiap.fintech.dto.TransacaoCreateDTO;
import br.com.fiap.fintech.dto.TransacaoDTO;
import br.com.fiap.fintech.service.TransacaoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transacoes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Transações", description = "CRUD de transações financeiras (receitas e despesas)")
public class TransacaoController {

    private final TransacaoService transacaoService;

    @GetMapping
    @Operation(summary = "Listar todas as transações", description = "Retorna o histórico geral de transações do sistema")
    public ResponseEntity<List<TransacaoDTO>> listarTodas() {
        List<TransacaoDTO> lista = transacaoService.listarTodas();
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar transação por ID", description = "Retorna uma transação financeira específica")
    public ResponseEntity<TransacaoDTO> buscarPorId(@PathVariable Long id) {
        TransacaoDTO transacao = transacaoService.buscarPorId(id);
        return ResponseEntity.status(HttpStatus.OK).body(transacao);
    }

    @GetMapping("/usuario/{usuarioId}")
    @Operation(summary = "Listar transações por usuário", description = "Retorna todas as transações vinculadas ao usuário informado")
    public ResponseEntity<List<TransacaoDTO>> listarPorUsuario(@PathVariable Long usuarioId) {
        List<TransacaoDTO> lista = transacaoService.listarPorUsuario(usuarioId);
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @GetMapping("/dashboard/{usuarioId}")
    @Operation(summary = "Obter resumo do dashboard", description = "Calcula saldo atual, totais de receitas/despesas e métricas para o dashboard")
    public ResponseEntity<DashboardSummaryDTO> obterResumo(@PathVariable Long usuarioId) {
        DashboardSummaryDTO resumo = transacaoService.obterResumo(usuarioId);
        return ResponseEntity.status(HttpStatus.OK).body(resumo);
    }

    @PostMapping
    @Operation(summary = "Criar nova transação", description = "Cadastra uma nova receita ou despesa no sistema")
    public ResponseEntity<TransacaoDTO> criar(@Valid @RequestBody TransacaoCreateDTO dto) {
        TransacaoDTO criada = transacaoService.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar transação", description = "Atualiza uma transação existente")
    public ResponseEntity<TransacaoDTO> atualizar(@PathVariable Long id, @Valid @RequestBody TransacaoCreateDTO dto) {
        TransacaoDTO atualizada = transacaoService.atualizar(id, dto);
        return ResponseEntity.status(HttpStatus.OK).body(atualizada);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Deletar transação", description = "Remove uma transação pelo ID")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        transacaoService.deletar(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
