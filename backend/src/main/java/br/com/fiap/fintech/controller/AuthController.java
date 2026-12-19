package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.dto.CadastroDTO;
import br.com.fiap.fintech.dto.LoginRequestDTO;
import br.com.fiap.fintech.dto.RedefinirSenhaDTO;
import br.com.fiap.fintech.dto.RelembrarSenhaDTO;
import br.com.fiap.fintech.dto.UsuarioDTO;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.security.SessaoAtual;
import br.com.fiap.fintech.service.AutenticacaoService;
import br.com.fiap.fintech.service.RedefinicaoSenhaService;
import br.com.fiap.fintech.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** Rotas públicas (cadastro, login, relembrar senha) e o sair, que precisa de sessão. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;
    private final AutenticacaoService autenticacao;
    private final RedefinicaoSenhaService redefinicao;
    private final SessaoAtual sessao;

    public AuthController(UsuarioService usuarioService, AutenticacaoService autenticacao,
            RedefinicaoSenhaService redefinicao, SessaoAtual sessao) {
        this.usuarioService = usuarioService;
        this.autenticacao = autenticacao;
        this.redefinicao = redefinicao;
        this.sessao = sessao;
    }

    @PostMapping("/cadastro")
    public ResponseEntity<UsuarioDTO> cadastrar(@Valid @RequestBody CadastroDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.cadastrar(dto));
    }

    @PostMapping("/login")
    public UsuarioDTO entrar(@Valid @RequestBody LoginRequestDTO dto, HttpServletRequest pedido) {
        Usuario usuario = autenticacao.autenticar(dto);
        sessao.abrir(pedido, usuario.getId());
        return UsuarioDTO.fromEntity(usuario);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> sair(HttpServletRequest pedido) {
        sessao.encerrar(pedido);
        return ResponseEntity.noContent().build();
    }

    /** Sempre 202, com ou sem conta para o e-mail: quem pergunta não descobre quem tem cadastro. */
    @PostMapping("/senha/relembrar")
    public ResponseEntity<Void> relembrar(@Valid @RequestBody RelembrarSenhaDTO dto) {
        redefinicao.solicitar(dto.email());
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/senha/redefinir")
    public ResponseEntity<Void> redefinir(@Valid @RequestBody RedefinirSenhaDTO dto, HttpServletRequest pedido) {
        Long usuarioId = redefinicao.redefinir(dto);
        sessao.encerrarTodasAsSessoes(pedido, usuarioId);
        return ResponseEntity.noContent().build();
    }
}
