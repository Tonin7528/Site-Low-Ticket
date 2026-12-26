# Landing page de infoproduto — guia rápido

## Como publicar na Hostinger
1. Painel Hostinger → **Arquivos → Gerenciador de Arquivos** → pasta `public_html`.
2. Envie **todo o conteúdo** desta pasta (index.html, css/, js/, img/). Pode enviar o .zip e extrair lá.
3. Acesse seu domínio. Não precisa de PHP, banco de dados nem build.

## Como personalizar (tudo em `js/config.js`)
- Textos do hero, título e subtítulo
- Preços (`plans.basic.price` / `plans.complete.price`) — hoje estão como `00,00` (marcador)
- **Links de checkout**: `plans.basic.checkoutUrl` e `plans.complete.checkoutUrl`
- Imagens: troque os arquivos da pasta `img/` (mesmo nome) ou altere os caminhos no config
- Bônus, depoimentos (`testimonials.demo` → `false` quando forem reais), garantia, FAQ
- Cores: bloco `colors`

Tamanhos sugeridos: imagem principal (transparente, WebP/PNG) ~1100px de largura · carrossel 600x800 (3:4) · bônus 600x400 (3:2) · avatar 104x104 · og:image 1200x630 (jpg/png).
Prefira JPG/WebP comprimidos (< 150 KB cada) para manter a página rápida.

## Meta Pixel e UTMify
No `index.html`, dentro do `<head>`, há dois blocos comentados. Cole o ID do Pixel / scripts da UTMify e remova os comentários.
- O clique em comprar dispara `InitiateCheckout` se o Pixel estiver ativo.
- Os parâmetros da URL (utm_*) são repassados ao link de checkout (`tracking.forwardQueryString`).

## Antes de publicar
- Troque o texto "Exemplo ilustrativo" dos depoimentos por avaliações reais.
- Confirme que a garantia de 30 dias e o canal de suporte citado no FAQ batem com o que você realmente oferece.
- Atualize `seo.siteUrl`, o link canônico no `index.html` e as páginas de Termos/Privacidade no rodapé.

---

## Pagamento com Pix dentro da página (Woovi)

Ao clicar em "Escolher meu plano", o popup abre **direto no QR Code e no Pix copia e cola**, sem pedir nenhum dado.
Quando o pagamento cai, a tela confirma sozinha e libera os links do Google Drive. Depois de pago, a pessoa pode
informar um e-mail (opcional) para receber os links também por e-mail.
Se ela fechar o popup e abrir de novo, o mesmo Pix é retomado (não cria cobrança duplicada); se já tiver pago, os arquivos aparecem.

**Como funciona:** o navegador chama os arquivos PHP da pasta `api/`, que falam com a Woovi. A chave da Woovi (AppID),
os preços e os links do Drive ficam num arquivo **fora** do `public_html`, nunca no site nem no GitHub.
O pagamento só é aceito depois que o servidor pergunta diretamente à Woovi, e a entrega por e-mail acontece uma única vez.

### Instalação (uma vez só)

1. **Woovi:** no painel, em *API/Plugins*, crie uma API e copie o **AppID**.
2. **E-mail:** no hPanel, em *E-mails*, crie uma caixa (ex.: `contato@seudominio.com`). Ela envia os arquivos ao cliente.
3. **Servidor (SSH):**
   ```
   cd ~/domains/SEU-DOMINIO
   mkdir -p private
   cp public_html/api/woovi.config.example.php private/woovi.php
   chmod 600 private/woovi.php
   nano private/woovi.php
   ```
   Preencha: `app_id`, `webhook_token` (gere um com `openssl rand -hex 24`), os links do Drive de cada plano e os dados do e-mail.
   Os preços ficam em **centavos** (R$ 9,90 = `990`). Se mudar o valor, mude também em `js/config.js`.
4. **Verifique a instalação:** abra `https://SEU-DOMINIO/api/health.php?k=SEU_TOKEN`. Todos os itens devem estar `ok`.
5. **Webhook na Woovi:** em *API/Plugins > Webhooks*, cadastre a URL `https://SEU-DOMINIO/api/webhook.php?k=SEU_TOKEN`
   para o evento de cobrança paga (`OPENPIX:CHARGE_COMPLETED`).
6. **Teste:** deixe um plano com `1` ou `100` centavos no `woovi.php`, faça uma compra de verdade com o seu Pix,
   confira o popup, o e-mail e o link do Drive. Depois volte ao preço normal.

### Usar a AbacatePay no lugar da Woovi

No `private/woovi.php`, troque para `'gateway' => 'abacatepay'` e adicione `'abacatepay_key' => 'SUA_CHAVE'` (chave de teste ou de produção).
O resto (preços, links do Drive) é igual. A confirmação do pagamento é feita consultando a AbacatePay enquanto o popup está aberto.

### Ajustes

- Desligar o popup e voltar ao checkout externo: `pix.enabled: false` em `js/config.js`.
- Esconder a opção "Prefere pagar com cartão?": `pix.cardFallback: false`.
- Pedidos ficam em `~/domains/SEU-DOMINIO/private/orders/` (um arquivo por pedido, com plano, valor, UTMs e o e-mail, se a pessoa informar).
  Erros ficam em `private/orders/errors.log`.
- Mudou o `woovi.php`? Vale na hora, sem precisar reiniciar nada.
