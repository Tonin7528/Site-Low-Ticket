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
      '<p class="hero__sub">' + h.subtitle + "</p>" +
      '<div class="hero__img"><img src="' + h.image + '" alt="' + h.imageAlt + '" width="1100" height="863" fetchpriority="high"></div>' +
      '<div class="hero__cta">' +
        '<a class="btn btn--pulse" href="#plano-completo" data-scroll>' + h.buttonText + "</a>" +
        '<ul class="trust">' + h.trust.map(function (t) { return "<li>" + icon(t.icon) + t.text + "</li>"; }).join("") + "</ul>" +
      "</div>" +
    "</div>";

  // 2. CONTEÚDO (carrossel)
  var ct = C.content;
  function cimg(src, alt) { return '<img src="' + src + '" alt="' + (alt || "") + '" decoding="async" draggable="false">'; }
  function carouselItem(i) { return '<div class="carousel__item">' + cimg(i.src, i.alt) + "</div>"; }
  $("#conteudo").innerHTML =
    '<div class="container">' + head(ct.title, ct.subtitle) + "</div>" +
    '<div class="carousel reveal" aria-roledescription="carrossel" aria-label="' + ct.title + '">' +
      '<div class="carousel__track" id="track" tabindex="0">' +
        ct.images.map(carouselItem).join("") +
        ct.images.map(function (i) { return '<div class="carousel__item" aria-hidden="true">' + cimg(i.src, "") + "</div>"; }).join("") +
      "</div>" +
      '<div class="carousel__ctrl">' +
        '<button class="carousel__btn" id="prev" aria-label="Anterior">' + icon("left") + "</button>" +
        '<button class="carousel__btn" id="next" aria-label="Próximo">' + icon("right") + "</button>" +
      "</div>" +
    "</div>";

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
  function featureList(list) {
    return '<ul class="plan__list">' + list.map(function (f) {
      return '<li class="' + (/^b[ôo]nus/i.test(f) ? "is-bonus" : "") + '">' + icon("check") + "<span>" + f + "</span></li>";
    }).join("") + "</ul>";
  }
  var bp = p.basic, cp = p.complete;
  $("#planos").innerHTML =
    '<div class="container">' + head(p.title, p.subtitle) +
    '<div class="plans">' +
      '<article class="plan plan--basic reveal">' +
        '<h3 class="plan__name">' + bp.name + '</h3><p class="plan__tag">' + bp.tagline + "</p>" +
        (bp.image ? '<img class="plan__img" src="' + bp.image + '" alt="' + (bp.imageAlt || "") + '" decoding="async">' : "") +
        priceBlock(bp) + featureList(bp.features) + buyBtn("basic", bp.buttonText, "btn--ghost") +
      "</article>" +
      '<article class="plan plan--complete reveal" id="plano-completo">' +
        '<span class="plan__ribbon">' + cp.ribbon + "</span>" +
        '<h3 class="plan__name">' + cp.name + '</h3><p class="plan__tag">' + cp.tagline + "</p>" +
        (cp.image ? '<img class="plan__img" src="' + cp.image + '" alt="' + (cp.imageAlt || "") + '" decoding="async">' : "") +
        priceBlock(cp) +
        '<div class="plan__count"><strong>' + icon("gift") + " " + cp.materialsCount + "</strong>" +
          (cp.bonusesValue ? "<span>Bônus: " + cp.bonusesValue + " grátis</span>" : "<span>produto + 3 bônus</span>") + "</div>" +
        featureList(cp.features) + buyBtn("complete", cp.buttonText, "btn--pulse") +
      "</article>" +
    "</div>" +
    '<ul class="trust" style="margin-top:22px">' + C.hero.trust.map(function (t) { return "<li>" + icon(t.icon) + t.text + "</li>"; }).join("") + "</ul>" +
    "</div>";

  // 5. AVALIAÇÕES
  var t = C.testimonials;
  $("#avaliacoes").innerHTML =
    '<div class="container">' + head(t.title, t.subtitle) +
    '<div class="reviews">' +
      t.items.map(function (r) {
        return '<article class="review reveal"><div class="review__top">' +
          img(r.photo, r.name).replace("<img ", '<img width="52" height="52" ') +
          '<div><div class="review__name">' + r.name + "</div>" + stars(r.stars) + "</div></div>" +
          '<p class="review__text">' + r.text + "</p>" +
          (r.productPhoto ? '<figure class="review__photo">' + img(r.productPhoto, "Foto do produto enviada por " + r.name) + "</figure>" : "") +
          (t.demo ? '<p class="review__demo">' + t.demoLabel + "</p>" : "") + "</article>";
      }).join("") +
    "</div></div>";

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
      // Imagens carregando no caminho podem deslocar o destino: confere e corrige
      var tries = 0, fix = setInterval(function () {
        tries++;
        if (tries > 4) return clearInterval(fix);
        if (Math.abs(el.getBoundingClientRect().top) > 60) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 900);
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
    // Pagamento com Pix dentro da página (popup que abre direto no QR Code)
    if (C.pix && C.pix.enabled) {
      if (!window.LPPix) { toast("Não foi possível abrir o pagamento. Atualize a página e tente de novo."); return; }
      if (C.tracking && C.tracking.fireInitiateCheckout && typeof window.fbq === "function") {
        try { window.fbq("track", "InitiateCheckout", { content_name: C.plans[plan].name, value: parseFloat(String(C.plans[plan].price).replace(/\./g, "").replace(",", ".")) || 0, currency: "BRL" }); } catch (_) {}
      }
      window.LPPix.open(plan);
      return;
    }
    // (modo antigo, com pix.enabled = false) abre um checkout externo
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

  // Carrossel (rolagem automática contínua + arrastar + botões)
  (function carousel() {
    var track = $("#track"); if (!track) return;
    var speed = Number(C.content.autoplaySpeed) || 0;
    // Por padrão o movimento automático roda mesmo com "reduzir animações" ligado no celular
    // (muitos aparelhos ativam isso sem querer, no modo economia de bateria). Para respeitar, use respectReducedMotion: true.
    var reduce = !!C.content.respectReducedMotion && window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var pxPerSec = speed * 60, lastT = 0;
    var pos = 0, paused = false, resumeTimer, dragging = false, startX = 0, startLeft = 0, moved = false;

    function half() { return track.scrollWidth / 2; }
    function wrap() { var h = half(); if (pos >= h) pos -= h; else if (pos < 0) pos += h; }
    function pause() { paused = true; clearTimeout(resumeTimer); }
    function resumeLater(ms) { clearTimeout(resumeTimer); resumeTimer = setTimeout(function () { pos = track.scrollLeft; paused = false; }, ms || 2500); }

    // Velocidade por tempo (px/s), igual em telas de 60 e 120 Hz e sem engasgar se um quadro atrasar
    function tick(t) {
      var dt = lastT ? Math.min(t - lastT, 64) : 16; lastT = t;
      if (!paused && !dragging && speed > 0 && !reduce && !document.hidden) {
        pos += pxPerSec * dt / 1000; wrap(); track.scrollLeft = pos;
      }
      requestAnimationFrame(tick);
    }

    // Toque / rolagem manual: pausa e retoma depois
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("touchend", function () { resumeLater(2500); }, { passive: true });
    track.addEventListener("wheel", function () { pause(); resumeLater(2500); }, { passive: true });
    track.addEventListener("focus", pause);
    track.addEventListener("blur", function () { resumeLater(800); });
    track.addEventListener("scroll", function () {
      if (paused || dragging) {
        pos = track.scrollLeft;
        // loop infinito também durante a rolagem manual
        var h = half();
        if (track.scrollLeft >= h) { track.scrollLeft -= h; pos = track.scrollLeft; }
        else if (track.scrollLeft <= 0 && h) { track.scrollLeft += h; pos = track.scrollLeft; }
      }
    }, { passive: true });

    // Arrastar com o mouse (desktop)
    track.addEventListener("mousedown", function (e) {
      dragging = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
      track.classList.add("is-dragging"); pause();
    });
    window.addEventListener("mousemove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX; if (Math.abs(dx) > 3) moved = true;
      track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("mouseup", function () {
      if (!dragging) return; dragging = false; track.classList.remove("is-dragging"); resumeLater(2500);
    });
    track.addEventListener("mouseenter", function () { pause(); });
    track.addEventListener("mouseleave", function () { if (!dragging) resumeLater(600); });

    // Botões / teclado
    function step(dir) {
      pause();
      var w = track.querySelector(".carousel__item").offsetWidth + 14;
      var target = track.scrollLeft + dir * w * 2;
      track.scrollTo({ left: target, behavior: "smooth" });
      resumeLater(3500);
    }
    $("#prev").addEventListener("click", function () { if (track.scrollLeft < 5) track.scrollLeft += half(); step(-1); });
    $("#next").addEventListener("click", function () { step(1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });

    // Só anima quando visível
    if ("IntersectionObserver" in window) {
      var vis = true;
      new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (!vis) pause(); else resumeLater(300); }).observe(track);
    }

    // Começa depois de renderizar
    window.addEventListener("load", function () {
      pos = track.scrollLeft; requestAnimationFrame(tick);
      // Pré-decodifica as imagens para não travar quando entram na tela
      track.querySelectorAll("img").forEach(function (im) { if (im.decode) im.decode().catch(function () {}); });
    });
    if (document.readyState === "complete") { requestAnimationFrame(tick); }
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
