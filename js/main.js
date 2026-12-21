(function () {
  // Número de WhatsApp informado pela Pietà (DDI + DDD + número, só dígitos)
  const WHATSAPP = '553899899270';
  const waLink = msg => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // medição (js/analytics.js); sem ela, não faz nada
  const medir = (n, p, o) => window.PietaAnalytics && window.PietaAnalytics.track(n, p, o);

  // ---------- Links de WhatsApp ----------
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = waLink(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  document.getElementById('ano').textContent = new Date().getFullYear();

  // ---------- Menu ----------
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));

  // ---------- Animação de entrada do topo ----------
  const markLoaded = () => document.body.classList.add('loaded');
  requestAnimationFrame(markLoaded);
  setTimeout(markLoaded, 120);

  // ---------- Revelar ao rolar ----------
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // ---------- Manifesto palavra a palavra ----------
  const mText = document.getElementById('manifestoText');
  mText.innerHTML = mText.textContent.trim().split(/\s+/).map(w => '<span>' + w + '</span>').join(' ');
  const words = mText.querySelectorAll('span');

  // ---------- Jornada horizontal ----------
  const jornada = document.getElementById('jornada');
  const track = document.getElementById('jornadaTrack');
  const bar = document.getElementById('jornadaBar');
  const stitchFill = document.querySelector('.stitch-fill');
  const isWide = () => window.matchMedia('(min-width: 900px)').matches;

  function sizeJornada() {
    if (isWide() && !reduce) {
      const extra = track.scrollWidth - window.innerWidth;
      jornada.style.height = (window.innerHeight + Math.max(extra, 0)) + 'px';
    } else {
      jornada.style.height = '';
      track.style.transform = '';
    }
  }

  function onScroll() {
    const y = window.scrollY, vh = window.innerHeight;
    nav.classList.toggle('scrolled', y > 40);

    const max = document.documentElement.scrollHeight - vh;
    stitchFill.style.transform = 'scaleY(' + (max > 0 ? y / max : 0) + ')';

    // manifesto
    const r = mText.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < lit || reduce));

    // jornada
    const jr = jornada.getBoundingClientRect();
    const total = jornada.offsetHeight - vh;
    const jp = total > 0 ? Math.min(1, Math.max(0, -jr.top / total)) : 0;
    if (isWide() && !reduce) {
      const extra = track.scrollWidth - window.innerWidth;
      track.style.transform = 'translate3d(' + (-jp * extra) + 'px,0,0)';
    }
    bar.style.transform = 'scaleX(' + jp + ')';

  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', () => { sizeJornada(); onScroll(); });
  window.addEventListener('load', () => { sizeJornada(); onScroll(); });
  sizeJornada(); onScroll();

  // ---------- Ateliê virtual ----------
  const state = { sil: 'sereia', neck: 'v', len: 'longo', color: 'esmeralda', fin: 'cetim' };
  const stage = document.getElementById('stageDress');
  const summary = document.getElementById('summary');
  const colorName = document.getElementById('colorName');
  const lenHint = document.getElementById('lenHint');
  const ocasiao = document.getElementById('ocasiao');
  const send = document.getElementById('sendDress');

  const sw = document.querySelector('.swatches');
  sw.innerHTML = Object.entries(Dress.COLORS).map(([k, v]) =>
    '<button type="button" data-v="' + k + '" style="--c:' + v.hex + '" aria-label="' + v.nome + '" title="' + v.nome + '"></button>'
  ).join('');

  function render(animate) {
    document.querySelectorAll('#configurador [data-group]').forEach(g => {
      const key = g.dataset.group;
      g.querySelectorAll('button').forEach(b => {
        const on = b.dataset.v === state[key];
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on);
      });
    });
    const sereia = state.sil === 'sereia';
    document.querySelectorAll('[data-group="len"] button').forEach(b => {
      b.disabled = sereia && b.dataset.v !== 'longo';
      if (sereia) b.classList.toggle('on', b.dataset.v === 'longo');
    });
    lenHint.hidden = !sereia;
    colorName.textContent = '· ' + Dress.COLORS[state.color].nome;

    const draw = () => {
      stage.innerHTML = Dress.dressSVG(state);
      stage.classList.remove('swap');
    };
    if (animate && !reduce) {
      stage.classList.add('swap');
      setTimeout(draw, 180);
    } else draw();

    const desc = Dress.describe(state);
    summary.innerHTML = '<span>Seu croqui</span>' + desc.charAt(0).toUpperCase() + desc.slice(1);
    send.href = waLink(
      'Olá, Pietà! ✨ Montei meu vestido no ateliê virtual do site:\n\n' +
      '• Silhueta: ' + Dress.LABELS.sil[state.sil] + '\n' +
      '• Decote: ' + Dress.LABELS.neck[state.neck] + '\n' +
      '• Comprimento: ' + Dress.LABELS.len[sereia ? 'longo' : state.len] + '\n' +
      '• Cor: ' + Dress.COLORS[state.color].nome + '\n' +
      '• Acabamento: ' + Dress.LABELS.fin[state.fin] + '\n' +
      '• Ocasião: ' + ocasiao.value + '\n\n' +
      'Pode me passar um orçamento?'
    );
    send.target = '_blank';
    send.rel = 'noopener';
  }

  document.getElementById('configurador').addEventListener('click', e => {
    const b = e.target.closest('button[data-v]');
    if (!b || b.disabled) return;
    const key = b.closest('[data-group]').dataset.group;
    if (state[key] === b.dataset.v) return;
    state[key] = b.dataset.v;
    render(true);
    medir('atelie_escolha', { opcao: key, valor: b.dataset.v });
  });
  ocasiao.addEventListener('change', () => {
    render(false);
    medir('atelie_escolha', { opcao: 'ocasiao', valor: ocasiao.value });
  });
  send.addEventListener('click', () => {
    medir('croqui_enviado', {
      silhueta: state.sil,
      decote: state.neck,
      comprimento: state.sil === 'sereia' ? 'longo' : state.len,
      cor: state.color,
      acabamento: state.fin,
      ocasiao: ocasiao.value
    });
  });
  render(false);

  // ---------- Ocasiões ----------
  const OCASIOES = [
    { t: 'Formatura', s: 'Para atravessar o palco como quem já chegou lá.', o: 'Formatura', cfg: { sil: 'sereia', neck: 'v', len: 'longo', color: 'esmeralda', fin: 'cetim' }, bg: '#1a2a24' },
    { t: 'Casamento', s: 'Convidada leve, elegante e linda nas fotos.', o: 'Casamento (convidada)', cfg: { sil: 'evase', neck: 'ombro', len: 'longo', color: 'rose', fin: 'liso' }, bg: '#2b1f1f' },
    { t: 'Madrinha', s: 'Na paleta dos noivos, com o seu toque.', o: 'Madrinha', cfg: { sil: 'evase', neck: 'halter', len: 'longo', color: 'serenity', fin: 'cetim' }, bg: '#1b2230' },
    { t: 'Debutante', s: 'Quinze anos merecem um vestido de conto.', o: 'Debutante', cfg: { sil: 'princesa', neck: 'tomara', len: 'longo', color: 'lilas', fin: 'brilho' }, bg: '#241d2c' },
    { t: 'Noiva civil', s: 'Delicado, do jeitinho que vocês sonharam.', o: 'Noiva civil', cfg: { sil: 'reto', neck: 'tomara', len: 'midi', color: 'offwhite', fin: 'renda' }, bg: '#2a2622' },
    { t: 'Festa e réveillon', s: 'Para brilhar até a última música.', o: 'Festa / Réveillon', cfg: { sil: 'reto', neck: 'halter', len: 'curto', color: 'dourado', fin: 'brilho' }, bg: '#241f16' }
  ];
  const cards = document.getElementById('cards');
  cards.innerHTML = OCASIOES.map((o, i) =>
    '<button type="button" class="card reveal" data-i="' + i + '" style="--bg:' + o.bg + ';--d:' + (i % 3) * 90 + 'ms">' +
    '<span class="card-art">' + Dress.dressSVG(o.cfg) + '</span>' +
    '<span class="card-txt"><strong>' + o.t + '</strong><em>' + o.s + '</em><span class="card-go">Ver no ateliê →</span></span>' +
    '</button>'
  ).join('');
  cards.querySelectorAll('.reveal').forEach(el => io.observe(el));
  cards.addEventListener('click', e => {
    const c = e.target.closest('.card');
    if (!c) return;
    const o = OCASIOES[+c.dataset.i];
    Object.assign(state, o.cfg);
    ocasiao.value = o.o;
    render(true);
    medir('ocasiao_escolhida', { ocasiao: o.o });
    document.getElementById('crie').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  // ---------- Formulário de contato ----------
  document.getElementById('contato').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const nome = f.nome.value.trim();
    let data = '';
    if (f.data.value) {
      const [a, m, d] = f.data.value.split('-');
      data = d + '/' + m + '/' + a;
    }
    const msg = 'Olá, Pietà! Meu nome é ' + nome + '.\n' +
      'Ocasião: ' + f.ocasiao.value + '\n' +
      (data ? 'Data do evento: ' + data + '\n' : '') +
      (f.msg.value.trim() ? '\n' + f.msg.value.trim() + '\n' : '') +
      '\n(Mensagem enviada pelo site)';
    // só o tipo de pedido; nome e mensagem não são enviados para a medição
    medir('formulario_enviado', { ocasiao: f.ocasiao.value, informou_data: !!data });
    window.open(waLink(msg), '_blank', 'noopener');
  });

  // ---------- Mapa e "Como chegar" ----------
  // O mapa do Google só carrega quando a pessoa pede (nada vai ao Google antes disso).
  // A localização é pedida só no clique em "Como chegar", vai apenas para o mapa do Google
  // e não é guardada nem enviada para a medição.
  const mapa = document.getElementById('mapa');
  if (mapa) {
    const DESTINO = 'R. James Loynds, 263 - Maria Amalia, Curvelo - MG';
    const barra = document.getElementById('mapaBarra');
    const status = document.getElementById('mapaStatus');
    const abrir = document.getElementById('mapaAbrir');
    const enc = encodeURIComponent;
    const linkRota = origem => 'https://www.google.com/maps/dir/?api=1' +
      (origem ? '&origin=' + origem : '') + '&destination=' + enc(DESTINO);

    function mostrar(src, rota, texto) {
      let frame = mapa.querySelector('iframe');
      if (!frame) {
        frame = document.createElement('iframe');
        frame.title = 'Mapa do ateliê Pietà';
        frame.referrerPolicy = 'no-referrer-when-downgrade';
        mapa.replaceChildren(frame);
      }
      frame.src = src;
      mapa.classList.toggle('rota', rota);
      status.textContent = texto || '';
      barra.hidden = false;
    }
    const mapaLocal = () => 'https://maps.google.com/maps?q=' + enc(DESTINO) + '&z=16&output=embed';

    mapa.addEventListener('click', e => {
      const b = e.target.closest('[data-mapa]');
      if (!b) return;
      if (b.dataset.mapa === 'ver') {
        medir('mapa_aberto', {});
        mostrar(mapaLocal(), false, '');
        return;
      }
      // "Como chegar"
      if (!('geolocation' in navigator)) {
        medir('como_chegar', { resultado: 'sem_suporte' });
        mostrar(mapaLocal(), false, 'Seu navegador não informa a localização. Use o Google Maps para traçar a rota.');
        return;
      }
      b.disabled = true;
      b.textContent = 'Localizando…';
      navigator.geolocation.getCurrentPosition(pos => {
        const origem = pos.coords.latitude.toFixed(5) + ',' + pos.coords.longitude.toFixed(5);
        medir('como_chegar', { resultado: 'rota' });
        abrir.href = linkRota(origem);
        abrir.textContent = 'Seguir no Google Maps ↗';
        mostrar('https://maps.google.com/maps?saddr=' + origem + '&daddr=' + enc(DESTINO) + '&output=embed', true,
          'Rota da sua localização até o ateliê.');
      }, err => {
        medir('como_chegar', { resultado: err.code === 1 ? 'negado' : 'erro' });
        mostrar(mapaLocal(), false, err.code === 1
          ? 'Sem a sua localização, toque em “Abrir no Google Maps” para traçar a rota.'
          : 'Não conseguimos achar a sua localização agora. Use o Google Maps para traçar a rota.');
      }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 });
    });
  }

  // ---------- Cursor (só com mouse) ----------
  const cursor = document.querySelector('.cursor');
  if (window.matchMedia('(pointer: fine)').matches && !reduce) {
    let x = 0, y = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; cursor.classList.add('on'); });
    document.addEventListener('mouseleave', () => cursor.classList.remove('on'));
    document.addEventListener('mouseover', e => {
      cursor.classList.toggle('hover', !!e.target.closest('a, button, summary, select, input, textarea, .card'));
    });
    (function loop() {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }
})();
