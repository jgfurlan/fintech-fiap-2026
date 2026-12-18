-- Schema da Fintech em Oracle. Somente cria objetos: nada aqui apaga dados.
-- O prefixo T_FIN_ (e SQ_FIN_, PK_FIN_, ...) isola estes objetos das tabelas TB_*
-- que o mesmo schema pode ter; nomes de constraint sao unicos por schema no Oracle.

CREATE SEQUENCE SQ_FIN_USUARIO START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SQ_FIN_CATEGORIA START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SQ_FIN_TRANSACAO START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

CREATE TABLE T_FIN_USUARIO (
    id_usuario   NUMBER(19)          NOT NULL,
    nm_usuario   VARCHAR2(100 CHAR)  NOT NULL,
    ds_email     VARCHAR2(120 CHAR)  NOT NULL,
    ds_senha     VARCHAR2(100 CHAR)  NOT NULL,
    nr_cpf       VARCHAR2(14 CHAR)   NOT NULL,
    nr_telefone  VARCHAR2(20 CHAR),
    dt_cadastro  DATE                NOT NULL,
    CONSTRAINT PK_FIN_USUARIO PRIMARY KEY (id_usuario),
    CONSTRAINT UN_FIN_USUARIO_EMAIL UNIQUE (ds_email),
    CONSTRAINT UN_FIN_USUARIO_CPF UNIQUE (nr_cpf)
);

CREATE TABLE T_FIN_CATEGORIA (
    id_categoria     NUMBER(19)          NOT NULL,
    nm_categoria     VARCHAR2(60 CHAR)   NOT NULL,
    ds_categoria     VARCHAR2(255 CHAR),
    ds_icone         VARCHAR2(50 CHAR),
    vl_limite_mensal NUMBER(15,2),
    tp_categoria     VARCHAR2(20 CHAR)   NOT NULL,
    CONSTRAINT PK_FIN_CATEGORIA PRIMARY KEY (id_categoria),
    CONSTRAINT CK_FIN_CATEGORIA_TIPO CHECK (tp_categoria IN ('RECEITA', 'DESPESA', 'AMBOS'))
);

CREATE TABLE T_FIN_TRANSACAO (
    id_transacao   NUMBER(19)          NOT NULL,
    ds_transacao   VARCHAR2(150 CHAR)  NOT NULL,
    vl_transacao   NUMBER(15,2)        NOT NULL,
    dt_transacao   DATE                NOT NULL,
    tp_transacao   VARCHAR2(20 CHAR)   NOT NULL,
    id_usuario     NUMBER(19)          NOT NULL,
    id_categoria   NUMBER(19)          NOT NULL,
    ds_observacao  VARCHAR2(255 CHAR),
    CONSTRAINT PK_FIN_TRANSACAO PRIMARY KEY (id_transacao),
    CONSTRAINT FK_FIN_TRANSACAO_USUARIO FOREIGN KEY (id_usuario)
        REFERENCES T_FIN_USUARIO (id_usuario) ON DELETE CASCADE,
    CONSTRAINT FK_FIN_TRANSACAO_CATEGORIA FOREIGN KEY (id_categoria)
        REFERENCES T_FIN_CATEGORIA (id_categoria),
    CONSTRAINT CK_FIN_TRANSACAO_TIPO CHECK (tp_transacao IN ('RECEITA', 'DESPESA'))
);

-- Sem indice na chave estrangeira, o Oracle trava a tabela filha ao excluir o pai.
CREATE INDEX IX_FIN_TRANSACAO_USUARIO ON T_FIN_TRANSACAO (id_usuario);
CREATE INDEX IX_FIN_TRANSACAO_CATEGORIA ON T_FIN_TRANSACAO (id_categoria);
