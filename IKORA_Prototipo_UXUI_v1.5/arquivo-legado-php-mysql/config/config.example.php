<?php
/**
 * ÍKORA v1.6 — exemplo de configuração local.
 * Copie este ficheiro para config.php e ajuste os dados do seu MySQL.
 * Nunca publique config.php nem partilhe as suas credenciais.
 */
return [
    'db' => [
        'host' => '127.0.0.1',
        'name' => 'ikora_db',
        'user' => 'root',
        'pass' => '', // Confirme a palavra-passe configurada no seu WampServer.
        'charset' => 'utf8mb4',
    ],
    'app' => [
        'session_name' => 'IKORA_SESSID',
        'upload_dir' => __DIR__ . '/../uploads',
        'max_upload_bytes' => 5242880,
        'max_photos' => 8,
    ],
];
