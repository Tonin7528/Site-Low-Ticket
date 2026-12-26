<?php
/*
 * CONFIGURAÇÃO DO PIX (AbacatePay) — PRODUÇÃO (valores reduzidos para teste)
 *
 * ATENÇÃO: chave de PRODUÇÃO, cobra dinheiro de verdade. Antigamente era de teste (dev). Antes de vender de verdade:
 *  1) troque por uma chave de produção;
 *  2) mova este arquivo para FORA do site: ~/domains/SEU-DOMINIO/private/config.php
 *     (o site usa esse caminho primeiro, se ele existir);
 *  3) apague a chave de teste na AbacatePay.
 * Este arquivo é PHP e o servidor bloqueia o acesso direto a ele (api/.htaccess).
 */
return [
    'abacatepay_key' => 'abc_prod_X2G2npudAB56JnWDSrdcxPxK',

    // Usado para abrir: https://SEU-DOMINIO/api/health.php?k=ESTE_CODIGO
    'webhook_token' => 'b3fa9fa342b2d3b9c1a5e00d83d40bf629416e9f1eaac772',

    // Validade do Pix em segundos (opcional). null = padrão da AbacatePay.
    'expires_in' => null,

    // Preços em CENTAVOS (R$ 9,90 = 990) e links dos arquivos de cada plano.
    // Se mudar o preço, mude também em js/config.js (o que aparece na página).
    'plans' => [
        'basic' => [
            'name'  => 'Plano Básico',
            'value' => 190,    // TESTE (preço da página: 9,90) - volte para 990
            'files' => [
                ['title' => 'Baixar meus arquivos', 'url' => 'https://drive.google.com/COLE-O-LINK-DO-PLANO-BASICO'],
            ],
        ],
        'complete' => [
            'name'  => 'Plano Completo',
            'value' => 290,    // TESTE (preço da página: 19,90) - volte para 1990
            'files' => [
                ['title' => 'Baixar meus arquivos', 'url' => 'https://drive.google.com/COLE-O-LINK-DO-PLANO-COMPLETO'],
                // Pode ter mais de um botão, por exemplo para os bônus:
                // ['title' => 'Baixar os bônus', 'url' => 'https://drive.google.com/...'],
            ],
        ],
    ],
];
