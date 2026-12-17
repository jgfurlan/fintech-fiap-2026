package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.dto.CategoriaCreateDTO;
import br.com.fiap.fintech.dto.CategoriaDTO;
import br.com.fiap.fintech.service.CategoriaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Categorias", description = "CRUD e categorização financeira (despesas/receitas)")
public class CategoriaController {

    private final CategoriaService categoriaService;

    @GetMapping
    @Operation(summary = "Listar todas as categorias", description = "Retorna todas as categorias financeiras")
    public ResponseEntity<List<CategoriaDTO>> listarTodas() {
        List<CategoriaDTO> lista = categoriaService.listarTodas();
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar categoria por ID", description = "Retorna uma categoria específica pelo seu identificador")
    public ResponseEntity<CategoriaDTO> buscarPorId(@PathVariable Long id) {
        CategoriaDTO categoria = categoriaService.buscarPorId(id);
        return ResponseEntity.status(HttpStatus.OK).body(categoria);
    }

    @GetMapping("/tipo/{tipo}")
    @Operation(summary = "Filtrar categorias por tipo", description = "Retorna categorias do tipo especificado (RECEITA, DESPESA, AMBOS)")
    public ResponseEntity<List<CategoriaDTO>> listarPorTipo(@PathVariable TipoCategoria tipo) {
        List<CategoriaDTO> lista = categoriaService.listarPorTipo(tipo);
        return ResponseEntity.status(HttpStatus.OK).body(lista);
    }

    @PostMapping
    @Operation(summary = "Criar nova categoria", description = "Cadastra uma nova categoria no sistema")
    public ResponseEntity<CategoriaDTO> criar(@Valid @RequestBody CategoriaCreateDTO dto) {
        CategoriaDTO criada = categoriaService.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar categoria", description = "Atualiza os dados de uma categoria existente")
    public ResponseEntity<CategoriaDTO> atualizar(@PathVariable Long id, @Valid @RequestBody CategoriaCreateDTO dto) {
        CategoriaDTO atualizada = categoriaService.atualizar(id, dto);
        return ResponseEntity.status(HttpStatus.OK).body(atualizada);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Deletar categoria", description = "Remove uma categoria pelo ID")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        categoriaService.deletar(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
