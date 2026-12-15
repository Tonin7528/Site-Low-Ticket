/* =====================================================================
   POPUP DE PAGAMENTO COM PIX (Woovi) — sem sair da página
   Chamado pelo js/main.js: LPPix.open("basic" | "complete", { cardUrl })
   O backend (pasta /api) cria a cobrança e confirma o pagamento.
   ===================================================================== */
(function () {
  "use strict";
  var C = window.LP_CONFIG || {};
  var P = C.pix || {};
  var API = (P.endpoint || "api/").replace(/\/?$/, "/");
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck"];

  var root, state = { plan: null, cardUrl: "", id: null, timer: null, tick: null, expiresAt: 0, polls: 0, purchased: false };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function brl(cents) { return "R$ " + (cents / 100).toFixed(2).replace(".", ","); }
  function cfgPrice(plan) { var p = C.plans && C.plans[plan]; return p ? "R$ " + p.price : ""; }

  function utm() {
    var out = {}, q = new URLSearchParams(location.search);
    UTM_KEYS.forEach(function (k) { if (q.get(k)) out[k] = q.get(k); });
    return out;
  }

  function build() {
    if (root) return;
    root = document.createElement("div");
    root.className = "pix";
    root.hidden = true;
    root.innerHTML =
      '<div class="pix__backdrop" data-pix-close></div>' +
      '<div class="pix__box" role="dialog" aria-modal="true" aria-labelledby="pixTitle" tabindex="-1">' +
      '<button class="pix__x" type="button" aria-label="Fechar" data-pix-close>&times;</button>' +
      '<div class="pix__body" id="pixBody"></div>' +
      "</div>";
    document.body.appendChild(root);
    root.addEventListener("click", function (e) {
      if (e.target.closest("[data-pix-close]")) close();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !root.hidden) close(); });
  }

  function body() { return root.querySelector("#pixBody"); }
  function stop() { clearTimeout(state.timer); clearInterval(state.tick); state.timer = null; state.tick = null; }

  function close() {
    stop();
    root.hidden = true;
    document.documentElement.classList.remove("pix-open");
    if (state.opener && state.opener.focus) state.opener.focus();
  }

  /* ---------- Telas ---------- */
  function viewForm(msg) {
    var plan = C.plans[state.plan];
    body().innerHTML =
      '<h2 class="pix__title" id="pixTitle">Finalizar compra</h2>' +
      '<div class="pix__plan"><span>' + esc(plan.name) + '</span><strong>' + esc(cfgPrice(state.plan)) + "</strong></div>" +
      '<form class="pix__form" id="pixForm" novalidate>' +
      '<label for="pixName">Seu nome</label>' +
      '<input id="pixName" name="name" type="text" autocomplete="name" placeholder="Como você se chama?" maxlength="80" required>' +
      '<label for="pixEmail">Seu melhor e-mail</label>' +
      '<input id="pixEmail" name="email" type="email" autocomplete="email" inputmode="email" placeholder="É para onde enviamos seus arquivos" maxlength="120" required>' +
      '<p class="pix__err" id="pixErr" role="alert">' + esc(msg || "") + "</p>" +
      '<button class="btn" type="submit" id="pixGo">Gerar Pix</button>' +
      "</form>" +
      '<ul class="pix__perks"><li>Pagamento por Pix, aprovado na hora</li><li>Os arquivos chegam aqui e no seu e-mail</li></ul>' +
      (P.cardFallback && state.cardUrl ? '<a class="pix__alt" href="' + esc(state.cardUrl) + '">Prefere pagar com cartão? Ir para o checkout seguro</a>' : "");
    var f = body().querySelector("#pixForm");
    f.addEventListener("submit", function (e) { e.preventDefault(); submit(f); });
    setTimeout(function () { var n = body().querySelector("#pixName"); if (n) n.focus(); }, 60);
  }

  function viewPix(d) {
    var qr = d.qrCodeImage ? '<img class="pix__qr" src="' + esc(d.qrCodeImage) + '" alt="QR Code do Pix" width="220" height="220">' : "";
    body().innerHTML =
      '<h2 class="pix__title" id="pixTitle">Pague com Pix</h2>' +
      '<div class="pix__plan"><span>' + esc(d.planName) + '</span><strong>' + esc(brl(d.value)) + "</strong></div>" +
      '<div class="pix__qrwrap">' + qr + "</div>" +
      '<p class="pix__hint">Abra o app do seu banco, escolha <b>Pix</b> e leia o QR Code. Ou use o código abaixo:</p>' +
      '<div class="pix__copy"><input id="pixCode" type="text" readonly value="' + esc(d.brCode) + '" aria-label="Pix copia e cola">' +
      '<button class="btn" type="button" id="pixCopy">Copiar código Pix</button></div>' +
      '<div class="pix__wait" id="pixWait"><span class="pix__spin" aria-hidden="true"></span><span id="pixWaitTxt">Aguardando o pagamento…</span></div>' +
      '<p class="pix__small" id="pixExp"></p>' +
      '<button class="pix__link" type="button" id="pixBack">Corrigir meus dados</button>';
    body().querySelector("#pixCopy").addEventListener("click", copyCode);
    body().querySelector("#pixCode").addEventListener("focus", function (e) { e.target.select(); });
    body().querySelector("#pixBack").addEventListener("click", function () { stop(); viewForm(); });
  }

  function viewPaid(d) {
    var files = (d.files || []).map(function (f) {
      return '<a class="btn" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.title) + "</a>";
    }).join("");
    body().innerHTML =
      '<div class="pix__ok" aria-hidden="true">✓</div>' +
      '<h2 class="pix__title" id="pixTitle">Pagamento confirmado!</h2>' +
      '<p class="pix__hint">Obrigado pela compra, seus arquivos já estão liberados:</p>' +
      '<div class="pix__files">' + files + "</div>" +
      '<p class="pix__small">' + (d.emailSent ? "Também enviamos o acesso para o seu e-mail. Se não encontrar, olhe a caixa de spam." : "Guarde este link. Se precisar de ajuda, é só nos chamar.") + "</p>";
  }

  function viewEnd(title, text) {
    body().innerHTML =
      '<h2 class="pix__title" id="pixTitle">' + esc(title) + "</h2>" +
      '<p class="pix__hint">' + esc(text) + "</p>" +
      '<button class="btn" type="button" id="pixAgain">Gerar um novo Pix</button>';
    body().querySelector("#pixAgain").addEventListener("click", function () { viewForm(); });
  }

  /* ---------- Ações ---------- */
  function copyCode() {
    var inp = body().querySelector("#pixCode"), btn = body().querySelector("#pixCopy");
    function done() { btn.textContent = "Código copiado ✓"; setTimeout(function () { if (btn) btn.textContent = "Copiar código Pix"; }, 2500); }
    function fallback() { inp.focus(); inp.select(); try { document.execCommand("copy"); done(); } catch (_) {} }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).then(done, fallback);
    else fallback();
  }

  function submit(form) {
    var name = form.name.value.trim(), email = form.email.value.trim();
    var err = body().querySelector("#pixErr"), btn = body().querySelector("#pixGo");
    if (name.length < 2) { err.textContent = "Informe seu nome."; form.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = "Informe um e-mail válido."; form.email.focus(); return; }
    err.textContent = ""; btn.disabled = true; btn.textContent = "Gerando Pix…";
    fetch(API + "create-charge.php", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: state.plan, name: name, email: email, utm: utm() })
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.j.ok) { viewForm(res.j.message || "Não foi possível gerar o Pix agora. Tente novamente."); return; }
        state.id = res.j.id; state.polls = 0;
        viewPix(res.j);
        startExpiry(res.j.expiresDate);
        schedulePoll(2500);
      })
      .catch(function () { viewForm("Sem conexão. Verifique a internet e tente de novo."); });
  }

  function startExpiry(iso) {
    var el = body().querySelector("#pixExp");
    var t = iso ? Date.parse(iso) : NaN;
    if (!el || isNaN(t)) return;
    state.expiresAt = t;
    function paint() {
      var s = Math.max(0, Math.round((state.expiresAt - Date.now()) / 1000));
      if (s > 86400) { el.textContent = ""; return; }
      var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
      el.textContent = "Este Pix expira em " + (h ? h + ":" : "") + String(m).padStart(h ? 2 : 1, "0") + ":" + String(x).padStart(2, "0");
    }
    paint(); state.tick = setInterval(paint, 1000);
  }

  function schedulePoll(ms) {
    clearTimeout(state.timer);
    state.timer = setTimeout(poll, ms);
  }

  function poll() {
    if (!state.id || root.hidden) return;
    state.polls++;
    fetch(API + "status.php?id=" + encodeURIComponent(state.id), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) return schedulePoll(5000);
        if (j.status === "paid") { stop(); purchased(j); viewPaid(j); return; }
        if (j.status === "expired") { stop(); viewEnd("Esse Pix expirou", "Sem problemas, é só gerar um novo."); return; }
        if (j.status === "review") { stop(); viewEnd("Pagamento em análise", "Recebemos o seu pagamento e vamos conferir. Fale com a gente para liberar o acesso."); return; }
        schedulePoll(state.polls < 60 ? 3000 : 6000);
      })
      .catch(function () { schedulePoll(6000); });
  }

  function purchased(j) {
    if (state.purchased) return; state.purchased = true;
    if (C.tracking && C.tracking.firePurchase !== false && typeof window.fbq === "function") {
      try { window.fbq("track", "Purchase", { value: (j.value || 0) / 100, currency: "BRL", content_name: j.planName || "" }); } catch (_) {}
    }
  }

  function open(plan, opts) {
    if (!C.plans || !C.plans[plan]) return;
    build();
    state.plan = plan; state.id = null; state.purchased = false;
    state.cardUrl = (opts && opts.cardUrl) || "";
    state.opener = document.activeElement;
    stop();
    viewForm();
    root.hidden = false;
    document.documentElement.classList.add("pix-open");
  }

  window.LPPix = { open: open, close: function () { if (root) close(); } };
})();
