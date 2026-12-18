package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.AlterarSenhaDTO;
import br.com.fiap.fintech.dto.AtualizarPerfilDTO;
import br.com.fiap.fintech.dto.UsuarioDTO;
import br.com.fiap.fintech.security.SessaoAtual;
import br.com.fiap.fintech.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final UsuarioService usuarioService;
    private final SessaoAtual sessao;

    public MeController(UsuarioService usuarioService, SessaoAtual sessao) {
        this.usuarioService = usuarioService;
        this.sessao = sessao;
    }

    @GetMapping
    public UsuarioDTO eu(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId) {
        return usuarioService.perfil(usuarioId);
    }

    @PutMapping
    public UsuarioDTO atualizar(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @Valid @RequestBody AtualizarPerfilDTO dto) {
        return usuarioService.atualizarPerfil(usuarioId, dto);
    }

    @PutMapping("/senha")
    public ResponseEntity<Void> alterarSenha(@RequestAttribute(SessaoAtual.USUARIO_ID) Long usuarioId,
            @Valid @RequestBody AlterarSenhaDTO dto, HttpServletRequest pedido) {
        usuarioService.alterarSenha(usuarioId, dto);
        sessao.encerrarOutrasSessoes(pedido, usuarioId);
        return ResponseEntity.noContent().build();
    }
}
