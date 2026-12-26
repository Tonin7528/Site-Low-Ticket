<?php
/*
 * CONFIGURAÇÃO DO PIX (WOOVI)  —  ARQUIVO DE EXEMPLO
 *
 * NÃO coloque a chave real neste arquivo nem no GitHub.
 * Copie este arquivo para FORA da pasta pública do site, neste caminho no servidor:
 *
 *     ~/domains/SEU-DOMINIO/private/woovi.php
 *
 * (a pasta "private" fica ao lado de "public_html", e não dentro dela)
 * e preencha os valores abaixo no arquivo copiado.
 */
return [
    // Chave (AppID) criada na Woovi em API/Plugins. É SECRETA.
    'app_id' => 'COLE_AQUI_O_APPID',

    // Produção: https://api.woovi.com/api/v1   |   Testes (sandbox): https://api.woovi-sandbox.com/api/v1
    // Qual serviço gera o Pix: 'woovi' ou 'abacatepay'.
    'gateway' => 'woovi',

    // --- AbacatePay (use quando gateway = 'abacatepay'; a chave de teste e a de produção são diferentes) ---
    // 'abacatepay_key' => 'COLE-A-CHAVE-AQUI',

    'api_base' => 'https://api.woovi-sandbox.com/api/v1',

    // Texto qualquer, longo e aleatório. Vai no final da URL do webhook (?k=...).
    'webhook_token' => 'TROQUE_POR_UM_TEXTO_ALEATORIO_BEM_LONGO',

    // Validade do Pix em segundos (opcional). Deixe null para usar o padrão da Woovi.
    'expires_in' => null,

    // Preços em CENTAVOS (R$ 9,90 = 990) e links dos arquivos de cada plano.
    // Se mudar o preço, mude também em js/config.js (o que aparece na página).
    'plans' => [
        'basic' => [
            'name'  => 'Plano Básico',
            'value' => 990,
            'files' => [
                ['title' => 'Baixar meus arquivos', 'url' => 'https://drive.google.com/COLE-O-LINK-DO-PLANO-BASICO'],
            ],
        ],
        'complete' => [
            'name'  => 'Plano Completo',
            'value' => 1990,
            'files' => [
                ['title' => 'Baixar meus arquivos', 'url' => 'https://drive.google.com/COLE-O-LINK-DO-PLANO-COMPLETO'],
                // Pode ter mais de um botão, por exemplo para os bônus:
                // ['title' => 'Baixar os bônus', 'url' => 'https://drive.google.com/...'],
            ],
        ],
    ],

    // E-mail de entrega (crie uma caixa de e-mail no hPanel > E-mails, ex.: contato@seudominio.com)
    'mail' => [
        'enabled'     => true,
        'from_email'  => 'contato@SEU-DOMINIO',
        'from_name'   => 'Bloquinhos Dobráveis Cristãos',
        'reply_to'    => 'contato@SEU-DOMINIO',
        'smtp_host'   => 'smtp.hostinger.com',
        'smtp_port'   => 465,
        'smtp_secure' => 'ssl',            // 'ssl' (porta 465), 'tls' (587) ou 'none'
        'smtp_user'   => 'contato@SEU-DOMINIO',
        'smtp_pass'   => 'SENHA_DA_CAIXA_DE_EMAIL',
    ],
];
