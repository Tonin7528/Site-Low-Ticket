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
    list($st, $res) = abacate('GET', '/pixQrCode/check?id=verificacao-de-instalacao');
    $msg = is_array($res) && !empty($res['error']) ? ' - ' . (is_string($res['error']) ? $res['error'] : json_encode($res['error'], JSON_UNESCAPED_UNICODE)) : '';
    $k = (string)$c['abacatepay_key'];
    $r['abacatepay'] = ['ok' => !in_array($st, [0, 401, 403], true),
        'info' => ($st === 0 ? 'sem conexão com a AbacatePay' : ($st === 401 || $st === 403 ? 'chave recusada' : 'chave aceita')) . ' (http ' . $st . ')' . $msg,
        'formato_da_chave' => preg_match('/^abc_(dev|live|prod)_/', $k) ? 'padrão abc_dev_/abc_live_' : 'começa com "' . substr($k, 0, 4) . '" (diferente do padrão abc_dev_)'];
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
