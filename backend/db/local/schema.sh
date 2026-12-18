#!/bin/bash
# Roda a cada subida (/container-entrypoint-startdb.d) até o schema ficar completo:
# se a primeira subida for interrompida, a imagem não repete os scripts de initdb.d
# nem a criação do usuário.
# Sem exit: num bind mount sem bit de execução a imagem faz source deste arquivo.
# O V1 não apaga nada; numa retomada, o que já existe falha e é ignorado, e a
# contagem no fim (3 tabelas, 3 sequences, 2 índices) decide se ficou completo.
# As senhas entram pelo CONNECT no heredoc para não aparecer na lista de processos.
[ -f /opt/oracle/oradata/.fintech-schema ] || sqlplus -s -L /nolog <<SQL && touch /opt/oracle/oradata/.fintech-schema
WHENEVER SQLERROR EXIT FAILURE
CONNECT / AS SYSDBA
ALTER SESSION SET CONTAINER = FREEPDB1;
CREATE USER IF NOT EXISTS ${APP_USER} IDENTIFIED BY "${APP_USER_PASSWORD}" DEFAULT TABLESPACE USERS QUOTA UNLIMITED ON USERS;
GRANT DB_DEVELOPER_ROLE TO ${APP_USER};
CONNECT ${APP_USER}/"${APP_USER_PASSWORD}"@//localhost:1521/FREEPDB1
WHENEVER SQLERROR CONTINUE
@/opt/fintech-db/V1__schema.sql
WHENEVER SQLERROR EXIT FAILURE
DECLARE
  total NUMBER;
BEGIN
  SELECT COUNT(*) INTO total FROM user_objects WHERE REGEXP_LIKE(object_name, '^(T|SQ|IX)_FIN_');
  IF total < 8 THEN
    RAISE_APPLICATION_ERROR(-20001, 'schema incompleto');
  END IF;
END;
/
EXIT
SQL
