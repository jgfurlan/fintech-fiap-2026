-- Dados sinteticos para desenvolvimento e demonstracao (UTF-8).
-- Rodar uma vez, depois do V1, V2 e V3, num schema ainda sem dados.
-- As datas são relativas a hoje em São Paulo; os lançamentos "deste mês" nunca caem no mês anterior.

-- ds_senha guarda o hash PBKDF2 (formato de SenhaHash), nunca a senha: admin123 e fiap2026.
INSERT INTO T_FIN_USUARIO (id_usuario, nm_usuario, ds_email, ds_senha, dt_cadastro, dt_nascimento, ds_genero)
VALUES (SQ_FIN_USUARIO.NEXTVAL, 'Administrador Fintech', 'admin@fintech.com', 'v1$pbkdf2-sha256$600000$pp2stPAyt+OTPlDOxa9/Qw$Mm6rGuggc49oUs2J8Qgs5ot2URbkT767Fh2mmvknfo4', TRUNC(CURRENT_DATE) - 60, DATE '1990-05-14', 'NAO_INFORMADO');
INSERT INTO T_FIN_USUARIO (id_usuario, nm_usuario, ds_email, ds_senha, dt_cadastro, dt_nascimento, ds_genero)
VALUES (SQ_FIN_USUARIO.NEXTVAL, 'Aluno Teste', 'aluno@example.com', 'v1$pbkdf2-sha256$600000$tA7s8xyQitp0o3s482G/8Q$68eOhoxM9z+wkfzU/y8Talk28iGwuhzmH42W/KCXkww', TRUNC(CURRENT_DATE) - 30, DATE '2001-09-03', 'FEMININO');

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

INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Salário mensal', 8500.00, GREATEST(TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 5, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE), 'MM')), 'RECEITA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    NULL);
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Salário do mês anterior', 8500.00, ADD_MONTHS(TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE), 'MM'), -1) + 4, 'RECEITA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    NULL);
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Conta de luz', 320.00, ADD_MONTHS(TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE), 'MM'), -1) + 9 + INTERVAL '09:20' HOUR TO MINUTE, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Moradia ' || CHR(38) || ' Contas'));
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Supermercado do mês', 650.40, GREATEST(TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 4, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE), 'MM')) + INTERVAL '10:15' HOUR TO MINUTE, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Alimentação ' || CHR(38) || ' Mercado'));
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Aluguel do apartamento', 2100.00, GREATEST(TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 3, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE), 'MM')) + INTERVAL '11:00' HOUR TO MINUTE, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Moradia ' || CHR(38) || ' Contas'));
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Combustível', 180.00, GREATEST(TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 2, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE), 'MM')) + INTERVAL '12:30' HOUR TO MINUTE, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Transporte'));
INSERT INTO T_FIN_TRANSACAO (id_transacao, ds_transacao, vl_transacao, dt_transacao, tp_transacao, id_usuario, id_categoria)
VALUES (SQ_FIN_TRANSACAO.NEXTVAL, 'Cinema com pipoca', 75.00, GREATEST(TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 1, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE), 'MM')) + INTERVAL '19:40' HOUR TO MINUTE, 'DESPESA',
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'),
    (SELECT id_categoria FROM T_FIN_CATEGORIA WHERE nm_categoria = 'Lazer ' || CHR(38) || ' Cultura'));
INSERT INTO T_FIN_INVESTIMENTO (id_investimento, tp_investimento, nm_investimento, nm_instituicao, vl_investimento, dt_investimento, dt_vencimento, id_usuario)
VALUES (SQ_FIN_INVESTIMENTO.NEXTVAL, 'CDB', 'CDB liquidez diária', 'Banco Exemplo', 5000.00, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 90, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) + 640,
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'));
INSERT INTO T_FIN_INVESTIMENTO (id_investimento, tp_investimento, nm_investimento, nm_instituicao, vl_investimento, dt_investimento, dt_vencimento, id_usuario)
VALUES (SQ_FIN_INVESTIMENTO.NEXTVAL, 'TESOURO', 'Tesouro Selic', 'Corretora Exemplo', 3000.00, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 75, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) + 900,
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'));
INSERT INTO T_FIN_INVESTIMENTO (id_investimento, tp_investimento, nm_investimento, nm_instituicao, vl_investimento, dt_investimento, dt_vencimento, id_usuario)
VALUES (SQ_FIN_INVESTIMENTO.NEXTVAL, 'POUPANCA', 'Reserva na poupança', 'Banco Exemplo', 1500.00, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 60, NULL,
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'));
INSERT INTO T_FIN_INVESTIMENTO (id_investimento, tp_investimento, nm_investimento, nm_instituicao, vl_investimento, dt_investimento, dt_vencimento, id_usuario)
VALUES (SQ_FIN_INVESTIMENTO.NEXTVAL, 'FIIS', 'Fundo imobiliário', 'Corretora Exemplo', 2200.00, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 40, NULL,
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'));
INSERT INTO T_FIN_INVESTIMENTO (id_investimento, tp_investimento, nm_investimento, nm_instituicao, vl_investimento, dt_investimento, dt_vencimento, id_usuario)
VALUES (SQ_FIN_INVESTIMENTO.NEXTVAL, 'ACOES', 'Carteira de ações', 'Corretora Exemplo', 1800.00, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) - 20, NULL,
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'));
INSERT INTO T_FIN_OBJETIVO (id_objetivo, nm_objetivo, ds_objetivo, vl_necessario, dt_alvo, id_usuario)
VALUES (SQ_FIN_OBJETIVO.NEXTVAL, 'Reserva de emergência', 'Seis meses de despesas', 18000.00, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) + 300,
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'));
INSERT INTO T_FIN_OBJETIVO (id_objetivo, nm_objetivo, ds_objetivo, vl_necessario, dt_alvo, id_usuario)
VALUES (SQ_FIN_OBJETIVO.NEXTVAL, 'Viagem de férias', NULL, 6500.00, TRUNC(CAST(SYSTIMESTAMP AT TIME ZONE 'America/Sao_Paulo' AS DATE)) + 180,
    (SELECT id_usuario FROM T_FIN_USUARIO WHERE ds_email = 'admin@fintech.com'));

COMMIT;
