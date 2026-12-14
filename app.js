// DJ VENZE · mídia kit 2027
(() => {
  const K = window.KIT, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${K.icones[n]}"/></svg>`;

  /* ---------- dados ---------- */
  const whats = 'https://wa.me/' + K.whatsapp + '?text=' + encodeURIComponent(K.whatsappTexto);
  $$('[data-whats]').forEach(a => a.href = whats);
  $$('[data-presskit]').forEach(a => a.href = K.presskit);
  $$('[data-icone]').forEach(s => s.innerHTML = svg(s.dataset.icone));
  const mail = 'mailto:' + K.email + '?subject=' + encodeURIComponent('Booking · DJ Venze');
  $('#book-email').href = mail; $('#email-txt').textContent = K.email;

  // players
  $('#sc-titulo').textContent = K.soundcloud.titulo;
  $('#sc').innerHTML = `<iframe title="${K.soundcloud.titulo} no SoundCloud" loading="lazy" allow="autoplay" src="https://w.soundcloud.com/player/?url=${encodeURIComponent('https://api.soundcloud.com/tracks/' + K.soundcloud.id)}&color=%23f3f5f9&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true"></iframe>`;
  $('#yt-titulo').textContent = K.youtube.titulo;
  $('#yt-img').src = `https://i.ytimg.com/vi/${K.youtube.id}/hqdefault.jpg`;
  $('#yt').addEventListener('click', e => {
    const b = e.currentTarget; if (b.querySelector('iframe')) return;
    b.insertAdjacentHTML('beforeend', `<iframe src="https://www.youtube-nocookie.com/embed/${K.youtube.id}?autoplay=1&rel=0" title="${K.youtube.titulo}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`);
  }, { once: false });

  // galeria (coverflow da biblioteca lê os itens antes de montar)
  $('#cfs').innerHTML = K.galeria.map((g, i) => `<img data-item src="assets/fotos/${g.foto}.webp" alt="DJ Venze, ${g.etiqueta.toLowerCase()}" data-etiqueta="${g.etiqueta}" data-titulo="DJ Venze · ${String(i + 1).padStart(2, '0')}">`).join('');

  // redes: painéis
  $('#paineis').innerHTML = K.redes.map((r, k) => `
    <a class="painel${k === 0 ? ' aberto' : ''}" style="--k:${k}" href="${r.url}" target="_blank" rel="noopener" aria-label="${r.rede}: ${r.arroba}">
      <img src="assets/fotos/${r.foto}.webp" alt="" loading="lazy">
      <span class="p-num mono">0${k + 1}</span>
      <span class="p-ic">${svg(r.icone)}</span>
      <p class="p-nome">${r.rede}</p>
      <span class="p-info"><span class="mono">${r.arroba}</span><b>Abrir ↗</b></span>
    </a>`).join('');
  const paineis = $$('.painel');
  const abrir = p => paineis.forEach(o => o.classList.toggle('aberto', o === p));
  paineis.forEach(p => {
    p.addEventListener('pointerenter', e => e.pointerType === 'mouse' && abrir(p));
    p.addEventListener('focus', () => abrir(p));
    p.addEventListener('click', e => { if (!p.classList.contains('aberto')) { e.preventDefault(); abrir(p); } });
  });

  $('#rodape-redes').innerHTML = K.redes.map(r => `<a href="${r.url}" target="_blank" rel="noopener">${svg(r.icone)}${r.rede}</a>`).join('')
    + `<a href="${mail}">${svg('email')}E-mail</a>`;

  /* ---------- avisos e cópias ---------- */
  const aviso = $('#aviso'); let tAviso;
  const avisar = t => { aviso.textContent = t; aviso.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove('on'), 2200); };
  const copiar = async (texto, ok) => { try { await navigator.clipboard.writeText(texto); avisar(ok); } catch { prompt('Copie o texto:', texto); } };
  $('#copiar-release').addEventListener('click', () => copiar($$('#release-texto > p').map(p => p.textContent.trim()).join('\n\n'), 'Release copiado'));
  $('#copiar-email').addEventListener('click', () => copiar(K.email, 'E-mail copiado'));
  $('#salvar-pdf').addEventListener('click', () => window.print());

  // brilho do vidro segue o mouse
  $$('.vidro').forEach(v => v.addEventListener('pointermove', e => {
    const r = v.getBoundingClientRect();
    v.style.setProperty('--mx', (e.clientX - r.left) + 'px'); v.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- texto quebrado em palavras / letras ---------- */
  $$('[data-anim="palavras"], [data-anim="letras"]').forEach(el => {
    const letras = el.dataset.anim === 'letras'; let k = 0;
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = el.textContent.trim().split(/\s+/).map(p => letras
      ? `<span class="w" aria-hidden="true">${[...p].map(c => `<i style="--k:${k++}">${c}</i>`).join('')}</span>`
      : `<span class="w" aria-hidden="true"><i style="--k:${Math.min(k++, 16)}">${p}</i></span>`).join(' ');
  });
  $$('.hero-nome span').forEach((s, i, a) => { s.style.setProperty('--i', i); s.style.setProperty('--x', ((i - (a.length - 1) / 2) * 7).toFixed(1)); });

  // entrada (ao aparecer por baixo) e saída (ao passar do topo); rolando de volta, tudo volta
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('on');
    else if (e.boundingClientRect.top > 0) e.target.classList.remove('on', 'fora');
  }), { rootMargin: '0px 0px -10% 0px' });
  const ioSai = new IntersectionObserver(es => es.forEach(e => {
    e.target.classList.toggle('fora', !e.isIntersecting && e.boundingClientRect.top < 0);
  }), { rootMargin: '-12% 0px 0px 0px' });
  const entrar = () => [...$$('[data-anim]'), $('#paineis')].forEach(el => { io.observe(el); if (!calmo) ioSai.observe(el); });

  /* ---------- rolagem: hero, parallax, faixa, topo ---------- */
  const hero = $('.hero'), heroFixo = $('.hero-fixo'), topo = $('#topo');
  const par = $$('[data-par]'), parIn = $$('[data-par-in]'), faixas = $$('[data-faixa]'), faixaSec = $('.faixa');
  const links = $$('.topo-menu a'), secoes = links.map(a => $(a.getAttribute('href')));
  let pend = false;
  const rolar = () => {
    pend = false;
    const vh = innerHeight, y = scrollY;
    // hero: a foto fecha num quadro e as letras se abrem
    const p = clamp(y / (hero.offsetHeight - vh));
    heroFixo.style.setProperty('--p', (calmo ? 0 : p).toFixed(4));
    // topo aparece depois do hero
    topo.classList.toggle('vis', y > vh * .9);
    topo.classList.toggle('solido', y > vh * 1.2);
    if (calmo) return;
    par.forEach(el => {
      const r = el.getBoundingClientRect(), c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.transform = `translate3d(0,${(c * parseFloat(el.dataset.par) * vh).toFixed(1)}px,0)`;
    });
    parIn.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = `translate3d(0,${(c * parseFloat(img.dataset.parIn) * r.height * -1).toFixed(1)}px,0) scale(1.04)`;
    });
    const rf = faixaSec.getBoundingClientRect();
    if (rf.bottom > 0 && rf.top < vh) {
      const t = (vh - rf.top) / (vh + rf.height);
      faixas.forEach(f => {
        const d = +f.dataset.faixa, w = f.scrollWidth - innerWidth;
        f.style.transform = `translate3d(${(d > 0 ? -t * w * .55 : -w * .55 + t * w * .55).toFixed(1)}px,0,0)`;
      });
    }
    let at = -1; secoes.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .45) at = i; });
    links.forEach((a, i) => a.classList.toggle('ativo', i === at));
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(rolar); } }, { passive: true });
  addEventListener('resize', rolar);

  /* ---------- abertura: monograma → cortina abre → letras do nome sobem ---------- */
  const ab = $('#abertura');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const comecar = () => {
    ab.classList.add('abre');
    document.body.classList.remove('carregando');
    setTimeout(() => ab.classList.add('fim'), 1400);
    setTimeout(() => hero.classList.add('solta'), 2200);
    entrar(); rolar();
  };
  if (calmo) { ab.classList.add('fim'); document.body.classList.remove('carregando'); hero.classList.add('solta'); entrar(); rolar(); }
  else {
    scrollTo(0, 0);
    const minimo = new Promise(r => setTimeout(r, 2500));
    const fotoHero = new Promise(r => { const i = $('#hero-foto img'); i.complete ? r() : (i.onload = i.onerror = r); });
    Promise.all([minimo, fotoHero]).then(comecar);
  }
})();
