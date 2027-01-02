/* =====================================================================
   LANDING PAGE — LÓGICA
   Monta a página a partir de js/config.js e ativa carrossel, accordion,
   barra fixa, links de checkout e eventos de rastreamento.
   Normalmente você NÃO precisa editar este arquivo.
   ===================================================================== */
(function () {
  "use strict";

  var C = window.LP_CONFIG;
  if (!C) { console.error("js/config.js não encontrado."); return; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var icon = function (n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };

  /* ---------- Cores ---------- */
  var root = document.documentElement.style;
  var map = { primary: "--primary", primaryDark: "--primary-dark", cta: "--cta", ctaDark: "--cta-dark", text: "--text", muted: "--muted", bgSoft: "--bg-soft" };
  Object.keys(map).forEach(function (k) { if (C.colors && C.colors[k]) root.setProperty(map[k], C.colors[k]); });

  /* ---------- SEO dinâmico (os meta do HTML já servem de base) ---------- */
  if (C.seo) {
    if (C.seo.title) document.title = C.seo.title;
    setMeta('meta[name="description"]', C.seo.description);
    setMeta('meta[property="og:title"]', C.seo.title);
    setMeta('meta[property="og:description"]', C.seo.description);
    setMeta('meta[property="og:image"]', C.seo.ogImage);
    var can = $('link[rel="canonical"]'); if (can && C.seo.siteUrl) can.href = C.seo.siteUrl;
  }
  function setMeta(sel, v) { var m = $(sel); if (m && v) m.setAttribute("content", v); }

  /* ---------- Helpers ---------- */
  function checkoutUrl(plan) {
    var url = C.plans[plan].checkoutUrl || "";
    if (url && url !== "#" && C.tracking && C.tracking.forwardQueryString && location.search) {
      url += (url.indexOf("?") > -1 ? "&" : "?") + location.search.replace(/^\?/, "");
    }
    return url;
  }
  function buyBtn(plan, text, extra) {
    return '<a class="btn ' + (extra || "") + '" href="#" data-buy="' + plan + '">' + text + "</a>";
  }
  function stars(n) {
    var s = '<span class="stars" role="img" aria-label="' + n + ' de 5 estrelas">';
    for (var i = 1; i <= 5; i++) s += '<svg class="ico' + (i > n ? " off" : "") + '" aria-hidden="true"><use href="#i-star"/></svg>';
    return s + "</span>";
  }
  function head(t, s) { return '<div class="section__head reveal"><h2>' + t + "</h2>" + (s ? "<p>" + s + "</p>" : "") + "</div>"; }
  function img(src, alt, eager) { return '<img src="' + src + '" alt="' + (alt || "") + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + ">"; }

  /* ---------- Render ---------- */
  // Barra de oferta (topo): data de hoje + cronômetro
  var offerBox = $("#topbar");
  if (C.offer && C.offer.enabled) {
    var d = new Date(), months = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
    var days = ["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
    var dateTxt = "Hoje, " + d.getDate() + " de " + months[d.getMonth()] + " de " + d.getFullYear();
    offerBox.innerHTML =
      '<div class="container topbar__inner">' +
        '<div class="topbar__text"><strong>' + C.offer.label + '</strong><span>' + dateTxt + "</span></div>" +
        '<div class="topbar__timer" role="timer" aria-label="Tempo restante da oferta"><small>termina em</small><b id="timer">--:--</b></div>' +
      "</div>";
    var total = (Number(C.offer.minutes) || 15) * 60, endAt;
    try { endAt = Number(sessionStorage.getItem("lp_offer_end")); } catch (_) {}
    if (!endAt || endAt < Date.now() - 1000 * 60 * 60) { endAt = Date.now() + total * 1000; try { sessionStorage.setItem("lp_offer_end", String(endAt)); } catch (_) {} }
    var timerEl = $("#timer");
    (function tickTimer() {
      var left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
      var mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
      timerEl.textContent = mm + ":" + ss;
      if (left > 0) setTimeout(tickTimer, 250);
    })();
  } else { offerBox.style.display = "none"; }

  // 1. HERO
  var h = C.hero;
  $("#hero").innerHTML =
    '<div class="container hero__inner">' +
      "<h1>" + h.title + "</h1>" +
      (h.subtitle ? '<p class="hero__sub">' + h.subtitle + "</p>" : "") +
      '<ul class="trust hero__trust">' + h.trust.map(function (t) { return "<li>" + icon(t.icon) + t.text + "</li>"; }).join("") + "</ul>" +
      '<div class="hero__img"><img src="' + h.image + '" alt="' + h.imageAlt + '" width="1000" height="615" fetchpriority="high"></div>' +
      '<div class="hero__cta">' +
        '<a class="btn btn--pulse" href="#plano-completo" data-scroll>' + h.buttonText + "</a>" +
      "</div>" +
    "</div>";

  // 1b. A BOA NOTÍCIA
  var tr = C.truth;
  $("#boanoticia").innerHTML =
    '<div class="container reveal"><h2>' + tr.goodNewsTitle + "</h2><p>" + tr.goodNewsText + "</p></div>";

  // 2. CONTEÚDO (carrossel)
  var ct = C.content;
  // As imagens do carrossel só começam a baixar perto de aparecer na tela (ou logo depois da página carregar),
  // para não competir com o topo do site. O src fica em data-src até lá.
  function cimg(src, alt) { return '<img data-src="' + src + '" alt="' + (alt || "") + '" width="480" height="300" decoding="async" fetchpriority="low" draggable="false">'; }
  function carouselItem(i, hidden) { return '<div class="carousel__item"' + (hidden ? ' aria-hidden="true"' : "") + ">" + cimg(i.src, hidden ? "" : i.alt) + "</div>"; }
  // Três faixas que andam sozinhas, sem parar, em sentidos alternados (esquerda, direita, esquerda).
  // Cada faixa usa as mesmas artes em outra ordem, para não ficarem lado a lado iguais.
  var imgsA = ct.images.slice(), n3 = Math.floor(imgsA.length / 3);
  var imgsB = imgsA.slice(n3).concat(imgsA.slice(0, n3)).reverse();
  var imgsC = imgsA.slice(2 * n3).concat(imgsA.slice(0, 2 * n3));
  function marquee(list, dir) {
    return '<div class="marquee" data-dir="' + dir + '" aria-hidden="' + (dir > 0 ? "false" : "true") + '">' +
      '<div class="marquee__row">' + list.map(function (i) { return carouselItem(i, false); }).join("") +
      list.map(function (i) { return carouselItem(i, true); }).join("") + "</div></div>";
  }
  $("#conteudo").innerHTML =
    '<div class="container"><div class="pack reveal"><h2>' + tr.packTitle + "</h2><p>" + tr.packText + "</p></div></div>" +
    '<div class="carousel reveal" role="group" aria-roledescription="carrossel" aria-label="' + ct.title + '">' +
      marquee(imgsA, 1) + marquee(imgsB, -1) + marquee(imgsC, 1) +
    "</div>" +
    (ct.checklist && ct.checklist.length ? '<div class="container"><ul class="checks reveal">' + ct.checklist.map(function (x) { return "<li>" + icon("check") + "<span>" + x + "</span></li>"; }).join("") + "</ul></div>" : "");

  // Segundo carrossel (vertical): capas de caderno extras, logo abaixo da lista
  var ex = ct.extra;
  if (ex && ex.images && ex.images.length) {
    var eA = ex.images.slice(), e3 = Math.floor(eA.length / 3);
    var eB = eA.slice(e3).concat(eA.slice(0, e3)).reverse();
    var eC = eA.slice(2 * e3).concat(eA.slice(0, 2 * e3));
    $("#conteudo").insertAdjacentHTML("beforeend",
      '<div class="container"><h2 class="extra__text reveal">' + ex.text + "</h2></div>" +
      '<div class="carousel carousel--tall reveal" style="--ratio:' + (ex.ratio || "4 / 5") + '" role="group" aria-roledescription="carrossel" aria-label="Capas de caderno">' +
        marquee(eA, 1) + marquee(eB, -1) + marquee(eC, 1) + "</div>");
  }


  // 2b. PASSOS, O QUE MUDA, PARA QUEM É
  var st = C.steps, bn = C.benefits, fy = C.forYou;
  // Ilustrações simples (SVG próprio) de cada passo
  var stepArt = [
    '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="38" height="44" rx="5" fill="#fff" stroke="#CBD5E1" stroke-width="2"/><g fill="#94A3B8"><circle cx="14" cy="10" r="2"/><circle cx="22" cy="10" r="2"/><circle cx="30" cy="10" r="2"/><circle cx="38" cy="10" r="2"/></g><rect x="14" y="20" width="26" height="16" rx="3" fill="#86EFAC"/><path d="M14 36l8-8 6 5 5-4 7 7z" fill="#22C55E"/><circle cx="34" cy="25" r="2.5" fill="#FDE047"/><rect x="14" y="41" width="22" height="3" rx="1.5" fill="#CBD5E1"/><rect x="14" y="47" width="16" height="3" rx="1.5" fill="#CBD5E1"/><path d="M40 34c0-2 3-2 3 0v9l3-1c2-1 3 1 2 3l-4 9c-1 2-2 3-4 3h-5c-2 0-3-1-4-3l-4-8c-1-2 1-3 3-2l3 3z" fill="#FDBA74" stroke="#F59E0B" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gEd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#06B6D4"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs><rect x="6" y="8" width="42" height="42" rx="12" fill="url(#gEd)"/><rect x="17" y="17" width="20" height="5" rx="2.5" fill="#fff" opacity=".95"/><rect x="17" y="27" width="14" height="4" rx="2" fill="#fff" opacity=".7"/><g transform="rotate(35 46 42)"><rect x="42" y="20" width="9" height="30" rx="2" fill="#FACC15"/><rect x="42" y="20" width="9" height="6" rx="2" fill="#F472B6"/><path d="M42 50h9l-4.5 9z" fill="#FDE68A"/><path d="M45 56h3l-1.5 3z" fill="#334155"/></g><path d="M55 8l1.6 3.6L60 13l-3.4 1.4L55 18l-1.6-3.6L50 13l3.4-1.4z" fill="#FACC15"/></svg>',
    '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="6" width="32" height="20" rx="3" fill="#fff" stroke="#CBD5E1" stroke-width="2"/><rect x="6" y="22" width="52" height="24" rx="7" fill="#64748B"/><rect x="10" y="26" width="44" height="6" rx="3" fill="#94A3B8"/><rect x="16" y="38" width="32" height="20" rx="3" fill="#fff" stroke="#CBD5E1" stroke-width="2"/><rect x="21" y="44" width="22" height="3" rx="1.5" fill="#CBD5E1"/><rect x="21" y="50" width="14" height="3" rx="1.5" fill="#CBD5E1"/><circle cx="50" cy="30" r="2.5" fill="#4ADE80"/></svg>',
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M30 24h26l-3 30H33z" fill="#F472B6"/><path d="M36 24v-4a7 7 0 0114 0v4" fill="none" stroke="#DB2777" stroke-width="3" stroke-linecap="round"/><rect x="20" y="16" width="24" height="24" rx="3" fill="#FACC15" transform="rotate(-10 32 28)"/><path d="M28 20l4 9M36 19l-2 10" stroke="#B45309" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M4 46c6-2 14-1 20 2l8 2c3 1 2 5-1 5h-8l-5-1c-4 2-10 3-14 1z" fill="#FDBA74" stroke="#F59E0B" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  ];
  var clockSvg = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="22" r="13" fill="#fff" stroke="#EF4444" stroke-width="3.5"/><path d="M20 14v8l5 3" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10l6-5M34 10l-6-5" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/><path d="M12 36l-3 3M28 36l3 3" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var cycleSvg = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 15a9 9 0 0115-6l3 3M25 17a9 9 0 01-15 6l-3-3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 5v7h-7M7 27v-7h7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $("#passos").innerHTML =
    '<div class="container">' +
    '<p class="steps__badge steps__badge--first reveal"><span class="steps__clock">' + clockSvg + "</span><span>" + st.badge + "</span></p>" +
    '<div class="steps__wrap"><ol class="steps">' + st.items.map(function (s, i) {
      return '<li class="step step--' + (i + 1) + ' reveal"><span class="step__n">Passo ' + (i + 1) + "</span><h3>" + s.title + "</h3><p>" + s.text + '</p><span class="step__art">' + (stepArt[i] || "") + "</span></li>";
    }).join("") + '</ol><span class="steps__cycle" aria-hidden="true">' + cycleSvg + "</span></div></div>";
  // Vídeos de "como editar" (vertical, feitos para celular). Tocam sozinhos, sem som, só enquanto estão na tela.
  var vids = C.videos || [];
  if (vids.length) {
    $("#videos").innerHTML = '<div class="container">' + vids.map(function (v) {
      return '<div class="vid reveal">' + '<div class="pack"><h2>' + v.title + "</h2>" + (v.text ? "<p>" + v.text + "</p>" : "") + "</div>" +
        '<div class="vid__frame"><video muted loop playsinline preload="none" poster="' + v.poster + '" data-src="' + v.src + '" aria-label="' + v.label + '" width="480" height="974"></video>' +
        '<button type="button" class="vid__btn" aria-label="Tocar ou pausar o vídeo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></button></div></div>';
    }).join("") + "</div>";
    [].forEach.call(document.querySelectorAll("#videos video"), function (vd) {
      var btn = vd.nextElementSibling, frame = vd.parentNode, userPaused = false;
      function load() { if (!vd.getAttribute("src")) { vd.src = vd.getAttribute("data-src"); } }
      vd.muted = true; vd.defaultMuted = true; vd.setAttribute("muted", ""); vd.setAttribute("playsinline", ""); vd.setAttribute("webkit-playsinline", "");
      function play() { load(); vd.muted = true; var p = vd.play(); if (p && p.catch) p.catch(function () { vd.addEventListener("canplay", function once() { vd.removeEventListener("canplay", once); if (inView && !userPaused) play(); }); }); }
      var inView = false;
      // Se o navegador bloquear o play automatico, tenta de novo no primeiro toque ou rolagem.
      function kick() { if (inView && !userPaused && vd.paused) play(); }
      ["touchstart", "scroll", "click"].forEach(function (ev) { window.addEventListener(ev, kick, { passive: true }); });
      vd.addEventListener("play", function () { frame.classList.add("is-playing"); });
      vd.addEventListener("pause", function () { frame.classList.remove("is-playing"); });
      frame.addEventListener("click", function () {
        if (vd.paused) { userPaused = false; play(); } else { userPaused = true; vd.pause(); }
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          en.forEach(function (x) {
            inView = x.isIntersecting; if (inView) { if (!userPaused) play(); } else if (!vd.paused) { vd.pause(); }
          });
        }, { threshold: 0.35 }).observe(vd);
      }
    });
  }
  $("#paraquem").innerHTML =
    '<div class="container">' + head(fy.title, "") +
    '<ul class="checks reveal">' + fy.items.map(function (x) { return "<li>" + icon("check") + "<span>" + x + "</span></li>"; }).join("") + "</ul>" +
    '<p class="truth__closing reveal">' + fy.closing + "</p></div>";

  // E tem mais
  var mo = C.more;
  if (mo) {
    $("#temmais").innerHTML = '<div class="container">' +
      '<div class="more__head reveal"><span class="more__kicker">' + mo.kicker + '</span><h2>' + mo.title + "</h2></div>" +
      '<ul class="checks reveal">' + mo.items.map(function (x) { return "<li>" + icon("check") + "<span>" + x + "</span></li>"; }).join("") + "</ul>" +
      '<div class="more__end reveal"><h3>' + mo.closingTitle + "</h3><p>" + mo.closingText + '</p><p class="more__note">' + mo.closingNote + "</p>" +
      '<img class="more__img" src="' + mo.image + '" alt="' + mo.imageAlt + '" width="1000" height="690" loading="lazy" decoding="async"></div></div>';
  }

  // Arte para embalagem
  var pk = C.packaging;
  if (pk) {
    $("#embalagem").innerHTML = '<div class="container"><div class="pkg reveal"><h2>' + pk.title + "<span>" + pk.titleAccent + "</span></h2><p>" + pk.text + "</p>" +
      '<div class="pkg__img"><img src="' + pk.image + '" alt="' + pk.imageAlt + '" width="244" height="347" loading="lazy" decoding="async"></div></div></div>';
  }

  // 3. BÔNUS
  var b = C.bonuses;
  $("#bonus").innerHTML =
    '<div class="container">' + head(b.title, b.subtitle) +
    '<div class="bonus-list">' +
      b.items.map(function (it) {
        return '<article class="bonus reveal">' +
          '<div class="bonus__img">' + img(it.image, it.title) + "</div>" +
          '<span class="bonus__tag">' + icon("gift") + b.badge + "</span>" +
          '<div class="bonus__body"><h3>' + it.title + "</h3><p>" + it.text + "</p>" +
          ((b.highlights && b.highlights.length) ? '<div class="bonus__tags">' + b.highlights.map(function (x) { return '<span class="bonus__print">' + icon(x.icon) + x.text + "</span>"; }).join("") + "</div>" : "") +
          (it.value ? '<p class="bonus__value">Valor: <s>' + it.value + "</s> — grátis no Plano Completo</p>" : "") +
          "</div></article>";
      }).join("") +
    "</div></div>";

  // 4. PLANOS
  var p = C.plans;
  function priceBlock(pl) {
    return '<div class="plan__price">' +
      (pl.oldPrice ? '<span class="plan__old">de <s>' + pl.currency + " " + pl.oldPrice + "</s> por</span>" : "") +
      '<span class="plan__cur">' + pl.currency + '</span><span class="plan__val">' + pl.price + "</span></div>" +
      '<p class="plan__note">' + pl.priceNote + "</p>";
  }
  function featureList(list, off) {
    return '<ul class="plan__list">' + list.map(function (f) {
      return '<li class="' + (/^b[ôo]nus/i.test(f) ? "is-bonus" : "") + '">' + icon("check") + "<span>" + f + "</span></li>";
    }).join("") + (off || []).map(function (f) {
      return '<li class="is-off"><svg class="ico ico--x" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><span>' + f + "</span></li>";
    }).join("") + "</ul>";
  }
  var bp = p.basic, cp = p.complete;
  $("#planos").innerHTML =
    '<div class="container">' + head(p.title, p.subtitle) +
    '<div class="plans">' +
      '<article class="plan plan--basic reveal">' +
        '<h3 class="plan__name">' + bp.name + '</h3><p class="plan__tag">' + bp.tagline + "</p>" +
        (bp.image ? '<img class="plan__img" src="' + bp.image + '" alt="' + (bp.imageAlt || "") + '" decoding="async">' : "") +
        priceBlock(bp) + featureList(bp.features, bp.notIncluded) + buyBtn("basic", bp.buttonText, "btn--ghost") +
      "</article>" +
      '<article class="plan plan--complete reveal" id="plano-completo">' +
        '<span class="plan__ribbon">' + cp.ribbon + "</span>" +
        '<h3 class="plan__name">' + cp.name + '</h3><p class="plan__tag">' + cp.tagline + "</p>" +
        (cp.image ? '<img class="plan__img" src="' + cp.image + '" alt="' + (cp.imageAlt || "") + '" decoding="async">' : "") +
        priceBlock(cp) +
        '<div class="plan__count"><strong>' + icon("gift") + " " + cp.materialsCount + "</strong>" +
          (cp.bonusesValue ? "<span>Bônus: " + cp.bonusesValue + " grátis</span>" : "<span>" + (cp.materialsNote || "adesivos + capas") + "</span>") + "</div>" +
        featureList(cp.features) + buyBtn("complete", cp.buttonText, "btn--pulse") +
      "</article>" +
    "</div>" +
    '<ul class="trust" style="margin-top:22px">' + C.hero.trust.map(function (t) { return "<li>" + icon(t.icon) + t.text + "</li>"; }).join("") + "</ul>" +
    "</div>";

  // 5. AVALIAÇÕES
  var t = C.testimonials;
  $("#avaliacoes").innerHTML =
    '<div class="container">' + head(t.title, t.subtitle) +
    '<div class="proofs">' + t.items.map(function (r) {
      return '<figure class="proof reveal"><figcaption><span class="proof__star" aria-hidden="true">★</span><span>' + r.label + "</span></figcaption>" +
        '<div class="proof__card"><img src="' + r.image + '" alt="' + (r.alt || "") + '" loading="lazy" decoding="async" width="600"></div></figure>';
    }).join("") + "</div></div>";

  // 6. GARANTIA
  var g = C.guarantee;
  $("#garantia").innerHTML =
    '<div class="container"><div class="guarantee reveal">' +
      img(g.image, g.imageAlt).replace("<img ", '<img width="150" height="150" ') +
      "<h2>" + g.title + "</h2><p>" + g.text + "</p>" + buyBtn("complete", C.plans.complete.buttonText, "") +
    "</div></div>";

  // 7. FAQ
  var f = C.faq;
  $("#faq").innerHTML =
    '<div class="container">' + head(f.title) +
    '<div class="faq">' +
      f.items.map(function (it, i) {
        return '<div class="faq__item reveal">' +
          '<button class="faq__q" aria-expanded="false" aria-controls="faq-a' + i + '" id="faq-q' + i + '"><span>' + it.q + "</span>" + icon("plus") + "</button>" +
          '<div class="faq__a" id="faq-a' + i + '" role="region" aria-labelledby="faq-q' + i + '"><div><p>' + it.a + "</p></div></div>" +
        "</div>";
      }).join("") +
    "</div></div>";

  // Chamada final
  var fc = C.finalCta;
  $("#final").innerHTML =
    '<div class="container"><h2>' + fc.title + "</h2><p>" + fc.text + "</p>" +
    '<a class="btn btn--pulse" href="#plano-completo" data-scroll>' + fc.buttonText + "</a>" +
    '<ul class="trust">' + C.hero.trust.map(function (x) { return "<li>" + icon(x.icon) + x.text + "</li>"; }).join("") + "</ul></div>";

  // Rodapé
  $("#footer").innerHTML =
    '<div class="footer__pay">' + icon("lock") + " Pagamento 100% seguro • Ambiente protegido</div><br>" +
    C.brand.footerLinks.map(function (l) { return '<a href="' + l.href + '">' + l.label + "</a>"; }).join("") +
    "<p style=\"margin-top:10px\">" + C.brand.footerText + "</p>";

  // Barra fixa
  // Seções sem conteúdo (bônus e avaliações vazios) somem da página
  [["bonus", C.bonuses.items], ["avaliacoes", C.testimonials.items]].forEach(function (x) {
    if (!x[1] || !x[1].length) { var el = $("#" + x[0]); if (el) el.remove(); }
  });

  var sb = C.stickyBar, sticky = $("#sticky");
  if (sb && sb.enabled) {
    var sp = C.plans[sb.plan];
    sticky.innerHTML =
      '<div class="sticky__price"><small>' + sb.label + "</small><strong>" + sp.currency + " " + sp.price + "</strong></div>" +
      buyBtn(sb.plan, sb.buttonText, "");
  } else { sticky.style.display = "none"; }

  /* ---------- Interações ---------- */

  // Rolagem suave
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-scroll]");
    if (!a) return;
    e.preventDefault();
    var el = $(a.getAttribute("href"));
    // No desktop os dois planos ficam lado a lado: mostra a seção inteira, com título
    if (el && el.id === "plano-completo" && el.previousElementSibling && el.offsetTop === el.previousElementSibling.offsetTop) el = $("#planos");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      // Imagens carregando no caminho podem deslocar o destino: confere e corrige UMA vez,
      // e só se a pessoa não mexeu na tela (qualquer toque, roda do mouse ou tecla cancela a correção).
      var touched = false;
      function cancel() { touched = true; }
      ["wheel", "touchstart", "touchmove", "keydown", "mousedown"].forEach(function (ev) { window.addEventListener(ev, cancel, { once: true, passive: true }); });
      setTimeout(function () {
        if (!touched && Math.abs(el.getBoundingClientRect().top) > 60) el.scrollIntoView({ behavior: "smooth", block: "start" });
        ["wheel", "touchstart", "touchmove", "keydown", "mousedown"].forEach(function (ev) { window.removeEventListener(ev, cancel); });
      }, 1100);
    }
  });

  // Botões de compra
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3500);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-buy]");
    if (!a) return;
    e.preventDefault();
    var plan = a.getAttribute("data-buy"), url = checkoutUrl(plan);
    // Pagamento com Pix dentro da página (popup), quando ativado em config.js > pix.enabled
    if (C.pix && C.pix.enabled && window.LPPix) {
      if (C.tracking && C.tracking.fireInitiateCheckout && typeof window.fbq === "function") {
        try { window.fbq("track", "InitiateCheckout", { content_name: C.plans[plan].name, value: parseFloat(String(C.plans[plan].price).replace(/\./g, "").replace(",", ".")) || 0, currency: "BRL" }); } catch (_) {}
      }
      window.LPPix.open(plan, { cardUrl: (url && url !== "#") ? url : "" });
      return;
    }
    if (!url || url === "#") { toast("Configure o link de checkout em js/config.js (plans." + plan + ".checkoutUrl)"); return; }
    if (C.tracking && C.tracking.fireInitiateCheckout && typeof window.fbq === "function") {
      try { window.fbq("track", "InitiateCheckout", { content_name: C.plans[plan].name, value: parseFloat(String(C.plans[plan].price).replace(/\./g, "").replace(",", ".")) || 0, currency: "BRL" }); } catch (_) {}
    }
    window.location.href = url;
  });

  // Accordion
  document.addEventListener("click", function (e) {
    var q = e.target.closest(".faq__q");
    if (!q) return;
    var item = q.parentElement, open = !item.classList.contains("is-open");
    document.querySelectorAll(".faq__item.is-open").forEach(function (o) {
      o.classList.remove("is-open"); o.querySelector(".faq__q").setAttribute("aria-expanded", "false");
    });
    if (open) { item.classList.add("is-open"); q.setAttribute("aria-expanded", "true"); }
  });

  // Carrossel: duas faixas em movimento contínuo (uma para cada lado). Não param ao tocar, clicar ou rolar a página.
  (function loadCarouselImages() {
    var box = document.querySelector("#conteudo"), done = false;
    if (!box) return;
    function go() {
      if (done) return; done = true;
      var seen = {};
      box.querySelectorAll("img[data-src]").forEach(function (im) {
        var s = im.getAttribute("data-src");
        im.src = s; im.removeAttribute("data-src");
        if (im.decode) im.decode().catch(function () {});
      });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { ob.disconnect(); go(); } }, { rootMargin: "300px 0px" }).observe(box);
    } else { go(); }
    // Mesmo sem rolar: carrega quando o navegador estiver ocioso depois que o topo terminou
    window.addEventListener("load", function () { setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(go, { timeout: 2000 }); }, 2500); });
  })();

  (function carousel() {
    var rows = [].slice.call(document.querySelectorAll(".marquee"));
    var speed = Number(C.content.autoplaySpeed) || 0;
    var reduce = !!C.content.respectReducedMotion && window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!rows.length || speed <= 0 || reduce) return;
    var pxPerSec = speed * 60;           // velocidade por tempo: igual em telas de 60 e 120 Hz
    var st = rows.map(function (el) {
      return { row: el.firstChild, dir: Number(el.getAttribute("data-dir")) || 1, pos: 0, half: 0 };
    });
    function measure() { st.forEach(function (o) { o.half = o.row.scrollWidth / 2; }); }
    var lastT = 0;
    function tick(t) {
      var dt = lastT ? Math.min(t - lastT, 64) : 16; lastT = t;
      st.forEach(function (o) {
        if (!o.half) return;
        o.pos = (o.pos + pxPerSec * dt / 1000) % o.half;
        var x = o.dir > 0 ? -o.pos : o.pos - o.half;   // dir 1: vai para a esquerda; dir -1: vai para a direita
        o.row.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      });
      requestAnimationFrame(tick);
    }
    function start() { measure(); lastT = 0; requestAnimationFrame(tick); }
    window.addEventListener("resize", measure);
    window.addEventListener("load", function () {
      measure();
    });
    start();
  })();

  // Animações de entrada
  var rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add("is-in"); }); }

  // Barra fixa: aparece depois do botão do hero e some enquanto os planos estão na tela
  if (sb && sb.enabled && "IntersectionObserver" in window) {
    var heroBtn = $("#hero .btn"), plansEl = $("#planos"), finalEl = $("#final");
    var heroGone = false, plansIn = false, finalIn = false;
    function upd() {
      var show = heroGone && !plansIn && !finalIn;
      sticky.classList.toggle("is-visible", show);
      sticky.setAttribute("aria-hidden", show ? "false" : "true");
    }
    new IntersectionObserver(function (en) { heroGone = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; upd(); }).observe(heroBtn);
    new IntersectionObserver(function (en) { plansIn = en[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(plansEl);
    new IntersectionObserver(function (en) { finalIn = en[0].isIntersecting; upd(); }).observe(finalEl);
  }
})();
