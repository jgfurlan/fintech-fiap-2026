-- Dados sinteticos para desenvolvimento e demonstracao (UTF-8).
-- Rodar uma vez, depois de V1__schema.sql, num schema ainda sem dados.

-- ds_senha guarda o hash PBKDF2 (formato de SenhaHash), nunca a senha: admin123 e fiap2026.
INSERT INTO T_FIN_USUARIO (id_usuario, nm_usuario, ds_email, ds_senha, dt_cadastro)
VALUES (SQ_FIN_USUARIO.NEXTVAL, 'Administrador Fintech', 'admin@fintech.com', 'v1$pbkdf2-sha256$600000$pp2stPAyt+OTPlDOxa9/Qw$Mm6rGuggc49oUs2J8Qgs5ot2URbkT767Fh2mmvknfo4', TRUNC(CURRENT_DATE) - 60);
INSERT INTO T_FIN_USUARIO (id_usuario, nm_usuario, ds_email, ds_senha, dt_cadastro)
VALUES (SQ_FIN_USUARIO.NEXTVAL, 'Aluno Teste', 'aluno@example.com', 'v1$pbkdf2-sha256$600000$tA7s8xyQitp0o3s482G/8Q$68eOhoxM9z+wkfzU/y8Talk28iGwuhzmH42W/KCXkww', TRUNC(CURRENT_DATE) - 30);

INSERT INTO T_FIN_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_FIN_CATEGORIA.NEXTVAL, 'Salário ' || CHR(38) || ' Remuneração', 'Salário fixo, bônus e freelances', 'briefcase', NULL, 'RECEITA');
INSERT INTO T_FIN_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_FIN_CATEGORIA.NEXTVAL, 'Alimentação ' || CHR(38) || ' Mercado', 'Supermercado, restaurantes e delivery', 'shopping-cart', 1200.00, 'DESPESA');
INSERT INTO T_FIN_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_FIN_CATEGORIA.NEXTVAL, 'Moradia ' || CHR(38) || ' Contas', 'Aluguel, condomínio, luz e internet', 'home', 2500.00, 'DESPESA');
INSERT INTO T_FIN_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_FIN_CATEGORIA.NEXTVAL, 'Transporte', 'Combustível, transporte público e aplicativos', 'car', 600.00, 'DESPESA');
INSERT INTO T_FIN_CATEGORIA (id_categoria, nm_categoria, ds_categoria, ds_icone, vl_limite_mensal, tp_categoria)
VALUES (SQ_FIN_CATEGORIA.NEXTVAL, 'Lazer ' || CHR(38) || ' Cultura', 'Cinema, viagens, jogos e entretenimento', 'smile', 500.00, 'DESPESA');

INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Salário Mensal Tech Lead', 8500.00, TRUNC(CURRENT_DATE) - 5, 'RECEITA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Salário ' || CHR(38) || ' Remuneração'),
    'Depósito em conta corrente');
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Supermercado do Mês', 650.40, TRUNC(CURRENT_DATE) - 4, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Alimentação ' || CHR(38) || ' Mercado'),
    'Compras no Pão de Açúcar');
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Aluguel Apartamento', 2100.00, TRUNC(CURRENT_DATE) - 3, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Moradia ' || CHR(38) || ' Contas'),
    'Boleto QuintoAndar');
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Combustível Posto Shell', 180.00, TRUNC(CURRENT_DATE) - 2, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Transporte'),
    'Abastecimento semanal');
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria, ds_observacao)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Cinema com Pipoca', 75.00, TRUNC(CURRENT_DATE) - 1, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Lazer ' || CHR(38) || ' Cultura'),
    'Ingresso IMAX');

COMMIT;
