/* Coverflow Slideshow · uso: <div data-cx="coverflow-slideshow"><img data-item data-etiqueta ...></div> */
(function () {
  var poucoMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lerItens(el) {
    return [].slice.call(el.querySelectorAll(":scope > [data-item]")).map(function (it) {
      var d = it.dataset, t = it.tagName;
      return { el: it, d: d, img: d.imagem || (t === "IMG" ? it.getAttribute("src") : "") || "", video: d.video || (t === "VIDEO" ? it.getAttribute("src") || (it.querySelector("source") || {}).src : "") || "",
        poster: d.poster || it.getAttribute("poster") || "", titulo: d.titulo || it.getAttribute("alt") || "", texto: d.texto || "", link: d.link || it.getAttribute("href") || "" };
    });
  }
  function midia(m, cls) {
    cls = cls ? ' class="' + cls + '"' : "";
    return m.video ? '<video' + cls + ' src="' + m.video + '"' + (m.poster || m.img ? ' poster="' + (m.poster || m.img) + '"' : "") + ' muted loop playsinline preload="metadata"></video>'
      : '<img' + cls + ' src="' + m.img + '" alt="' + (m.titulo || "").replace(/"/g, "&quot;") + '" draggable="false">';
  }
  function num(v, p) { v = parseFloat(v); return isNaN(v) ? p : v; }
  function motor(el, n, aplicar, op) {
    op = op || {};
    var loop = op.loop !== false, pos = op.inicio || 0, alvo = pos, raf = 0, k = op.suave || .12, visivel = true, sobre = false, tAuto = 0;
    var passo = op.passo || function () { return el.clientWidth / 4; };
    function lim(v) { return loop ? v : Math.max(0, Math.min(n - 1, v)); }
    function rel(i, p) { var d = i - (p === undefined ? pos : p); if (loop) { d = ((d % n) + n) % n; if (d > n / 2) d -= n; } return d; }
    function quadro() { raf = 0; var d = alvo - pos; pos = (Math.abs(d) < .0008 || poucoMov) ? alvo : pos + d * k; aplicar(pos, rel); if (pos !== alvo) raf = requestAnimationFrame(quadro); }
    function mexer() { if (poucoMov) quadro(); else if (!raf) raf = requestAnimationFrame(quadro); }
    function atual() { return ((Math.round(alvo) % n) + n) % n; }
    var ultimo = -1;
    function ir(v) { alvo = lim(v); mexer(); var a = atual(); if (a !== ultimo) { ultimo = a; if (op.mudou) op.mudou(a); el.dispatchEvent(new CustomEvent("cx-slide", { detail: { indice: a } })); } agendar(); }
    var api = { rel: rel, atual: atual, ir: ir, prox: function () { ir(Math.round(alvo) + 1); }, ant: function () { ir(Math.round(alvo) - 1); },
      irPara: function (i) { ir(Math.round(alvo) + rel(i, Math.round(alvo))); }, redesenhar: function () { aplicar(pos, rel); }, get pos() { return pos; } };
    if (op.arrastar !== false) {
      var x0 = 0, a0 = 0, ativo = false, moveu = 0, pid = 0;
      el.style.touchAction = op.vertical ? "pan-x" : "pan-y";
      el.addEventListener("pointerdown", function (e) { if (e.button || e.target.closest("button,a,input,[data-sem-arraste]")) return; ativo = true; moveu = 0; pid = e.pointerId; x0 = op.vertical ? e.clientY : e.clientX; a0 = alvo; });
      el.addEventListener("pointermove", function (e) {
        if (!ativo) return; var dx = (op.vertical ? e.clientY : e.clientX) - x0; moveu = Math.max(moveu, Math.abs(dx));
        if (moveu > 6) { if (!el.classList.contains("is-arrastando")) { el.classList.add("is-arrastando"); try { el.setPointerCapture(pid); } catch (_) {} } alvo = lim(a0 - dx / passo() * (op.forca || 1)); mexer(); }
      });
      var soltar = function () { if (!ativo) return; ativo = false; el.classList.remove("is-arrastando"); if (moveu > 6) ir(Math.round(alvo)); };
      el.addEventListener("pointerup", soltar); el.addEventListener("pointercancel", soltar);
      el.addEventListener("click", function (e) { if (moveu > 6) { e.preventDefault(); e.stopPropagation(); moveu = 0; } }, true);
    }
    if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
    el.addEventListener("keydown", function (e) {
      var a = op.vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
      if (e.key === a[0]) { e.preventDefault(); api.ant(); } else if (e.key === a[1]) { e.preventDefault(); api.prox(); }
    });
    if (op.roda) {
      var acum = 0, trava = 0;
      el.addEventListener("wheel", function (e) {
        var d = op.roda === "horizontal" ? e.deltaX : (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
        if (!d || (op.roda === "horizontal" && Math.abs(e.deltaX) < Math.abs(e.deltaY))) return;
        var proximo = Math.round(alvo) + (d > 0 ? 1 : -1); if (!loop && (proximo < 0 || proximo > n - 1)) return;
        e.preventDefault(); acum += d; var agora = Date.now();
        if (Math.abs(acum) > 30 && agora - trava > 380) { trava = agora; acum = 0; ir(proximo); }
      }, { passive: false });
    }
    function agendar() {
      clearTimeout(tAuto); if (!op.auto || poucoMov || !visivel || sobre || document.hidden) return;
      tAuto = setTimeout(function () { if (!loop && Math.round(alvo) >= n - 1) ir(0); else api.prox(); }, op.auto);
    }
    if (op.auto) {
      if (op.pausar !== false) { el.addEventListener("pointerenter", function () { sobre = true; agendar(); }); el.addEventListener("pointerleave", function () { sobre = false; agendar(); }); }
      document.addEventListener("visibilitychange", agendar);
    }
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; el.classList.toggle("is-visivel", visivel); agendar(); }, { threshold: .2 }).observe(el);
    aplicar(pos, rel); ultimo = atual(); if (op.mudou) op.mudou(ultimo);
    return api;
  }
  function setas(el, api, cls) {
    var w = document.createElement("div"); w.className = cls || "cx-setas";
    w.innerHTML = '<button type="button" aria-label="Anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" aria-label="Próximo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>';
    w.children[0].onclick = api.ant; w.children[1].onclick = api.prox; el.appendChild(w); return w;
  }
  function pontos(el, n, api, cls) {
    var w = document.createElement("div"); w.className = cls || "cx-pontos";
    for (var i = 0; i < n; i++) (function (i) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Ir para " + (i + 1)); b.onclick = function () { api.irPara(i); }; w.appendChild(b); })(i);
    el.appendChild(w); return function (a) { [].forEach.call(w.children, function (b, i) { b.classList.toggle("is-ativo", i === a); b.setAttribute("aria-current", i === a ? "true" : "false"); }); };
  }

  function preparar(el) {
    var o = el.dataset, its = lerItens(el), n = its.length, gir = num(o.giro, 50), fo = num(o.queda, 95) / 100;
    el.classList.add("cx-cfs"); el.style.setProperty("--cx-cfs-w", num(o.largura, 380) + "px"); if (o.formato) el.style.setProperty("--cx-cfs-ar", o.formato);
    var palco = document.createElement("div"); palco.className = "cx-cfs-palco";
    its.forEach(function (m) { if (!m.titulo) m.titulo = m.el.getAttribute("title") || ""; var c = document.createElement("div"); c.className = "cx-cfs-item"; c.innerHTML = midia(m); palco.appendChild(c); m.el.remove(); });
    var info = document.createElement("div"); info.className = "cx-cfs-info"; info.innerHTML = '<span class="cx-cfs-tag"></span><h3></h3>';
    el.appendChild(palco); el.appendChild(info);
    var cards = [].slice.call(palco.children), vis = function () { return (innerWidth < 700 ? 3 : num(o.visiveis, 5)) / 2; };
    var api = motor(palco, n, function (p, rel) {
      var w = cards[0].offsetWidth, V = vis();
      cards.forEach(function (c, i) {
        var d = rel(i, p), a = Math.abs(d), t = Math.min(1, a), sg = d < 0 ? -1 : 1;
        var x = sg * (t * w * .62 + Math.max(0, a - 1) * w * .3);
        c.style.transform = "translateX(" + x.toFixed(1) + "px) translateZ(" + (-t * w * .5 - Math.max(0, a - 1) * 40).toFixed(1) + "px) rotateY(" + (-sg * t * gir).toFixed(2) + "deg)";
        c.style.filter = "brightness(" + Math.pow(fo, a * 4).toFixed(3) + ")"; c.style.opacity = a > V + .3 ? 0 : 1; c.style.zIndex = 100 - Math.round(a * 10); c.classList.toggle("is-ativo", a < .5);
      });
    }, { passo: function () { return cards[0].offsetWidth * .5; }, inicio: o.inicio !== undefined ? num(o.inicio, 0) : Math.floor(n / 2), auto: num(o.auto, 0) * 1000, roda: "horizontal",
      mudou: function (i) { info.querySelector(".cx-cfs-tag").textContent = its[i].d.etiqueta || ""; info.querySelector(".cx-cfs-tag").hidden = !its[i].d.etiqueta; info.querySelector("h3").textContent = its[i].titulo;
        info.classList.remove("is-entrando"); void info.offsetWidth; info.classList.add("is-entrando");
        cards.forEach(function (c, k) { var v = c.querySelector("video"); if (v) { if (k === i && !poucoMov) v.play().catch(function () {}); else v.pause(); } }); } });
    cards.forEach(function (c, i) { c.addEventListener("click", function () { api.irPara(i); }); });
    setas(el, api, "cx-cfs-setas");
    addEventListener("resize", api.redesenhar);
  }
  function iniciar() { document.querySelectorAll('[data-cx="coverflow-slideshow"]').forEach(function (el) { if (!el.__cx) { el.__cx = 1; preparar(el); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
