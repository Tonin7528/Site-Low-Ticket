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

## Pagamento com Pix dentro da página (AbacatePay)

Ao clicar em "Escolher meu plano", o popup abre **direto no QR Code e no Pix copia e cola**, sem pedir nenhum dado.
Quando o pagamento cai, a tela confirma sozinha e libera os links do Google Drive.
Se a pessoa fechar o popup e abrir de novo, o mesmo Pix é retomado (não cria cobrança duplicada); se já tiver pago, os arquivos aparecem.

**Como funciona:** o navegador chama os arquivos PHP da pasta `api/`, que falam com a AbacatePay. O pagamento só é aceito
depois que o servidor pergunta diretamente à AbacatePay, e o preço é definido no servidor (`api/config.php`).

### Configuração

1. Abra `api/config.php`: já está com a chave de **teste**. Cole os links do Drive de cada plano (`files`).
2. Confira a instalação em `https://SEU-DOMINIO/api/health.php?k=CODIGO` (o código está em `webhook_token` no `config.php`).
   Deve aparecer `abacatepay: chave aceita`.
3. Faça um teste: clique num plano e veja o QR Code. No ambiente de teste, simule o pagamento chamando
   `POST /v1/pixQrCode/simulate-payment?id=ID_DO_PIX` (pelo painel ou pela API da AbacatePay).

### Antes de vender de verdade

- Troque a chave de teste pela de produção e mova o arquivo para **fora do site**: `~/domains/SEU-DOMINIO/private/config.php`
  (se esse arquivo existir, ele é usado no lugar do `api/config.php`). Apague a chave de teste na AbacatePay.
- Preços em **centavos** (R$ 9,90 = `990`). Se mudar, mude também em `js/config.js`.

### Ajustes

- Desligar o popup e voltar a um checkout externo: `pix.enabled: false` em `js/config.js` e preencher `checkoutUrl` dos planos.
- Pedidos ficam em `~/domains/SEU-DOMINIO/private/orders/`. Erros ficam em `private/orders/errors.log`.
