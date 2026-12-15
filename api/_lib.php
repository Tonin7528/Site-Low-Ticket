<?php
/* Biblioteca interna do pagamento com Pix (Woovi). Não é chamada diretamente. */
if (!defined('LP_API')) { http_response_code(404); exit; }

mb_internal_encoding('UTF-8');

/* ---------- Configuração (fica FORA do public_html) ---------- */
function cfg() {
    static $c = null;
    if ($c !== null) return $c;
    $path = getenv('LP_CONFIG') ?: dirname(__DIR__, 2) . '/private/woovi.php';
    if (!is_file($path)) fail(500, 'config_missing');
    $c = require $path;
    if (!is_array($c) || empty($c['app_id']) || empty($c['plans'])) fail(500, 'config_invalid');
    $c += [
        'api_base'    => 'https://api.woovi.com/api/v1',
        'store_dir'   => dirname(__DIR__, 2) . '/private/orders',
        'expires_in'  => null,
        'webhook_token' => '',
        'max_charges_per_hour' => 12,
    ];
    return $c;
}

/* ---------- Respostas ---------- */
function json_out($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail($code, $key, $msg = null) {
    json_out(['ok' => false, 'error' => $key, 'message' => $msg], $code);
}
function log_err($text) {
    $dir = @cfg()['store_dir'] ?? null;
    if (!$dir) return;
    @mkdir($dir, 0700, true);
    @file_put_contents($dir . '/errors.log', '[' . date('c') . '] ' . $text . "\n", FILE_APPEND | LOCK_EX);
}

/* ---------- Pedidos (um arquivo JSON por pedido) ---------- */
function valid_id($id) { return is_string($id) && preg_match('/^[a-f0-9]{32}$/', $id); }
function order_file($id) {
    $dir = cfg()['store_dir'];
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    return $dir . '/' . $id . '.json';
}
function order_load($id) {
    if (!valid_id($id)) return null;
    $f = order_file($id);
    if (!is_file($f)) return null;
    $d = json_decode((string)@file_get_contents($f), true);
    return is_array($d) ? $d : null;
}
function order_save($id, $data) {
    $f = order_file($id);
    $tmp = $f . '.' . bin2hex(random_bytes(4)) . '.tmp';
    file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    rename($tmp, $f);
}
/* Executa $fn($order) com trava, para o pedido nunca ser entregue duas vezes. */
function order_locked($id, $fn) {
    $lock = fopen(order_file($id) . '.lock', 'c');
    if (!$lock) return null;
    flock($lock, LOCK_EX);
    try {
        $order = order_load($id);
        $order = $order ? $fn($order) : null;
        if ($order) order_save($id, $order);
        return $order;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

/* ---------- Limite de pedidos por IP ---------- */
function throttle() {
    $c = cfg();
    $dir = $c['store_dir'] . '/_rate';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0';
    $f = $dir . '/' . sha1($ip) . '.json';
    $now = time();
    $hits = [];
    if (is_file($f)) $hits = json_decode((string)@file_get_contents($f), true) ?: [];
    $hits = array_values(array_filter($hits, function ($t) use ($now) { return $t > $now - 3600; }));
    if (count($hits) >= (int)$c['max_charges_per_hour']) fail(429, 'rate_limited', 'Muitas tentativas. Aguarde alguns minutos e tente de novo.');
    $hits[] = $now;
    file_put_contents($f, json_encode($hits), LOCK_EX);
}

/* ---------- Chamadas à Woovi ---------- */
function woovi($method, $path, $body = null) {
    $c = cfg();
    $url = rtrim($c['api_base'], '/') . $path;
    $ch = curl_init($url);
    $headers = ['Authorization: ' . $c['app_id'], 'Accept: application/json'];
    if ($body !== null) $headers[] = 'Content-Type: application/json';
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_TIMEOUT        => 20,
        CURLOPT_CONNECTTIMEOUT => 8,
    ]);
    if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE));
    $raw = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($raw === false) { log_err("woovi $method $path curl: $err"); return [0, null]; }
    return [$status, json_decode($raw, true)];
}

/* ---------- Entrega (links do Drive) ---------- */
function plan_files($planKey) {
    $p = cfg()['plans'][$planKey] ?? null;
    if (!$p) return [];
    $out = [];
    foreach (($p['files'] ?? []) as $f) {
        if (!empty($f['url'])) $out[] = ['title' => (string)($f['title'] ?? 'Acessar arquivos'), 'url' => (string)$f['url']];
    }
    return $out;
}

/**
 * Confirma o pagamento direto na Woovi (nunca confia no navegador nem no corpo do webhook).
 * Se estiver pago: marca o pedido como pago.
 * $force = true (webhook) ignora a trava de 3 segundos, usada só para as consultas do popup.
 */
function verify_and_deliver($id, $force = false) {
    $order = order_load($id);
    if (!$order) return null;
    if (($order['status'] ?? '') === 'paid') return $order;

    // não consulta a Woovi mais de uma vez a cada 3 segundos por pedido
    $last = (int)($order['checked_at'] ?? 0);
    if (!$force && time() - $last < 3 && ($order['status'] ?? '') === 'pending') return $order;

    list($st, $res) = woovi('GET', '/charge/' . rawurlencode($id));
    if ($st !== 200 || !is_array($res)) {
        $order['checked_at'] = time();
        order_locked($id, function ($o) use ($order) { $o['checked_at'] = $order['checked_at']; return $o; });
        return order_load($id);
    }
    $charge = $res['charge'] ?? $res;
    $wstatus = strtoupper((string)($charge['status'] ?? ''));
    $wvalue = isset($charge['value']) ? (int)$charge['value'] : null;

    return order_locked($id, function ($o) use ($wstatus, $wvalue) {
        $o['checked_at'] = time();
        if (($o['status'] ?? '') === 'paid') return $o;
        if ($wstatus === 'COMPLETED') {
            if ($wvalue !== null && $wvalue !== (int)$o['value']) {
                log_err('valor divergente no pedido ' . $o['id'] . ': esperado ' . $o['value'] . ', Woovi ' . $wvalue);
                $o['status'] = 'review';
                return $o;
            }
            $o['status'] = 'paid';
            $o['paid_at'] = date('c');
        } elseif ($wstatus === 'EXPIRED') {
            $o['status'] = 'expired';
        }
        return $o;
    });
}
