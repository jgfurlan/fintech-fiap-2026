package br.com.fiap.fintech.domain.model;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "T_FIN_USUARIO")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_usuario")
    @SequenceGenerator(name = "sq_usuario", sequenceName = "SQ_FIN_USUARIO", allocationSize = 1)
    @Column(name = "id_usuario")
    private Long id;

    @Column(name = "nm_usuario", nullable = false, length = 100)
    private String nome;

    @Column(name = "ds_email", nullable = false, unique = true, length = 120)
    private String email;

    /** Hash PBKDF2 em formato versionado (veja SenhaHash); nunca a senha. */
    @Column(name = "ds_senha", nullable = false, length = 100)
    private String senha;

    @Column(name = "dt_cadastro", nullable = false)
    private LocalDate dataCadastro;

    // Só o Perfil preenche os dois; o cadastro pede o mínimo.
    @Column(name = "dt_nascimento")
    private LocalDate nascimento;

    @Enumerated(EnumType.STRING)
    @Column(name = "ds_genero", length = 20)
    private Genero genero;

    protected Usuario() {
    }

    public Usuario(String nome, String email, String senhaHash, LocalDate dataCadastro) {
        setNome(nome);
        setEmail(email);
        setSenha(senhaHash);
        setDataCadastro(dataCadastro);
    }

    @PrePersist
    void preencherDataCadastro() {
        if (this.dataCadastro == null) {
            this.dataCadastro = LocalDate.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSenha() {
        return senha;
    }

    public void setSenha(String senha) {
        this.senha = senha;
    }

    public LocalDate getDataCadastro() {
        return dataCadastro;
    }

    public void setDataCadastro(LocalDate dataCadastro) {
        this.dataCadastro = dataCadastro;
    }

    public LocalDate getNascimento() {
        return nascimento;
    }

    public void setNascimento(LocalDate nascimento) {
        this.nascimento = nascimento;
    }

    public Genero getGenero() {
        return genero;
    }

    public void setGenero(Genero genero) {
        this.genero = genero;
    }
}
