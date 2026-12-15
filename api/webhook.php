<?php
/*
 * Recebe o aviso da Woovi quando um Pix é pago (evento OPENPIX:CHARGE_COMPLETED).
 * O conteúdo do aviso NÃO é considerado verdadeiro: o servidor só usa o ID do pedido
 * e confirma o pagamento perguntando diretamente à Woovi.
 * Cadastre na Woovi (API/Plugins > Webhooks) a URL:
 *   https://SEU-DOMINIO/api/webhook.php?k=SEU_TOKEN      (o mesmo "webhook_token" do arquivo de configuração)
 */
define('LP_API', 1);
require __DIR__ . '/_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'method');

$c = cfg();
if (!empty($c['webhook_token'])) {
    $k = (string)($_GET['k'] ?? '');
    if (!hash_equals((string)$c['webhook_token'], $k)) fail(403, 'forbidden');
}

$p = json_decode((string)file_get_contents('php://input'), true);
if (is_array($p)) {
    $id = $p['charge']['correlationID']
        ?? ($p['pix']['charge']['correlationID']
        ?? ($p['correlationID'] ?? null));
    if (is_string($id) && valid_id($id) && order_load($id)) {
        verify_and_deliver($id, true);
    }
}
// sempre 200, para a Woovi não ficar reenviando (inclusive no evento de teste)
json_out(['ok' => true]);
