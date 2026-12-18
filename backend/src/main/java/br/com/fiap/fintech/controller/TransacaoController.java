package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.DashboardSummaryDTO;
import br.com.fiap.fintech.dto.TransacaoCreateDTO;
import br.com.fiap.fintech.dto.TransacaoDTO;
import br.com.fiap.fintech.service.TransacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transacoes")
public class TransacaoController {

    private final TransacaoService transacaoService;

    public TransacaoController(TransacaoService transacaoService) {
        this.transacaoService = transacaoService;
    }

    @GetMapping
    public ResponseEntity<List<TransacaoDTO>> listarTodas() {
        List<TransacaoDTO> lista = transacaoService.listarTodas();
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransacaoDTO> buscarPorId(@PathVariable Long id) {
        TransacaoDTO transacao = transacaoService.buscarPorId(id);
        return ResponseEntity.status(HttpStatus.OK).body(transacao);
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<TransacaoDTO>> listarPorUsuario(@PathVariable Long usuarioId) {
        List<TransacaoDTO> lista = transacaoService.listarPorUsuario(usuarioId);
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @GetMapping("/dashboard/{usuarioId}")
    public ResponseEntity<DashboardSummaryDTO> obterResumo(@PathVariable Long usuarioId) {
        DashboardSummaryDTO resumo = transacaoService.obterResumo(usuarioId);
        return ResponseEntity.status(HttpStatus.OK).body(resumo);
    }

    @PostMapping
    public ResponseEntity<TransacaoDTO> criar(@Valid @RequestBody TransacaoCreateDTO dto) {
        TransacaoDTO criada = transacaoService.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransacaoDTO> atualizar(@PathVariable Long id, @Valid @RequestBody TransacaoCreateDTO dto) {
        TransacaoDTO atualizada = transacaoService.atualizar(id, dto);
        return ResponseEntity.status(HttpStatus.OK).body(atualizada);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        transacaoService.deletar(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
