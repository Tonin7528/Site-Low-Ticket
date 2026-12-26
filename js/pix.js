/* =====================================================================
   POPUP DE PAGAMENTO COM PIX (AbacatePay) — abre direto no QR Code, sem formulário
   Chamado pelo js/main.js: LPPix.open("basic" | "complete", { cardUrl })
   O backend (pasta /api) cria a cobrança e confirma o pagamento.
   ===================================================================== */
(function () {
  "use strict";
  var C = window.LP_CONFIG || {};
  var P = C.pix || {};
  var API = (P.endpoint || "api/").replace(/\/?$/, "/");
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck"];
  var STORE = "lp_pix_v1", RESUME_MS = 45 * 60 * 1000;

  var root, state = { plan: null, cardUrl: "", id: null, timer: null, tick: null, expiresAt: 0, polls: 0, purchased: false, resumed: false, opener: null };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function brl(cents) { return "R$ " + (cents / 100).toFixed(2).replace(".", ","); }

  function utm() {
    var out = {}, q = new URLSearchParams(location.search);
    UTM_KEYS.forEach(function (k) { if (q.get(k)) out[k] = q.get(k); });
    return out;
  }

  /* Guarda o Pix pendente no aparelho, para retomar o mesmo QR Code se a pessoa fechar e abrir de novo */
  function saveStore(d) { try { localStorage.setItem(STORE, JSON.stringify({ id: d.id, plan: state.plan, planName: d.planName, value: d.value, brCode: d.brCode, qrCodeImage: d.qrCodeImage, expiresDate: d.expiresDate, ts: Date.now() })); } catch (_) {} }
  function clearStore() { try { localStorage.removeItem(STORE); } catch (_) {} }
  function loadStore(plan) {
    try {
      var d = JSON.parse(localStorage.getItem(STORE) || "null");
      if (!d || d.plan !== plan || !d.id || !d.brCode) return null;
      if (Date.now() - d.ts > RESUME_MS) return null;
      var t = d.expiresDate ? Date.parse(d.expiresDate) : NaN;
      if (!isNaN(t) && t < Date.now() + 60000) return null;
      return d;
    } catch (_) { return null; }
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
    root.addEventListener("click", function (e) { if (e.target.closest("[data-pix-close]")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !root.hidden) close(); });
  }

  function body() { return root.querySelector("#pixBody"); }
  function stop() { clearTimeout(state.timer); clearInterval(state.tick); state.timer = null; state.tick = null; }

  function close() {
    stop();
    state.id = null;
    root.hidden = true;
    document.documentElement.classList.remove("pix-open");
    if (state.opener && state.opener.focus) { try { state.opener.focus(); } catch (_) {} }
  }

  /* ---------- Telas ---------- */
  function planBar(name, cents) {
    return '<div class="pix__plan"><span>' + esc(name) + "</span><strong>" + esc(brl(cents)) + "</strong></div>";
  }

  function viewLoading() {
    var p = C.plans[state.plan], price = p ? "R$ " + p.price : "";
    body().innerHTML =
      '<h2 class="pix__title" id="pixTitle">Gerando seu Pix…</h2>' +
      '<div class="pix__plan"><span>' + esc(p ? p.name : "") + "</span><strong>" + esc(price) + "</strong></div>" +
      '<div class="pix__loading" role="status" aria-live="polite"><span class="pix__spin pix__spin--lg" aria-hidden="true"></span><span>Só um instante</span></div>';
  }

  function viewError(msg) {
    body().innerHTML =
      '<h2 class="pix__title" id="pixTitle">Não foi possível gerar o Pix</h2>' +
      '<p class="pix__hint">' + esc(msg || "Tente novamente em instantes.") + "</p>" +
      '<button class="btn" type="button" id="pixAgain">Tentar de novo</button>' +
      (P.cardFallback && state.cardUrl ? '<a class="pix__alt" href="' + esc(state.cardUrl) + '">Prefere pagar com cartão? Ir para o checkout seguro</a>' : "");
    body().querySelector("#pixAgain").addEventListener("click", create);
  }

  function viewPix(d) {
    var qr = d.qrCodeImage ? '<img class="pix__qr" src="' + esc(d.qrCodeImage) + '" alt="QR Code do Pix" width="220" height="220">' : "";
    body().innerHTML =
      '<h2 class="pix__title" id="pixTitle">Pague com Pix</h2>' +
      planBar(d.planName, d.value) +
      '<div class="pix__qrwrap">' + qr + "</div>" +
      '<p class="pix__hint">Abra o app do seu banco, escolha <b>Pix</b> e leia o QR Code. Ou use o código abaixo:</p>' +
      '<div class="pix__copy"><input id="pixCode" type="text" readonly value="' + esc(d.brCode) + '" aria-label="Pix copia e cola">' +
      '<button class="btn" type="button" id="pixCopy">Copiar código Pix</button></div>' +
      '<div class="pix__wait" id="pixWait" role="status" aria-live="polite"><span class="pix__spin" aria-hidden="true"></span><span>Aguardando o pagamento…</span></div>' +
      '<p class="pix__small" id="pixExp"></p>' +
      '<p class="pix__small">Assim que o pagamento for confirmado, seus arquivos aparecem aqui automaticamente.</p>';
    body().querySelector("#pixCopy").addEventListener("click", copyCode);
    body().querySelector("#pixCode").addEventListener("focus", function (e) { e.target.select(); });
  }

  function viewPaid(d) {
    var files = (d.files || []).map(function (f) {
      return '<a class="btn" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.title) + "</a>";
    }).join("");
    var mail = d.emailSent
      ? '<p class="pix__small">Também enviamos o acesso para o seu e-mail. Se não encontrar, olhe a caixa de spam.</p>'
      : '<div class="pix__mail"><label for="pixMail">Quer receber os links também por e-mail?</label>' +
        '<div class="pix__mailrow"><input id="pixMail" type="email" inputmode="email" autocomplete="email" placeholder="seu@email.com" maxlength="120">' +
        '<button class="pix__btn2" type="button" id="pixMailGo">Enviar</button></div>' +
        '<p class="pix__small" id="pixMailMsg" role="status" aria-live="polite">Opcional. Guarde também os links desta tela.</p></div>';
    body().innerHTML =
      '<div class="pix__ok" aria-hidden="true">✓</div>' +
      '<h2 class="pix__title" id="pixTitle">Pagamento confirmado!</h2>' +
      '<p class="pix__hint">Obrigado pela compra, seus arquivos já estão liberados:</p>' +
      '<div class="pix__files">' + files + "</div>" + mail;
    var go = body().querySelector("#pixMailGo");
    if (go) go.addEventListener("click", function () { sendMail(d.id || state.paidId); });
  }

  function viewEnd(title, text) {
    body().innerHTML =
      '<h2 class="pix__title" id="pixTitle">' + esc(title) + "</h2>" +
      '<p class="pix__hint">' + esc(text) + "</p>" +
      '<button class="btn" type="button" id="pixAgain">Gerar um novo Pix</button>';
    body().querySelector("#pixAgain").addEventListener("click", create);
  }

  /* ---------- Ações ---------- */
  function copyCode() {
    var inp = body().querySelector("#pixCode"), btn = body().querySelector("#pixCopy");
    function done() { btn.textContent = "Código copiado ✓"; setTimeout(function () { if (btn) btn.textContent = "Copiar código Pix"; }, 2500); }
    function fallback() { inp.focus(); inp.select(); try { document.execCommand("copy"); done(); } catch (_) {} }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).then(done, fallback);
    else fallback();
  }

  function create() {
    stop(); clearStore(); state.resumed = false; state.id = null;
    var plan = state.plan;
    viewLoading();
    fetch(API + "create-charge.php", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: plan, utm: utm() })
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (root.hidden || state.plan !== plan) return;
        if (!res.ok || !res.j.ok) { viewError(res.j.message || "Não foi possível gerar o Pix agora. Tente novamente."); return; }
        state.id = res.j.id; state.polls = 0;
        saveStore(res.j);
        viewPix(res.j);
        startExpiry(res.j.expiresDate);
        schedulePoll(2500);
      })
      .catch(function () { if (!root.hidden) viewError("Sem conexão. Verifique a internet e tente de novo."); });
  }

  function resume(d) {
    state.id = d.id; state.polls = 0; state.resumed = true;
    viewPix(d);
    startExpiry(d.expiresDate);
    schedulePoll(300);   // confere logo se já foi pago ou expirou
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

  function schedulePoll(ms) { clearTimeout(state.timer); state.timer = setTimeout(poll, ms); }

  function poll() {
    var id = state.id;
    if (!id || root.hidden) return;
    state.polls++;
    fetch(API + "status.php?id=" + encodeURIComponent(id), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (state.id !== id) return;
        if (!j || !j.ok) {
          if (state.resumed && state.polls === 1) { create(); return; }   // pedido guardado não existe mais
          return schedulePoll(5000);
        }
        if (j.status === "paid") { stop(); clearStore(); state.paidId = id; j.id = id; purchased(j); viewPaid(j); return; }
        if (j.status === "expired") {
          stop();
          if (state.resumed) { create(); return; }
          clearStore(); viewEnd("Esse Pix expirou", "Sem problemas, é só gerar um novo."); return;
        }
        if (j.status === "review") { stop(); clearStore(); viewEnd("Pagamento em análise", "Recebemos o seu pagamento e vamos conferir. Fale com a gente para liberar o acesso."); return; }
        state.resumed = false;
        schedulePoll(state.polls < 60 ? 3000 : 6000);
      })
      .catch(function () { schedulePoll(6000); });
  }

  function sendMail(id) {
    var inp = body().querySelector("#pixMail"), btn = body().querySelector("#pixMailGo"), msg = body().querySelector("#pixMailMsg");
    var email = inp.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = "Informe um e-mail válido."; inp.focus(); return; }
    btn.disabled = true; btn.textContent = "Enviando…"; msg.textContent = "";
    fetch(API + "send-email.php", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, email: email })
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        if (j && j.ok) { body().querySelector(".pix__mail").innerHTML = '<p class="pix__small">Enviado para <b>' + esc(email) + "</b>. Se não encontrar, olhe a caixa de spam.</p>"; return; }
        btn.disabled = false; btn.textContent = "Enviar"; msg.textContent = (j && j.message) || "Não foi possível enviar agora. Guarde os links desta tela.";
      })
      .catch(function () { btn.disabled = false; btn.textContent = "Enviar"; msg.textContent = "Sem conexão. Guarde os links desta tela."; });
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
    stop();
    state.plan = plan; state.id = null; state.purchased = false; state.resumed = false;
    state.cardUrl = (opts && opts.cardUrl) || "";
    state.opener = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add("pix-open");
    var saved = loadStore(plan);
    if (saved) resume(saved); else create();
    setTimeout(function () { var b = root.querySelector(".pix__box"); if (b) b.focus(); }, 30);
  }

  window.LPPix = { open: open, close: function () { if (root) close(); } };
})();
