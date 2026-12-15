/* =====================================================================
   PÁGINA DE CONFIRMAÇÃO — mostra os links do Drive depois que o Pix é confirmado.
   O endereço (obrigado.html?p=...) é o acesso da pessoa: ela pode guardar nos favoritos.
   ===================================================================== */
(function () {
  "use strict";
  var C = window.LP_CONFIG || {}, P = C.pix || {};
  var API = (P.endpoint || "api/").replace(/\/?$/, "/");
  var id = new URLSearchParams(location.search).get("p") || "";
  var card = document.querySelector(".thanks__card");
  var polls = 0, done = false;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function support() {
    var s = C.support || {};
    return s.url ? '<p class="pix__small"><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.text || "Falar com o suporte") + "</a></p>" : "";
  }
  function home() { return '<a class="btn btn--ghost" href="./">Voltar ao início</a>'; }

  function viewWaiting() {
    card.innerHTML = '<div class="pix__loading" role="status"><span class="pix__spin pix__spin--lg" aria-hidden="true"></span><span>Confirmando seu pagamento…</span></div>' +
      '<p class="pix__small">Isso leva só alguns segundos. Não feche esta página.</p>';
  }
  function viewPaid(j) {
    var files = (j.files || []).map(function (f) {
      return '<a class="btn" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.title) + "</a>";
    }).join("");
    card.innerHTML =
      '<div class="pix__ok" aria-hidden="true">✓</div>' +
      '<h1 class="thanks__title">Pagamento confirmado!</h1>' +
      '<p class="pix__hint">Obrigado pela compra' + (j.planName ? " do <b>" + esc(j.planName) + "</b>" : "") + ". Seus arquivos já estão liberados:</p>" +
      '<div class="pix__files">' + files + "</div>" +
      '<div class="thanks__tip"><b>Importante:</b> guarde esta página nos favoritos ou salve o link do Drive. Este endereço é o seu acesso aos arquivos, para baixar de novo quando quiser.</div>' +
      support();
    try { document.title = "Pagamento confirmado!"; } catch (_) {}
  }
  function viewProblem(title, text) {
    card.innerHTML = '<h1 class="thanks__title">' + esc(title) + "</h1><p class=\"pix__hint\">" + esc(text) + "</p>" + home() + support();
  }

  function purchase(j) {
    var key = "lp_purchase_" + id;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch (_) {}
    if (C.tracking && C.tracking.firePurchase !== false && typeof window.fbq === "function") {
      try { window.fbq("track", "Purchase", { value: (j.value || 0) / 100, currency: "BRL", content_name: j.planName || "" }); } catch (_) {}
    }
  }

  function poll() {
    if (done) return;
    polls++;
    fetch(API + "status.php?id=" + encodeURIComponent(id), { cache: "no-store" })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (res) {
        var j = res.j || {};
        if (res.s === 404) { done = true; return viewProblem("Link não encontrado", "Confira se o endereço está completo. Se você já pagou e precisa de ajuda, fale com a gente."); }
        if (!j.ok) return setTimeout(poll, 5000);
        if (j.status === "paid") { done = true; purchase(j); return viewPaid(j); }
        if (j.status === "expired") { done = true; return viewProblem("Esse Pix expirou", "Volte ao início e gere um novo Pix para concluir a compra."); }
        if (j.status === "review") { done = true; return viewProblem("Pagamento em análise", "Recebemos o seu pagamento e vamos conferir. Fale com a gente para liberar o acesso."); }
        if (polls === 1) viewWaiting();
        setTimeout(poll, polls < 40 ? 3000 : 8000);
      })
      .catch(function () { setTimeout(poll, 6000); });
  }

  if (!/^[a-f0-9]{32}$/.test(id)) viewProblem("Link inválido", "Esta página só abre com o link de uma compra.");
  else poll();
})();
