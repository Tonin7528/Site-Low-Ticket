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

## Meta Pixel e UTMify (opcional)
No `index.html`, dentro do `<head>`, há dois blocos comentados. Cole o ID do Pixel / scripts da UTMify e remova os comentários.
- O clique em comprar dispara `InitiateCheckout` se o Pixel estiver ativo.
- O evento `Purchase` é disparado na página `obrigado.html`, uma vez por pedido, se o Pixel estiver ativo.

## Antes de publicar
- Troque o texto "Exemplo ilustrativo" dos depoimentos por avaliações reais.
- Confirme que a garantia de 30 dias e o canal de suporte citado no FAQ batem com o que você realmente oferece.
- Atualize `seo.siteUrl`, o link canônico no `index.html` e as páginas de Termos/Privacidade no rodapé.

---

## Pagamento com Pix dentro da página (Woovi)

O Pix é o **único checkout**. Ao clicar em "Escolher meu plano", o popup abre **direto no QR Code e no Pix copia e cola**,
sem pedir nenhum dado (nem e-mail). Quando o pagamento cai, a pessoa é levada para a página **`obrigado.html`**, que mostra
o botão com o link do Google Drive. Essa página é o acesso dela: ela pode guardar nos favoritos e abrir de novo quando quiser.
Se ela fechar o popup e abrir de novo, o mesmo Pix é retomado (não cria cobrança duplicada); se já tiver pago, vai direto para a confirmação.

**Como funciona:** o navegador chama os arquivos PHP da pasta `api/`, que falam com a Woovi. A chave da Woovi (AppID),
os preços e os links do Drive ficam num arquivo **fora** do `public_html`, nunca no site nem no GitHub.
O pagamento só é aceito depois que o servidor pergunta diretamente à Woovi, e os links só são entregues para pedidos pagos.

### Instalação (uma vez só)

1. **Woovi:** no painel, em *API/Plugins*, crie uma API e copie o **AppID**.
2. **Servidor (SSH):**
   ```
   cd ~/domains/SEU-DOMINIO
   mkdir -p private
   cp public_html/api/woovi.config.example.php private/woovi.php
   chmod 600 private/woovi.php
   nano private/woovi.php
   ```
   Preencha: `app_id`, `webhook_token` (gere um com `openssl rand -hex 24`) e os links do Drive de cada plano.
   Os preços ficam em **centavos** (R$ 19,90 = `1990`). Se mudar o valor, mude também em `js/config.js`.
3. **Verifique a instalação:** abra `https://SEU-DOMINIO/api/health.php?k=SEU_TOKEN`. Todos os itens devem estar `ok`.
4. **Webhook na Woovi:** em *API/Plugins > Webhooks*, cadastre a URL `https://SEU-DOMINIO/api/webhook.php?k=SEU_TOKEN`
   para o evento de cobrança paga (`OPENPIX:CHARGE_COMPLETED`).
5. **Teste:** deixe um plano com `100` centavos no `woovi.php`, faça uma compra de verdade com o seu Pix e confira o popup,
   a página de confirmação e o link do Drive. Depois volte ao preço normal.

### Ajustes

- Desligar o popup e voltar a um checkout externo: `pix.enabled: false` em `js/config.js` e preencher `checkoutUrl` dos planos.
- Botão de suporte na página de confirmação: `support.url` em `js/config.js` (ex.: link do WhatsApp).
- Pedidos ficam em `~/domains/SEU-DOMINIO/private/orders/` (um arquivo por pedido, com plano, valor e UTMs).
  Erros ficam em `private/orders/errors.log`.
- Mudou o `woovi.php`? Vale na hora, sem precisar reiniciar nada.
