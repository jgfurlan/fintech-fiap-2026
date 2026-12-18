#!/bin/bash
# A imagem vem com SGA de 1,5 GB e PGA de 512 MB, o que estoura uma VM de 2 GB
# (o Oracle é morto por falta de memória e sai com ORA-03113). Antes da primeira
# subida, ainda sem instância, reduz os dois no spfile que veio na imagem.
set -e
if [ ! -e /opt/oracle/oradata/dbconfig/FREE ]; then
  sqlplus -s -L / as sysdba <<SQL
WHENEVER SQLERROR EXIT FAILURE
CREATE PFILE='/tmp/initFREE.ora' FROM SPFILE;
EXIT
SQL
  sed -i -E '/\.(sga_target|pga_aggregate_target)=/d' /tmp/initFREE.ora
  printf '*.sga_target=768M\n*.pga_aggregate_target=256M\n' >> /tmp/initFREE.ora
  sqlplus -s -L / as sysdba <<SQL
WHENEVER SQLERROR EXIT FAILURE
CREATE SPFILE FROM PFILE='/tmp/initFREE.ora';
EXIT
SQL
fi
# SYS e SYSTEM ganham uma senha própria, que ninguém lê: a da aplicação não pode ter
# privilégio de administrador. A imagem só usa a variável na primeira subida e não a imprime.
export ORACLE_PASSWORD="Adm$(tr -dc A-Za-z0-9 </dev/urandom | head -c 24)"
exec container-entrypoint.sh
