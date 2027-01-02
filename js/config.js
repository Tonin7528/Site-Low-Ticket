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
    title: "Adesivos Personalizados para Capa de Caderno | Editáveis no Canva",
    description: "Adesivos e capas de caderno personalizados com o nome que você quiser. Modelos prontos, editáveis no Canva e prontos para imprimir. Acesso imediato.",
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
  /* ---------- Pagamento com Pix dentro da página (AbacatePay) ----------
     O backend fica na pasta /api (PHP). A chave da AbacatePay e os links dos arquivos ficam
     no servidor, FORA do site (veja o README, seção "Pagamento com Pix"). */
  pix: {
    enabled: true,        // false = os botões voltam a abrir o checkout externo (checkoutUrl)
    endpoint: "api/",     // pasta do backend
    cardFallback: false   // mostra "Prefere pagar com cartão?" no popup, levando ao checkoutUrl do plano
  },

  tracking: {
    fireInitiateCheckout: true,   // dispara fbq('track','InitiateCheckout') se o Pixel estiver instalado
    firePurchase: true,           // dispara fbq('track','Purchase') quando o Pix é confirmado (se o Pixel estiver instalado)
    forwardQueryString: true      // repassa UTMs/parâmetros da URL para o link do checkout
  },

  /* ---------- Barra de oferta no topo (data de hoje + cronômetro) ----------
     A data mostrada é sempre a data atual do visitante.
     O cronômetro começa em "minutes" minutos a cada nova visita e para em 00:00.
     Use somente se a oferta realmente tiver prazo (veja README). */
  offer: {
    enabled: false,   // false = sem a faixa vermelha de oferta no topo
    label: "OFERTA IMPERDÍVEL • SOMENTE HOJE",
    minutes: 15
  },

  /* ---------- SEÇÃO 1 — HERO ---------- */
  hero: {
    title: "Adesivos personalizados para <mark>capa de caderno</mark> e muito mais, com o nome que você quiser",
    subtitle: "",   // vazio = sem subtítulo abaixo do título
    image: "img/hero-adesivos.webp",
    imageAlt: "Exemplos de adesivos e capas de caderno personalizados",
    buttonText: "QUERO MEUS ADESIVOS",
    trust: [
      { icon: "check",  text: "Editável no Canva" },
      { icon: "print",  text: "Pronto para imprimir" },
      { icon: "bolt",   text: "Sem precisar saber design" }
    ]
  },

  /* ---------- "FALA A VERDADE" + "A BOA NOTÍCIA" ---------- */
  truth: {
    title: "Fala a verdade...",
    intro: "Você quer cadernos e materiais com o nome e a cara de quem usa, mas sempre trava na hora de começar.",
    items: [
      "Não sei por onde começar",
      "Não tenho tempo de criar arte por arte",
      "Só de pensar em criar do zero, eu já travo",
      "Tenho medo de não ficar com acabamento bonito"
    ],
    closing: "E enquanto você adia, o caderno continua igual a todos os outros.",
    goodNewsTitle: "A boa notícia?",
    goodNewsText: "Você não precisa criar <b>nada do zero!</b>",
    packTitle: "Conheça o Pack de Adesivos Personalizados",
    packText: "Modelos prontos em vários temas e estilos. É só trocar o nome e imprimir."
  },

  /* ---------- SEÇÃO 2 — O QUE VOCÊ VAI RECEBER ---------- */
  content: {
    title: "Veja o que você vai receber",
    subtitle: "Modelos prontos em vários temas e estilos. É só trocar o nome e imprimir.",
    checklist: [
      "Modelos em vários temas e estilos",
      "Tamanhos para cada tipo de caderno e material",
      "Troque nome, turma e matéria em poucos minutos",
      "Editável no Canva",
      "Arquivos prontos para imprimir"
    ],
    /* Segundo carrossel (imagens verticais): capas de caderno extras */
    extra: {
      text: "Você também recebe +170 capas de caderno personalizadas para você oferecer junto e aumentar o valor do pedido.",
      ratio: "4 / 5",   /* proporção das imagens (largura / altura) */
      images: [
        { src: "img/capa-01.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-02.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-03.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-04.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-05.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-06.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-07.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-08.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-09.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-10.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-11.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-12.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-13.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-14.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-15.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-16.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-17.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-18.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-19.webp", alt: "Exemplo de capa de caderno personalizada" },
        { src: "img/capa-20.webp", alt: "Exemplo de capa de caderno personalizada" }
      ]
    },
    /* Imagens verticais (proporção sugerida 5:7). Pode ter quantas quiser. */
    images: [
      { src: "img/adesivo-01.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-02.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-03.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-04.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-05.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-06.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-07.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-08.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-09.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-10.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-11.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-12.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-13.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-14.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-15.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-16.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-17.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-18.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-19.webp", alt: "Exemplo de modelo personalizado" },
      { src: "img/adesivo-20.webp", alt: "Exemplo de modelo personalizado" }
    ],
    autoplaySpeed: 0.9,  // velocidade do movimento automático (0 desliga). 0.5 = lento, 1.5 = rápido
    respectReducedMotion: false  // true = não anda sozinho quando o aparelho está com "reduzir animações"
  },

  /* ---------- PASSO A PASSO ---------- */
  steps: {
    title: "Do modelo ao caderno pronto em 4 passos",
    badge: "Tudo isso em poucos minutos",
    items: [
      { title: "Escolha o modelo", text: "Veja os temas e escolha o que combina com você ou com quem vai ganhar." },
      { title: "Troque o nome", text: "Abra no Canva e troque nome, turma e matéria." },
      { title: "Imprima o arquivo", text: "Imprima em casa ou na gráfica, em papel adesivo ou papel comum." },
      { title: "Cole e aproveite", text: "Recorte, aplique no caderno ou no material e pronto." }
    ]
  },

  /* ---------- O QUE MUDA ---------- */
  benefits: {
    title: "O que muda quando você já começa com tudo pronto?",
    items: [
      "Você economiza horas de criação",
      "Já começa com um catálogo cheio de opções",
      "Resultado com cara de profissional",
      "Troca o nome em minutos, sem erro",
      "Sobra tempo para o que importa: usar e presentear"
    ]
  },

  /* ---------- VÍDEOS (como editar) ---------- */
  videos: [
    {
      title: "Fácil e rápido de editar",
      text: "É só abrir no Canva, trocar nome, turma e matéria e pronto. Veja como funciona:",
      src: "video/editar-etiqueta.mp4",
      poster: "img/video-editar-etiqueta.webp",
      label: "Vídeo mostrando como editar um adesivo no Canva"
    },
    {
      title: "Capas de caderno também são fáceis de editar",
      text: "",
      src: "video/editar-capa.mp4",
      poster: "img/video-editar-capa.webp",
      label: "Vídeo mostrando como editar uma capa de caderno no Canva"
    }
  ],

  /* ---------- PARA QUEM É ---------- */
  forYou: {
    title: "Esse pack é para você que:",
    items: [
      "Quer personalizar o caderno e o material dos filhos",
      "Gosta de presentear com algo feito com carinho",
      "Ama papelaria personalizada",
      "Quer um resultado bonito sem precisar entender de design"
    ],
    closing: "Comece agora, sem criar uma única arte do zero."
  },

  /* ---------- E TEM MAIS ---------- */
  more: {
    kicker: "E tem mais...",
    title: "Você recebe tudo pra começar com mais segurança",
    items: [
      "Tutoriais rápidos de edição + impressão",
      "Tutorial de aplicação das capas",
      "Suporte exclusivo de aluno para tirar dúvidas",
      "Acesso vitalício ao pack"
    ],
    closingTitle: "A gente pensou em tudo.",
    closingText: "E pra facilitar ainda mais suas vendas, você também recebe <b>catálogos editáveis de etiquetas + capas de caderno</b>.",
    closingNote: "Você só envia pra cliente e deixa ela escolher.",
    image: "img/catalogo-2.webp",
    imageAlt: "Catálogo de etiquetas com os temas disponíveis"
  },

  /* ---------- EMBALAGEM ---------- */
  packaging: {
    title: "Arte para embalagem",
    titleAccent: "personalizada + tag de entrega",
    text: "Surpreenda seus clientes! Receba modelos editáveis de cartão e tag para tornar suas entregas ainda mais especiais e profissionais.",
    image: "img/embalagem.webp",
    imageAlt: "Exemplo de embalagem com cartão personalizado e etiquetas"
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
    /* Sem bônus por enquanto: a seção some sozinha quando a lista está vazia. */
    items: [
      /* "value": valor percebido de cada bônus (ex.: "R$ 27,00"). Deixe "" para não exibir. */
    ]
  },

  /* ---------- SEÇÃO 4 — PLANOS ---------- */
  plans: {
    title: "Escolha seu plano",
    subtitle: "Pagamento único. Acesso imediato após a confirmação.",
    basic: {
      name: "Plano Básico",
      tagline: "Só o pack de adesivos",
      image: "img/plano-basico.webp",        // imagem do produto acima do preço ("" para ocultar)
      imageAlt: "Exemplos do pack",
      price: "9,90",                        // << ALTERE (preço menor)
      currency: "R$",
      oldPrice: "67,90",                         // opcional: preço "de" riscado (ex.: "97,00")
      priceNote: "pagamento único",
      checkoutUrl: "https://pay.cakto.com.br/s24vmdn",                     // link do checkout do Plano Básico
      buttonText: "QUERO O PLANO BÁSICO",
      features: [
        "Pack de adesivos personalizados",
        "Editável no Canva",
        "Arquivos prontos para imprimir",
        "Vários temas e tamanhos",
        "Acesso imediato após o pagamento",
        "Garantia de 30 dias"
      ],
      /* itens que NÃO vêm neste plano (aparecem riscados, para mostrar o que o Completo tem a mais) */
      notIncluded: [
        "+170 capas de caderno personalizadas",
        "Catálogos editáveis + arte para embalagem e tag",
        "Tutoriais e suporte exclusivo de aluno"
      ]
    },
    complete: {
      name: "Plano Completo",
      tagline: "Tudo incluso: adesivos + capas + bônus",
      ribbon: "MAIS VENDIDO",
      image: "img/produtos.webp",           // imagem do produto acima do preço ("" para ocultar)
      imageAlt: "Adesivos e capas de caderno personalizados",
      price: "19,90",                       // << ALTERE (preço maior)
      currency: "R$",
      oldPrice: "97,00",                         // opcional
      priceNote: "pagamento único",
      checkoutUrl: "https://pay.cakto.com.br/379jd96_1461715",                     // link do checkout do Plano Completo
      buttonText: "QUERO O PLANO COMPLETO",
      materialsCount: "Tudo incluso",         // destaque da quantidade recebida
      materialsNote: "pack + capas + catálogos + suporte",
      bonusesValue: "",                     // valor percebido dos bônus (ex.: "R$ 135,00"). "" oculta.
      features: [
        "Tudo do Plano Básico",
        "+170 capas de caderno personalizadas",
        "Bônus: catálogos editáveis de etiquetas + capas",
        "Bônus: arte para embalagem + tag de entrega",
        "Bônus: tutoriais de edição, impressão e aplicação das capas",
        "Bônus: suporte exclusivo de aluno",
        "Acesso vitalício ao pack",
        "Garantia de 30 dias"
      ]
    }
  },

  /* ---------- SEÇÃO 5 — AVALIAÇÕES ---------- */
  testimonials: {
    title: "Quem começou já está tendo esses resultados:",
    subtitle: "",
    /* Cada card: "label" = texto da faixa roxa, "image" = print da conversa (destaque amarelo feito na própria imagem).
       Use só prints reais e autorizados. Lista vazia = a seção some sozinha. */
    items: [
      { label: "Recuperou o investimento rápido", image: "img/dep-2.webp", alt: "Mensagem de cliente contando que já fez a primeira venda no dia seguinte à compra" },
      { label: "Começou mesmo sem saber design", image: "img/dep-3.webp", alt: "Comentário de cliente dizendo que não é designer e que o material é simples de usar" },
      { label: "Aumentou o pedido: etiquetas + capas", image: "img/dep-4.webp", alt: "Mensagem de cliente contando que aumentou o faturamento com as capas de caderno" }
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
      { q: "Como vou receber meu produto?", a: "Assim que o Pix é confirmado, você é levado automaticamente para uma página com o link do Google Drive para baixar os arquivos. Guarde o endereço dessa página para acessar de novo quando quiser." },
      { q: "O produto é físico ou digital?", a: "É 100% digital. Não há envio pelos Correios: os arquivos são liberados online, na hora." },
      { q: "Preciso saber mexer no Canva ou entender de design?", a: "Não. Os modelos já vêm prontos. Você só abre, troca o nome e as informações e imprime." },
      { q: "Preciso pagar pelo Canva?", a: "Os modelos são editáveis no Canva. Você pode abrir com uma conta gratuita do Canva." },
      { q: "Consigo editar pelo celular?", a: "Sim. É possível editar pelo aplicativo do Canva no celular, no tablet ou no computador." },
      { q: "Posso imprimir em impressora comum?", a: "Sim. Você pode imprimir em casa ou levar o arquivo a uma gráfica. Para adesivos, use papel adesivo." },
      { q: "Quais materiais consigo personalizar?", a: "Capas de caderno, adesivos e outros materiais, conforme os modelos incluídos em cada plano." },
      { q: "Como funciona a garantia?", a: "Você tem 30 dias de garantia, contados a partir da data da compra. Se não ficar satisfeito, é só pedir o reembolso dentro desse prazo e devolvemos o valor pago." }
    ]
  },

  /* ---------- Chamada final e rodapé ---------- */
  finalCta: {
    title: "Pronto para começar?",
    text: "Escolha seu plano e comece a personalizar hoje mesmo.",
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
