<?php
/* Envia os links dos arquivos por e-mail depois que o pagamento foi confirmado (campo opcional do popup). */
define('LP_API', 1);
require __DIR__ . '/_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'method');
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail(415, 'content_type');
$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in)) fail(400, 'bad_json');

$id = (string)($in['id'] ?? '');
$email = trim((string)($in['email'] ?? ''));
if (!valid_id($id) || !order_load($id)) fail(404, 'not_found');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 120) fail(400, 'email', 'Informe um e-mail válido.');

$o = verify_and_deliver($id, true);    // confirma o pagamento direto na AbacatePay
if (!$o || ($o['status'] ?? '') !== 'paid') fail(402, 'not_paid', 'O pagamento ainda não foi confirmado.');

$result = order_locked($id, function ($o) use ($email) {
    if ((int)($o['email_sends'] ?? 0) >= 3) { $o['_limit'] = true; return $o; }
    $o['_limit'] = false;
    $o['email'] = $email;
    $o['email_sends'] = (int)($o['email_sends'] ?? 0) + 1;
    $o['email_sent'] = deliver_email($o);
    return $o;
});
if (!$result) fail(500, 'error');
if (!empty($result['_limit'])) fail(429, 'limit', 'Limite de envios atingido. Guarde os links desta tela.');
if (empty($result['email_sent'])) fail(502, 'mail', 'Não foi possível enviar o e-mail agora. Guarde os links desta tela.');
json_out(['ok' => true]);
