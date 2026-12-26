<?php
/* Cria a cobrança Pix (Woovi ou AbacatePay, conforme o arquivo de configuração) e devolve o QR Code e o código "copia e cola". */
define('LP_API', 1);
require __DIR__ . '/_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'method');
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail(415, 'content_type');

$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in)) fail(400, 'bad_json');

$c = cfg();
$planKey = (string)($in['plan'] ?? '');
if (!isset($c['plans'][$planKey])) fail(400, 'plan', 'Plano inválido.');
$plan = $c['plans'][$planKey];

// Nome e e-mail são opcionais: o popup abre direto no Pix. O e-mail pode ser informado depois do pagamento.
$name = trim(preg_replace('/\s+/', ' ', (string)($in['name'] ?? '')));
$email = trim((string)($in['email'] ?? ''));
if ($name !== '' && (mb_strlen($name) < 2 || mb_strlen($name) > 80)) fail(400, 'name', 'Nome inválido.');
if ($email !== '' && (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 120)) fail(400, 'email', 'Informe um e-mail válido.');

throttle();

$id = bin2hex(random_bytes(16));
$gateway = $c['gateway'] ?? 'woovi';
$gid = $id; $brCode = null; $qrImage = null; $payLink = null; $expires = null;

if ($gateway === 'abacatepay') {
    $payload = [
        'amount'      => (int)$plan['value'],          // em centavos, definido aqui no servidor
        'description' => mb_substr($plan['name'], 0, 37),
        'metadata'    => ['externalId' => $id],
    ];
    if (!empty($c['expires_in'])) $payload['expiresIn'] = (int)$c['expires_in'];
    list($st, $res) = abacate('POST', '/pixQrCode/create', $payload);
    $d = is_array($res) ? ($res['data'] ?? []) : [];
    $brCode = $d['brCode'] ?? null;
    $gid = $d['id'] ?? null;
    $qrImage = $d['brCodeBase64'] ?? null;
    if ($qrImage && strpos($qrImage, 'data:') !== 0) $qrImage = 'data:image/png;base64,' . $qrImage;
    $expires = $d['expiresAt'] ?? null;
    if (!in_array($st, [200, 201], true) || !$brCode || !$gid) {
        log_err('create-charge (abacatepay) falhou: http ' . $st . ' ' . substr(json_encode($res), 0, 400));
        fail(502, 'gateway', 'Não foi possível gerar o Pix agora. Tente novamente em instantes.');
    }
} else {
    $payload = [
        'correlationID' => $id,
        'value'         => (int)$plan['value'],   // em centavos, definido aqui no servidor
        'comment'       => mb_substr($plan['name'], 0, 120),
    ];
    $customer = array_filter(['name' => $name, 'email' => $email], function ($v) { return $v !== ''; });
    if ($customer) $payload['customer'] = $customer;
    if (!empty($c['expires_in'])) $payload['expiresIn'] = (int)$c['expires_in'];
    list($st, $res) = woovi('POST', '/charge', $payload);
    $charge = is_array($res) ? ($res['charge'] ?? []) : [];
    $brCode = $charge['brCode'] ?? ($res['brCode'] ?? null);
    if (!in_array($st, [200, 201], true) || !$brCode) {
        log_err('create-charge falhou: http ' . $st . ' ' . substr(json_encode($res), 0, 400));
        fail(502, 'gateway', 'Não foi possível gerar o Pix agora. Tente novamente em instantes.');
    }
    $qrImage = $charge['qrCodeImage'] ?? null; $payLink = $charge['paymentLinkUrl'] ?? null; $expires = $charge['expiresDate'] ?? null;
}

$utm = [];
if (isset($in['utm']) && is_array($in['utm'])) {
    foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'sck'] as $k) {
        if (!empty($in['utm'][$k]) && is_string($in['utm'][$k])) $utm[$k] = mb_substr($in['utm'][$k], 0, 120);
    }
}

order_save($id, [
    'id'         => $id,
    'gateway'    => $gateway,
    'gateway_id' => $gid,
    'plan'       => $planKey,
    'name'       => $name !== '' ? $name : null,
    'email'      => $email !== '' ? $email : null,
    'value'      => (int)$plan['value'],
    'status'     => 'pending',
    'created_at' => date('c'),
    'utm'        => $utm,
    'email_sent' => false,
]);

json_out([
    'ok'             => true,
    'id'             => $id,
    'planName'       => $plan['name'],
    'value'          => (int)$plan['value'],
    'brCode'         => $brCode,
    'qrCodeImage'    => $qrImage,
    'paymentLinkUrl' => $payLink,
    'expiresDate'    => $expires,
]);
