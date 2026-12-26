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
    if (!is_array($c) || empty($c['plans'])) fail(500, 'config_invalid');
    $c += ['gateway' => 'woovi'];   // 'woovi' ou 'abacatepay'
    if ($c['gateway'] === 'abacatepay') {
        if (empty($c['abacatepay_key'])) fail(500, 'config_invalid');
        $c += ['abacatepay_base' => 'https://api.abacatepay.com/v1'];
    } elseif (empty($c['app_id'])) fail(500, 'config_invalid');
    $c += [
        'api_base'    => 'https://api.woovi.com/api/v1',
        'store_dir'   => dirname(__DIR__, 2) . '/private/orders',
        'expires_in'  => null,
        'webhook_token' => '',
        'mail'        => ['enabled' => false],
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

/* ---------- Entrega ---------- */
/* AbacatePay: Authorization Bearer. Respostas vêm como {"data": ..., "error": ...} */
function abacate($method, $path, $body = null) {
    $c = cfg();
    $ch = curl_init(rtrim($c['abacatepay_base'], '/') . $path);
    $headers = ['Authorization: Bearer ' . $c['abacatepay_key'], 'Accept: application/json'];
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
    if ($raw === false) { log_err("abacatepay $method $path curl: $err"); return [0, null]; }
    return [$status, json_decode($raw, true)];
}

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
 * Se estiver pago: marca o pedido, e envia o e-mail uma única vez.
 * $force = true (webhook) ignora a trava de 3 segundos, usada só para as consultas do popup.
 */
function verify_and_deliver($id, $force = false) {
    $order = order_load($id);
    if (!$order) return null;
    if (($order['status'] ?? '') === 'paid') return $order;

    // não consulta a Woovi mais de uma vez a cada 3 segundos por pedido
    $last = (int)($order['checked_at'] ?? 0);
    if (!$force && time() - $last < 3 && ($order['status'] ?? '') === 'pending') return $order;

    if (($order['gateway'] ?? 'woovi') === 'abacatepay') {
        list($st, $res) = abacate('GET', '/pixQrCode/check?id=' . rawurlencode((string)($order['gateway_id'] ?? '')));
        $d = is_array($res) ? ($res['data'] ?? null) : null;
        if ($st !== 200 || !is_array($d)) {
            order_locked($id, function ($o) { $o['checked_at'] = time(); return $o; });
            return order_load($id);
        }
        $a = strtoupper((string)($d['status'] ?? ''));
        $wstatus = $a === 'PAID' ? 'COMPLETED' : (in_array($a, ['EXPIRED', 'CANCELLED'], true) ? 'EXPIRED' : 'PENDING');
        $wvalue = null;   // o valor já foi fixado pelo servidor na hora de criar o Pix
    } else {
    list($st, $res) = woovi('GET', '/charge/' . rawurlencode($id));
    if ($st !== 200 || !is_array($res)) {
        order_locked($id, function ($o) { $o['checked_at'] = time(); return $o; });
        return order_load($id);
    }
    $charge = $res['charge'] ?? $res;
    $wstatus = strtoupper((string)($charge['status'] ?? ''));
    $wvalue = isset($charge['value']) ? (int)$charge['value'] : null;
    }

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
            if (empty($o['email_sent'])) {
                $o['email_sent'] = deliver_email($o);
            }
        } elseif ($wstatus === 'EXPIRED') {
            $o['status'] = 'expired';
        }
        return $o;
    });
}

/* ---------- E-mail ---------- */
function deliver_email($o) {
    $c = cfg();
    $m = $c['mail'] ?? [];
    if (empty($m['enabled']) || empty($o['email'])) return false;
    $files = plan_files($o['plan']);
    if (!$files) return false;
    $planName = $c['plans'][$o['plan']]['name'] ?? 'Seu pedido';
    $nm = trim((string)($o['name'] ?? ''));
    $first = htmlspecialchars($nm !== '' ? explode(' ', $nm)[0] : '', ENT_QUOTES, 'UTF-8');
    $hello = $nm !== '' ? 'Olá, ' . $nm . '!' : 'Olá!';
    $site = $m['from_name'] ?? 'Bloquinhos Dobráveis Cristãos';

    $btns = '';
    $txt = "$hello\n\nSeu pagamento foi confirmado. Aqui estão os seus arquivos ($planName):\n\n";
    foreach ($files as $f) {
        $t = htmlspecialchars($f['title'], ENT_QUOTES, 'UTF-8');
        $u = htmlspecialchars($f['url'], ENT_QUOTES, 'UTF-8');
        $btns .= '<p style="margin:0 0 12px"><a href="' . $u . '" style="display:inline-block;background:#16A34A;color:#fff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:12px">' . $t . '</a></p>';
        $txt .= $f['title'] . ': ' . $f['url'] . "\n";
    }
    $txt .= "\nGuarde este e-mail. Se tiver qualquer dúvida, é só responder esta mensagem.\n\n$site";
    $html = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#101828;line-height:1.55">'
        . '<h2 style="color:#3F27A8;margin:0 0 8px">Pagamento confirmado! 🎉</h2>'
        . '<p>' . ($first !== '' ? 'Olá, ' . $first . '!' : 'Olá!') . ' Obrigado pela sua compra do <strong>' . htmlspecialchars($planName, ENT_QUOTES, 'UTF-8') . '</strong>.</p>'
        . '<p>Seus arquivos estão prontos para baixar:</p>' . $btns
        . '<p style="color:#667085;font-size:14px">Guarde este e-mail. Se tiver qualquer dúvida, é só responder esta mensagem.</p>'
        . '<p style="color:#667085;font-size:14px;margin-top:24px">' . htmlspecialchars($site, ENT_QUOTES, 'UTF-8') . '</p></div>';

    try {
        return smtp_send($m, $o['email'], $nm !== '' ? $nm : $o['email'], 'Seus arquivos chegaram! ' . $planName, $html, $txt);
    } catch (Throwable $e) {
        log_err('email pedido ' . $o['id'] . ': ' . $e->getMessage());
        return false;
    }
}

/* Cliente SMTP mínimo (SSL na porta 465 ou STARTTLS na 587). */
function smtp_read($fp) {
    $resp = '';
    while (($line = fgets($fp, 515)) !== false) {
        $resp .= $line;
        if (strlen($line) < 4 || $line[3] === ' ') break;
    }
    return $resp;
}
function smtp_cmd($fp, $cmd, $expect) {
    if ($cmd !== null) fwrite($fp, $cmd . "\r\n");
    $r = smtp_read($fp);
    if (strpos($r, (string)$expect) !== 0) throw new RuntimeException('SMTP ' . trim($r));
    return $r;
}
function mime_b64($s) { return chunk_split(base64_encode($s), 76, "\r\n"); }
function smtp_send($m, $toEmail, $toName, $subject, $html, $text) {
    $secure = $m['smtp_secure'] ?? 'ssl';
    $host = $m['smtp_host']; $port = (int)($m['smtp_port'] ?? 465);
    $remote = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $fp = @stream_socket_client($remote, $en, $es, 15);
    if (!$fp) throw new RuntimeException("SMTP conexão: $es");
    stream_set_timeout($fp, 15);
    try {
        smtp_cmd($fp, null, 220);
        smtp_cmd($fp, 'EHLO ' . ($_SERVER['SERVER_NAME'] ?? 'localhost'), 250);
        if ($secure === 'tls') {
            smtp_cmd($fp, 'STARTTLS', 220);
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('STARTTLS falhou');
            smtp_cmd($fp, 'EHLO ' . ($_SERVER['SERVER_NAME'] ?? 'localhost'), 250);
        }
        if (!empty($m['smtp_user'])) {
            smtp_cmd($fp, 'AUTH LOGIN', 334);
            smtp_cmd($fp, base64_encode($m['smtp_user']), 334);
            smtp_cmd($fp, base64_encode($m['smtp_pass']), 235);
        }
        $from = $m['from_email'];
        smtp_cmd($fp, 'MAIL FROM:<' . $from . '>', 250);
        smtp_cmd($fp, 'RCPT TO:<' . $toEmail . '>', 250);
        smtp_cmd($fp, 'DATA', 354);

        $b = 'b' . bin2hex(random_bytes(8));
        $fromName = '=?UTF-8?B?' . base64_encode($m['from_name'] ?? '') . '?=';
        $toNameEnc = '=?UTF-8?B?' . base64_encode($toName) . '?=';
        $h  = 'From: ' . $fromName . ' <' . $from . ">\r\n";
        $h .= 'To: ' . $toNameEnc . ' <' . $toEmail . ">\r\n";
        if (!empty($m['reply_to'])) $h .= 'Reply-To: ' . $m['reply_to'] . "\r\n";
        $h .= 'Subject: =?UTF-8?B?' . base64_encode($subject) . "?=\r\n";
        $h .= 'Date: ' . date('r') . "\r\n";
        $h .= 'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . (explode('@', $from)[1] ?? 'localhost') . ">\r\n";
        $h .= "MIME-Version: 1.0\r\n";
        $h .= 'Content-Type: multipart/alternative; boundary="' . $b . "\"\r\n\r\n";
        $body  = '--' . $b . "\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . mime_b64($text);
        $body .= '--' . $b . "\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . mime_b64($html);
        $body .= '--' . $b . "--\r\n";
        $data = $h . $body;
        $data = preg_replace('/^\./m', '..', $data);
        fwrite($fp, $data . "\r\n.\r\n");
        $r = smtp_read($fp);
        if (strpos($r, '250') !== 0) throw new RuntimeException('SMTP DATA ' . trim($r));
        @fwrite($fp, "QUIT\r\n");
    } finally {
        fclose($fp);
    }
    return true;
}

/* Testa só a conexão e o login do e-mail, sem enviar nada. */
function smtp_check($m) {
    $secure = $m['smtp_secure'] ?? 'ssl';
    $remote = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $m['smtp_host'] . ':' . (int)($m['smtp_port'] ?? 465);
    $fp = @stream_socket_client($remote, $en, $es, 12);
    if (!$fp) throw new RuntimeException("sem conexão com o servidor de e-mail ($es)");
    stream_set_timeout($fp, 12);
    try {
        smtp_cmd($fp, null, 220);
        smtp_cmd($fp, 'EHLO ' . ($_SERVER['SERVER_NAME'] ?? 'localhost'), 250);
        if ($secure === 'tls') {
            smtp_cmd($fp, 'STARTTLS', 220);
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('STARTTLS falhou');
            smtp_cmd($fp, 'EHLO ' . ($_SERVER['SERVER_NAME'] ?? 'localhost'), 250);
        }
        if (!empty($m['smtp_user'])) {
            smtp_cmd($fp, 'AUTH LOGIN', 334);
            smtp_cmd($fp, base64_encode($m['smtp_user']), 334);
            try { smtp_cmd($fp, base64_encode($m['smtp_pass']), 235); }
            catch (RuntimeException $e) { throw new RuntimeException('usuário ou senha do e-mail recusados'); }
        }
        @fwrite($fp, "QUIT\r\n");
    } finally { fclose($fp); }
    return true;
}
