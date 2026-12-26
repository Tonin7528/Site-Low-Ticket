<?php
/* Consulta se o Pix foi pago. Só quando a AbacatePay confirma é que os links dos arquivos são devolvidos. */
define('LP_API', 1);
require __DIR__ . '/_lib.php';

$id = (string)($_GET['id'] ?? '');
if (!valid_id($id) || !order_load($id)) fail(404, 'not_found');

$o = verify_and_deliver($id);
if (!$o) fail(404, 'not_found');

$out = ['ok' => true, 'status' => $o['status']];
if ($o['status'] === 'paid') {
    $out['files'] = plan_files($o['plan']);
    $out['emailSent'] = !empty($o['email_sent']);
    $out['value'] = (int)$o['value'];
    $out['planName'] = cfg()['plans'][$o['plan']]['name'] ?? '';
}
json_out($out);
