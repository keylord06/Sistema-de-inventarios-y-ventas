<?php
use Psr\Container\ContainerInterface;

$container->set('config_bd',function(){
    // La contraseña se toma del secret de Docker (db_app_password.txt) para que
    // siempre coincida con la del usuario de la app en MySQL. Si no existe, se usa DB_PASSW del .env.
    $secret = '/run/secrets/db_app_password';
    $password = is_readable($secret) ? trim(file_get_contents($secret)) : $_ENV['DB_PASSW'];

    // DB_PORT, DB_SSL y DB_SSL_CA son para bases de datos gestionadas (Aiven,
    // Azure...): usan puertos distintos de 3306 y exigen conexion TLS. En
    // local (Docker Compose) ninguna de las tres esta definida y el
    // comportamiento es el mismo de siempre.
    return(object)[
        'host' => $_ENV['DB_HOST'],
        'port' => (int) ($_ENV['DB_PORT'] ?? 3306),
        'username' => $_ENV['DB_USER'],
        'password' => $password,
        'database' => $_ENV['DB_NAME'],
        'charset' => 'utf8mb4',
        'ssl' => filter_var($_ENV['DB_SSL'] ?? false, FILTER_VALIDATE_BOOLEAN),
        'ssl_ca' => $_ENV['DB_SSL_CA'] ?? '',
    ];
});

// Opciones PDO para TLS, usadas por eloquent.php al abrir la conexion.
$container->set('pdo_ssl_options', function(ContainerInterface $c) {
    $conf = $c->get('config_bd');
    if (!$conf->ssl) {
        return [];
    }

    // PHP >= 8.4 usa Pdo\Mysql::*; las constantes PDO::MYSQL_* estan obsoletas.
    $attrCa = defined('Pdo\Mysql::ATTR_SSL_CA')
        ? \Pdo\Mysql::ATTR_SSL_CA : PDO::MYSQL_ATTR_SSL_CA;
    $attrVerify = defined('Pdo\Mysql::ATTR_SSL_VERIFY_SERVER_CERT')
        ? \Pdo\Mysql::ATTR_SSL_VERIFY_SERVER_CERT : PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT;

    $ca = $conf->ssl_ca !== '' ? $conf->ssl_ca : '/etc/ssl/certs/ca-certificates.crt';

    return [
        $attrCa => $ca,
        $attrVerify => true,
    ];
});
