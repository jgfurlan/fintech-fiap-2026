#!/bin/bash
# Roda uma única vez, na criação do banco local (/container-entrypoint-initdb.d).
# A senha entra pelo CONNECT no heredoc para não aparecer na lista de processos.
sqlplus -s -L /nolog <<SQL && touch /opt/oracle/oradata/.fintech-schema
WHENEVER SQLERROR EXIT FAILURE
CONNECT ${APP_USER}/"${APP_USER_PASSWORD}"@//localhost:1521/FREEPDB1
@/opt/fintech-db/V1__schema.sql
EXIT
SQL
