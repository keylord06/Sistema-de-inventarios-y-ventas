#!/bin/sh
# ==========================================================================
#  Entrypoint de la capa de DATOS
#  - Ajusta el puerto de Apache a $PORT
#  - Lee la contrasena de BD desde DB_PASSW o desde DB_PASSWORD_FILE (secret)
#  - Escribe el certificado CA de la BD (Aiven, Azure...) a un archivo propio,
#    en vez de depender de un archivo montado por el hosting (evita problemas
#    de permisos de lectura para el usuario que corre PHP)
#  - Genera /var/www/html/.env
#    (asi los secretos no quedan dentro de la imagen ni en el repositorio)
# ==========================================================================
set -e

PORT="${PORT:-80}"
sed -ri "s/^Listen [0-9]+/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-enabled/000-default.conf

if [ -z "$DB_PASSW" ] && [ -n "$DB_PASSWORD_FILE" ] && [ -f "$DB_PASSWORD_FILE" ]; then
    DB_PASSW="$(tr -d '\r\n' < "$DB_PASSWORD_FILE")"
fi
DB_PASSW="$(printf '%s' "$DB_PASSW" | tr -d '\r\n')"

# Certificado CA del proveedor de BD (Aiven, Azure...):
#  DB_SSL_CA      -> ruta a un archivo .pem ya montado (si el hosting lo permite leer)
#  DB_SSL_CA_PEM  -> contenido PEM directo en la variable
#  DB_SSL_CA_B64  -> contenido PEM en base64 (evita problemas con saltos de linea)
CA_FILE=/usr/local/share/db-ca.pem
if [ -n "$DB_SSL_CA_B64" ]; then
    printf '%s' "$DB_SSL_CA_B64" | tr -d '\r\n ' | base64 -d > "$CA_FILE"
    DB_SSL_CA="$CA_FILE"
    DB_SSL="${DB_SSL:-true}"
elif [ -n "$DB_SSL_CA_PEM" ]; then
    printf '%s\n' "$DB_SSL_CA_PEM" | tr -d '\r' > "$CA_FILE"
    DB_SSL_CA="$CA_FILE"
    DB_SSL="${DB_SSL:-true}"
fi
[ -f "$CA_FILE" ] && chmod 644 "$CA_FILE"

ENV_FILE=/var/www/html/.env
{
    echo "DB_HOST='${DB_HOST:-db}'"
    echo "DB_PORT='${DB_PORT:-3306}'"
    echo "DB_USER='${DB_USER:-app_user}'"
    echo "DB_PASSW='${DB_PASSW}'"
    echo "DB_NAME='${DB_NAME:-inventario_ventas}'"
    echo "DB_SSL='${DB_SSL:-false}'"
    [ -n "$DB_SSL_CA" ] && echo "DB_SSL_CA='${DB_SSL_CA}'"
    true
} > "$ENV_FILE"
chown www-data:www-data "$ENV_FILE"
chmod 640 "$ENV_FILE"

echo "[datos] Escuchando en el puerto ${PORT}; BD: ${DB_HOST:-db}:${DB_PORT:-3306}/${DB_NAME:-inventario_ventas}"
exec docker-php-entrypoint "$@"
