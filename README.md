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
