/* =====================================================================
   CONFIGURAÇÃO DA LANDING PAGE
   ---------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar para trocar de produto.
   Textos, preços, links de checkout, imagens, depoimentos, garantia,
   perguntas e cores ficam todos aqui.

   - Imagens: coloque os arquivos na pasta /img e altere o caminho abaixo.
   - Preços: texto livre (ex.: "47,00"). Os valores abaixo são APENAS
     marcadores ("00,00") — troque pelos seus valores reais.
   - Links de checkout: cole a URL do seu checkout em cada plano.
   ===================================================================== */

window.LP_CONFIG = {

  /* ---------- SEO / Compartilhamento ---------- */
  seo: {
    title: "Bloquinhos Dobráveis Cristãos | +100 artes diferentes",
    description: "Mais de 100 artes de bloquinhos dobráveis cristãos com versículos e histórias bíblicas, em arquivo digital para imprimir e montar. Acesso imediato.",
    siteUrl: "https://www.seudominio.com.br/",       // URL final da página
    ogImage: "img/og.jpg"                    // use .jpg/.png (1200x630) para redes sociais
  },

  /* ---------- Cores principais ---------- */
  colors: {
    primary: "#5B3FD9",      // cor da marca (destaques, selos, títulos em destaque)
    primaryDark: "#3F27A8",
    cta: "#16A34A",          // cor dos botões de compra
    ctaDark: "#128A3E",
    text: "#101828",
    muted: "#667085",
    bgSoft: "#F5F3FF"        // fundo suave de algumas seções
  },

  /* ---------- Marca (aparece no topo e no rodapé) ---------- */
  brand: {
    name: "Sua Marca",
    footerText: "© 2026 Sua Marca. Todos os direitos reservados.",
    footerLinks: [
      { label: "Termos de uso", href: "#" },
      { label: "Política de privacidade", href: "#" }
    ]
  },

  /* ---------- Rastreamento (Meta Pixel e UTMify) ----------
     Os scripts em si ficam no <head> do index.html (blocos comentados).
     Aqui você só controla o evento disparado ao clicar em comprar. */
  /* ---------- Pagamento com Pix dentro da página (Woovi) ----------
     O botão abre um popup direto no QR Code. Depois de pago, a pessoa vai para obrigado.html,
     onde estão os links do Drive. O backend fica na pasta /api (PHP); a chave da Woovi e os
     links do Drive ficam no servidor, FORA do site (veja o README, seção "Pagamento com Pix"). */
  pix: {
    enabled: true,        // false = os botões abrem um checkout externo (checkoutUrl dos planos)
    endpoint: "api/"      // pasta do backend
  },

  /* Canal de atendimento mostrado na página de confirmação (opcional). Deixe url vazia para não mostrar.
     Exemplo: { text: "Falar com o suporte no WhatsApp", url: "https://wa.me/55DDDNUMERO" } */
  support: { text: "Falar com o suporte", url: "" },

  tracking: {
    fireInitiateCheckout: true,   // dispara fbq('track','InitiateCheckout') se o Pixel estiver instalado
    firePurchase: true,           // dispara fbq('track','Purchase') na página obrigado.html (se o Pixel estiver instalado)
    forwardQueryString: true      // repassa UTMs/parâmetros da URL para o link do checkout
  },

  /* ---------- Barra de oferta no topo (data de hoje + cronômetro) ----------
     A data mostrada é sempre a data atual do visitante.
     O cronômetro começa em "minutes" minutos a cada nova visita e para em 00:00.
     Use somente se a oferta realmente tiver prazo (veja README). */
  offer: {
    enabled: true,
    label: "OFERTA IMPERDÍVEL • SOMENTE HOJE",
    minutes: 15
  },

  /* ---------- SEÇÃO 1 — HERO ---------- */
  hero: {
    title: "Bloquinhos Dobráveis Cristãos <mark>+ de 100 artes diferentes</mark>",
    subtitle: "Artes prontas com versículos e histórias bíblicas para você imprimir e montar seus próprios bloquinhos dobráveis, com 1, 2 ou 3 miolos. Receba os arquivos digitais na hora.",
    image: "img/produtos.webp",
    imageAlt: "Todos os materiais que você vai receber",
    buttonText: "QUERO ACESSAR AGORA",
    trust: [
      { icon: "bolt",   text: "Acesso imediato" },
      { icon: "lock",   text: "Pagamento seguro" },
      { icon: "cloud",  text: "Produto 100% digital" }
    ]
  },

  /* ---------- SEÇÃO 2 — O QUE VOCÊ VAI RECEBER ---------- */
  content: {
    title: "Veja o que você vai receber",
    subtitle: "Uma prévia dos materiais que fazem parte do produto. Arraste para o lado para ver mais.",
    /* Imagens verticais (proporção sugerida 5:7). Pode ter quantas quiser. */
    images: [
      { src: "img/conteudo-01.jpg", alt: "Bloquinho Como Noé" },
      { src: "img/conteudo-02.jpg", alt: "Modelo ursinho, folha de montagem" },
      { src: "img/conteudo-03.jpg", alt: "Modelo coelhinho, folha de montagem" },
      { src: "img/conteudo-04.jpg", alt: "Bloquinho Como Daniel" },
      { src: "img/conteudo-05.jpg", alt: "Modelo capivara, folha de montagem" },
      { src: "img/conteudo-06.jpg", alt: "Folha de montagem Como Joquebede" },
      { src: "img/conteudo-07.jpg", alt: "Bloquinho Como Maria" },
      { src: "img/conteudo-08.jpg", alt: "Miolo Meu planejamento, ursinho" },
      { src: "img/conteudo-09.jpg", alt: "Miolo Anotações, coelhinho" },
      { src: "img/conteudo-10.jpg", alt: "Folha de montagem Como Ester" },
      { src: "img/conteudo-11.jpg", alt: "Bloquinho Como Ana" },
      { src: "img/conteudo-12.jpg", alt: "Miolo Meu planejamento, capivara" },
      { src: "img/conteudo-13.jpg", alt: "Miolo Anotações com pauta" },
      { src: "img/conteudo-14.jpg", alt: "Miolo liso, ursinho" },
      { src: "img/conteudo-15.jpg", alt: "Miolo liso, coelhinho" },
      { src: "img/conteudo-16.jpg", alt: "Miolo Importante e Para lembrar" },
      { src: "img/conteudo-17.jpg", alt: "Miolo liso, capivara" }
    ],
    autoplaySpeed: 0.6,  // velocidade do movimento automático (0 desliga). 0.4 = lento, 1 = rápido
    respectReducedMotion: false  // true = não anda sozinho quando o aparelho está com "reduzir animações"
  },

  /* ---------- SEÇÃO 3 — BÔNUS ---------- */
  bonuses: {
    title: "Bônus exclusivos",
    subtitle: "Presentes que acompanham o Plano Completo, sem custo adicional.",
    badge: "BÔNUS GRÁTIS",
    /* Selos de destaque exibidos em TODOS os bônus (lista vazia [] para ocultar).
       icon: "print" ou "list" */
    highlights: [
      { icon: "print", text: "PRONTO PARA IMPRIMIR" },
      { icon: "list",  text: "INCLUI PASSO A PASSO DA MONTAGEM" }
    ],
    items: [
      { image: "img/bonus-1.jpg", title: "Livro de Orações Infantil",  text: "Arquivo digital: você recebe a versão do menino e a versão da menina.", value: "" },
      { image: "img/bonus-2.jpg", title: "Mini Bíblia Chaveiro",  text: "Frases e Salmos da Bíblia. Arquivo digital.", value: "" },
      { image: "img/bonus-3.jpg", title: "Planner Semanal Capivara - 2027",  text: "Arquivo digital para organizar sua semana, com calendário 2027 e feriados.", value: "" }
      /* "value": valor percebido de cada bônus (ex.: "R$ 27,00"). Deixe "" para não exibir. */
    ]
  },

  /* ---------- SEÇÃO 4 — PLANOS ---------- */
  plans: {
    title: "Escolha seu plano",
    subtitle: "Pagamento único. Acesso imediato após a confirmação.",
    basic: {
      name: "Plano Básico",
      tagline: "Somente o produto principal",
      image: "img/plano-basico.jpg",        // imagem do produto acima do preço ("" para ocultar)
      imageAlt: "Exemplos do produto principal",
      price: "19,90",                       // << ALTERE (preço menor)
      currency: "R$",
      oldPrice: "67,90",                         // opcional: preço "de" riscado (ex.: "97,00")
      priceNote: "pagamento único",
      checkoutUrl: "#",                     // não usado: o checkout é o Pix (só vale com pix.enabled = false)
      buttonText: "QUERO O PLANO BÁSICO",
      features: [
        "Produto principal completo",
        "Acesso imediato após o pagamento",
        "Acesso pelo celular e computador",
        "Garantia de 30 dias"
      ]
    },
    complete: {
      name: "Plano Completo",
      tagline: "Produto principal + 3 bônus",
      ribbon: "MAIS VENDIDO",
      image: "img/produtos.webp",           // imagem do produto acima do preço ("" para ocultar)
      imageAlt: "Produto principal e os 3 bônus",
      price: "27,90",                       // << ALTERE (preço maior)
      currency: "R$",
      oldPrice: "97,00",                         // opcional
      priceNote: "pagamento único",
      checkoutUrl: "#",                     // não usado: o checkout é o Pix (só vale com pix.enabled = false)
      buttonText: "QUERO O PLANO COMPLETO",
      materialsCount: "4 materiais",         // destaque da quantidade recebida
      bonusesValue: "",                     // valor percebido dos bônus (ex.: "R$ 135,00"). "" oculta.
      features: [
        "Produto principal completo",
        "BÔNUS 1 — Livro de Orações Infantil (menino e menina) + passo a passo da montagem",
        "BÔNUS 2 — Mini Bíblia Chaveiro + passo a passo da montagem",
        "BÔNUS 3 — Planner Semanal Capivara - 2027 + passo a passo da montagem",
        "Acesso imediato após o pagamento",
        "Garantia de 30 dias"
      ]
    }
  },

  /* ---------- SEÇÃO 5 — AVALIAÇÕES ---------- */
  testimonials: {
    title: "O que dizem os clientes",
    subtitle: "Avaliações de quem já recebeu o material.",
    /* Enquanto não houver depoimentos reais, mantenha demo: true — a página
       mostra um aviso "Exemplo ilustrativo". Troque pelos reais e mude para false. */
    demo: false,
    demoLabel: "Exemplo ilustrativo — substitua por avaliação real",
    /* "productPhoto": foto enviada pelo cliente mostrando o produto (deixe "" para não exibir). */
    items: [
      { photo: "img/cliente-1.jpg", productPhoto: "img/avaliacao-1.jpg", name: "Jéssica Martins", stars: 5, text: "Um kit maravilhoso! Amei cada detalhe. Perfeito para organizar minhas anotações e fortalecer meus momentos com Deus. ❤️" },
      { photo: "img/cliente-2.jpg", productPhoto: "img/avaliacao-2.jpg", name: "Angélica Silva", stars: 5, text: "Que gracinha! 😍 Amei meu bloquinho, é lindo, delicado e muito caprichado. Já virou meu companheiro de anotações e momentos especiais!" },
      { photo: "img/cliente-3.jpg", productPhoto: "img/avaliacao-3.jpg", name: "Maria Eduarda", stars: 5, text: "Tudo muito lindo e delicado. A impressão ficou perfeita e é muito fácil de montar. Amei o resultado" },
      { photo: "img/cliente-4.jpg", productPhoto: "img/avaliacao-4.jpg", name: "Mirela Vieira", stars: 5, text: "Simplesmente amei! ❤️ Os materiais são lindos, muito bem feitos e chegaram exatamente como eu esperava. Tudo pensado nos mínimos detalhes. Com certeza vou comprar novamente. Super recomendo!" }
    ]
  },

  /* ---------- SEÇÃO 6 — GARANTIA ---------- */
  guarantee: {
    image: "img/garantia.svg",
    imageAlt: "Selo de garantia",
    title: "Garantia de 30 dias",
    text: "Baixe os arquivos e confira com calma. Se em até 30 dias após a compra você sentir que o material não é para você, é só pedir o reembolso e devolvemos o valor pago."
  },

  /* ---------- SEÇÃO 7 — PERGUNTAS FREQUENTES ---------- */
  faq: {
    title: "Perguntas frequentes",
    items: [
      { q: "Como vou receber meu produto?",    a: "Assim que o Pix é confirmado, você é levado automaticamente para uma página com o link do Google Drive para baixar os arquivos. Guarde o endereço dessa página para acessar de novo quando quiser." },
      { q: "O produto é físico ou digital?",   a: "É 100% digital. Não há envio pelos Correios: todo o conteúdo é liberado online." },
      { q: "Como faço para acessar os arquivos?", a: "Na página de confirmação, toque no botão para abrir a pasta no Google Drive e baixe os arquivos. Depois é só imprimir e montar, seguindo o passo a passo." },
      { q: "Posso acessar pelo celular?",      a: "Sim. O conteúdo pode ser acessado pelo celular, tablet ou computador." },
      { q: "Como funciona a garantia?",        a: "Você tem 30 dias de garantia, contados a partir da data da compra. Se não ficar satisfeito, é só solicitar o reembolso dentro desse prazo pelo nosso canal de atendimento, e devolvemos o valor pago." }
    ]
  },

  /* ---------- Chamada final e rodapé ---------- */
  finalCta: {
    title: "Pronto para começar?",
    text: "Garanta seu acesso agora e comece hoje mesmo.",
    buttonText: "ESCOLHER MEU PLANO"
  },

  /* ---------- Barra fixa inferior (mobile) ---------- */
  stickyBar: {
    enabled: false,   // true = mostra a barra fixa de compra no rodapé (mobile)
    plan: "complete",            // "complete" ou "basic": qual plano aparece na barra
    label: "Plano Completo",
    buttonText: "COMPRAR"
  }
};
