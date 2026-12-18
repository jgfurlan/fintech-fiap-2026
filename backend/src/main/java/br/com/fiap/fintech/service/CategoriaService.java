package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.dto.CategoriaCreateDTO;
import br.com.fiap.fintech.dto.CategoriaDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaDTO> listarTodas() {
        return categoriaRepository.findAll().stream()
                .map(CategoriaDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CategoriaDTO> listarPorTipo(TipoCategoria tipo) {
        return categoriaRepository.findByTipo(tipo).stream()
                .map(CategoriaDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CategoriaDTO buscarPorId(Long id) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + id));
        return CategoriaDTO.fromEntity(categoria);
    }

    @Transactional
    public CategoriaDTO criar(CategoriaCreateDTO dto) {
        if (categoriaRepository.existsByNomeIgnoreCase(dto.nome())) {
            throw new BusinessException("Já existe uma categoria cadastrada com o nome: " + dto.nome());
        }

        Categoria categoria = new Categoria(dto.nome(), dto.descricao(),
                dto.icone() != null ? dto.icone() : "tag", dto.limiteMensal(), dto.tipo());

        Categoria salva = categoriaRepository.save(categoria);
        return CategoriaDTO.fromEntity(salva);
    }

    @Transactional
    public CategoriaDTO atualizar(Long id, CategoriaCreateDTO dto) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada com ID: " + id));

        if (!categoria.getNome().equalsIgnoreCase(dto.nome()) && categoriaRepository.existsByNomeIgnoreCase(dto.nome())) {
            throw new BusinessException("Já existe outra categoria com o nome: " + dto.nome());
        }

        categoria.setNome(dto.nome());
        categoria.setDescricao(dto.descricao());
        if (dto.icone() != null) {
            categoria.setIcone(dto.icone());
        }
        categoria.setLimiteMensal(dto.limiteMensal());
        categoria.setTipo(dto.tipo());

        Categoria atualizada = categoriaRepository.save(categoria);
        return CategoriaDTO.fromEntity(atualizada);
    }

    @Transactional
    public void deletar(Long id) {
        if (!categoriaRepository.existsById(id)) {
            throw new ResourceNotFoundException("Categoria não encontrada com ID: " + id);
        }
        categoriaRepository.deleteById(id);
    }
}
