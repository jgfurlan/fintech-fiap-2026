#!/bin/bash
# Roda a cada subida (/container-entrypoint-startdb.d) até o schema ficar completo:
# se a primeira subida for interrompida depois de o banco estar preparado, a imagem não repete os scripts de initdb.d
# nem a criação do usuário.
# Sem exit: num bind mount sem bit de execução a imagem faz source deste arquivo.
# O V1 e o V2 não apagam tabelas; numa retomada, o que já existe falha e é ignorado, e a
# conferência no fim, por nome e tipo de cada objeto do V1 e pelo CPF opcional do V2, decide se ficou completo.
# As senhas entram pelo CONNECT no heredoc para não aparecer na lista de processos.
[ -f /opt/oracle/oradata/.fintech-schema-v2 ] || sqlplus -s -L /nolog <<SQL && touch /opt/oracle/oradata/.fintech-schema-v2 || echo "schema incompleto: o banco segue no ar, sem ficar healthy, para o conserto"
WHENEVER SQLERROR EXIT FAILURE
CONNECT / AS SYSDBA
ALTER SESSION SET CONTAINER = FREEPDB1;
CREATE USER IF NOT EXISTS ${APP_USER} IDENTIFIED BY "${APP_USER_PASSWORD}" DEFAULT TABLESPACE USERS QUOTA UNLIMITED ON USERS;
GRANT DB_DEVELOPER_ROLE TO ${APP_USER};
CONNECT ${APP_USER}/"${APP_USER_PASSWORD}"@//localhost:1521/FREEPDB1
WHENEVER SQLERROR CONTINUE
@/opt/fintech-db/V1__schema.sql
@/opt/fintech-db/V2__cadastro_sem_cpf.sql
WHENEVER SQLERROR EXIT FAILURE
DECLARE
  total NUMBER;
BEGIN
  SELECT COUNT(*) INTO total FROM user_objects WHERE (object_type, object_name) IN (
    ('TABLE', 'T_FIN_USUARIO'), ('TABLE', 'T_FIN_CATEGORIA'), ('TABLE', 'T_FIN_TRANSACAO'),
    ('SEQUENCE', 'SQ_FIN_USUARIO'), ('SEQUENCE', 'SQ_FIN_CATEGORIA'), ('SEQUENCE', 'SQ_FIN_TRANSACAO'),
    ('INDEX', 'IX_FIN_TRANSACAO_USUARIO'), ('INDEX', 'IX_FIN_TRANSACAO_CATEGORIA'));
  SELECT total + COUNT(*) INTO total FROM user_tab_columns
    WHERE table_name = 'T_FIN_USUARIO' AND column_name = 'NR_CPF' AND nullable = 'Y';
  IF total < 9 THEN
    RAISE_APPLICATION_ERROR(-20001, 'schema incompleto');
  END IF;
END;
/
EXIT
SQL
