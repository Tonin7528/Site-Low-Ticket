<?php
/*
 * Verificação da instalação. Abra no navegador:
 *   https://SEU-DOMINIO/api/health.php?k=SEU_TOKEN        (o mesmo "webhook_token" do arquivo de configuração)
 * Mostra OK ou ERRO para cada item, sem revelar nenhuma senha.
 */
define('LP_API', 1);
require __DIR__ . '/_lib.php';

$c = cfg();
if (empty($c['webhook_token']) || !hash_equals((string)$c['webhook_token'], (string)($_GET['k'] ?? ''))) fail(403, 'forbidden');

$r = [];
$r['php'] = ['ok' => version_compare(PHP_VERSION, '7.4', '>='), 'info' => PHP_VERSION];
$r['curl'] = ['ok' => function_exists('curl_init')];

$dir = $c['store_dir'];
@mkdir($dir, 0700, true);
$probe = $dir . '/.probe';
$r['pasta_de_pedidos'] = ['ok' => (bool)@file_put_contents($probe, 'x') && @unlink($probe)];

$bad = [];
foreach ($c['plans'] as $k => $p) {
    if (empty($p['files'])) { $bad[] = $k . ' (sem link)'; continue; }
    foreach ($p['files'] as $f) if (empty($f['url']) || stripos($f['url'], 'COLE') !== false) $bad[] = $k . ' (link de exemplo)';
}
$r['links_dos_arquivos'] = ['ok' => !$bad, 'info' => $bad ? implode(', ', $bad) : 'preenchidos'];

if (function_exists('curl_init')) {
    if (($c['gateway'] ?? 'woovi') === 'abacatepay') {
        list($st) = abacate('GET', '/pixQrCode/check?id=verificacao-de-instalacao');
        $r['abacatepay'] = ['ok' => !in_array($st, [0, 401, 403], true), 'info' => $st === 401 || $st === 403 ? 'chave recusada pela AbacatePay' : ($st === 0 ? 'sem conexão com a AbacatePay' : 'chave aceita (http ' . $st . ')')];
    } else {
    list($st) = woovi('GET', '/charge/verificacao-de-instalacao');
    $r['woovi'] = ['ok' => in_array($st, [200, 404], true), 'info' => $st === 401 || $st === 403 ? 'AppID recusado pela Woovi' : ($st === 0 ? 'sem conexão com a Woovi' : 'chave aceita'), 'ambiente' => strpos($c['api_base'], 'sandbox') !== false ? 'TESTES (sandbox)' : 'PRODUÇÃO'];
    }
}

$m = $c['mail'] ?? [];
if (!empty($m['enabled'])) {
    try { smtp_check($m); $r['email'] = ['ok' => true, 'info' => 'login no servidor de e-mail OK']; }
    catch (Throwable $e) { $r['email'] = ['ok' => false, 'info' => preg_replace('/\s+/', ' ', $e->getMessage())]; }
} else {
    $r['email'] = ['ok' => true, 'info' => 'desligado (os arquivos aparecem só no popup)'];
}

$all = true; foreach ($r as $x) if (empty($x['ok'])) $all = false;
json_out(['ok' => $all, 'verificacoes' => $r]);
