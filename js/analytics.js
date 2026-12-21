/*
 * Medição de visitas (Google Analytics 4 + Microsoft Clarity) com consentimento (LGPD).
 *
 * COMO ATIVAR: cole os códigos das contas abaixo e publique o site.
 *   - GA4_ID: no Google Analytics, Administrador > Fluxos de dados > seu site > "ID da métrica" (começa com G-)
 *   - CLARITY_ID: no Clarity, Settings > Setup > o código do projeto (ex.: "abc123xyz")
 * Enquanto os dois estiverem vazios, nada é carregado e o aviso de cookies não aparece.
 *
 * Nenhuma ferramenta é carregada antes de a pessoa clicar em "Aceitar".
 * Nunca enviamos nome, telefone ou texto digitado: só o tipo de ação (ex.: "clicou no WhatsApp").
 *
 * TESTE: abra o site com ?debug_analytics=1 no endereço para ver o aviso e os eventos no console,
 * mesmo sem os códigos.
 */
(function () {
  const CONFIG = {
    GA4_ID: 'G-8J3DHF5T1Z', // conta "Pietà", propriedade "Site Pietà"
    CLARITY_ID: 'zwkpe117k7' // projeto "Pietà" no Clarity
  };

  const KEY = 'pieta_consent';
  const VALID_DAYS = 365;
  const qs = new URLSearchParams(location.search);
  if (qs.has('debug_analytics')) {
    try { sessionStorage.setItem('pieta_debug', qs.get('debug_analytics') === '0' ? '' : '1'); } catch (e) {}
  }
  let debug = false;
  try { debug = sessionStorage.getItem('pieta_debug') === '1'; } catch (e) {}

  const enabled = !!(CONFIG.GA4_ID || CONFIG.CLARITY_ID);
  let granted = false;
  let loaded = false;

  // ---------- consentimento guardado ----------
  function readConsent() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!v || !v.at) return null;
      if (Date.now() - v.at > VALID_DAYS * 864e5) return null;
      return v.value;
    } catch (e) { return null; }
  }
  function saveConsent(value) {
    try { localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() })); } catch (e) {}
  }

  // ---------- carregar ferramentas (só após aceite) ----------
  function loadTools() {
    if (loaded) return;
    loaded = true;

    if (CONFIG.GA4_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('consent', 'default', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      gtag('js', new Date());
      gtag('config', CONFIG.GA4_ID, { allow_google_signals: false });
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.GA4_ID);
      document.head.appendChild(s);
    }

    if (CONFIG.CLARITY_ID) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(CONFIG.CLARITY_ID);
      document.head.appendChild(s);
      window.clarity('consent');
    }
  }

  function grant() {
    granted = true;
    saveConsent('granted');
    if (enabled) loadTools();
    hideBanner();
    track('consentimento', { escolha: 'aceito' });
  }
  function deny() {
    granted = false;
    saveConsent('denied');
    hideBanner();
    if (loaded) {
      // ferramentas já carregadas nesta visita: avisa e recarrega para descarregar
      if (window.gtag) gtag('consent', 'update', { analytics_storage: 'denied' });
      if (window.clarity) window.clarity('consent', false);
      location.reload();
    }
  }

  // ---------- eventos ----------
  const once = new Set();
  function track(name, params, opts) {
    params = params || {};
    if (opts && opts.once) {
      const k = name + JSON.stringify(params);
      if (once.has(k)) return;
      once.add(k);
    }
    if (debug) console.info('[medição]', name, params, granted ? '' : '(não enviado: sem consentimento)');
    if (!granted || !enabled) return;
    if (window.gtag && CONFIG.GA4_ID) gtag('event', name, params);
    if (window.clarity && CONFIG.CLARITY_ID) {
      window.clarity('event', name);
      Object.keys(params).forEach(k => window.clarity('set', name + '_' + k, String(params[k])));
    }
  }

  // ---------- aviso de cookies ----------
  let banner;
  function buildBanner() {
    banner = document.createElement('div');
    banner.className = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML =
      '<p class="consent-title">Um ponto antes de continuar</p>' +
      '<p class="consent-text">Usamos cookies para entender como o site é usado (páginas vistas e cliques) e deixá-lo cada vez melhor. Nada é usado para anúncios. ' +
      '<button type="button" class="consent-link" data-consent="info">Saiba mais</button></p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="btn btn-sm btn-ghost" data-consent="deny">Recusar</button>' +
      '<button type="button" class="btn btn-sm btn-gold" data-consent="grant">Aceitar</button>' +
      '</div>';
    document.body.appendChild(banner);
  }
  function showBanner() {
    if (!banner) buildBanner();
    banner.hidden = false;
    const open = () => {
      banner.classList.add('show');
      document.body.classList.add('consent-open');
    };
    requestAnimationFrame(open);
    setTimeout(open, 60); // garante a abertura mesmo se a aba estiver em segundo plano
  }
  function hideBanner() {
    document.body.classList.remove('consent-open');
    if (!banner) return;
    banner.classList.remove('show');
    setTimeout(() => { banner.hidden = true; }, 500);
  }

  const dialog = document.getElementById('privacidade');
  function openInfo() {
    if (dialog && dialog.showModal) dialog.showModal();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-consent]');
    if (!b) return;
    const a = b.dataset.consent;
    if (a === 'grant') { grant(); if (dialog && dialog.open) dialog.close(); }
    else if (a === 'deny') { deny(); if (dialog && dialog.open) dialog.close(); }
    else if (a === 'info') openInfo();
    else if (a === 'open') { e.preventDefault(); openInfo(); }
    else if (a === 'close' && dialog) dialog.close();
  });

  // ---------- início ----------
  const saved = readConsent();
  if (saved === 'granted') {
    granted = true;
    if (enabled) loadTools();
  } else if (saved === null && (enabled || debug)) {
    setTimeout(showBanner, 1200);
  }
  // sem códigos e fora do teste, o link do rodapé some (não há o que consentir)
  if (!enabled && !debug) document.querySelectorAll('[data-consent="open"]').forEach(el => el.hidden = true);

  // ---------- eventos automáticos ----------
  function origemDe(el) {
    if (el.dataset.origem) return el.dataset.origem;
    if (el.closest('.nav')) return 'menu';
    if (el.closest('.footer')) return 'rodape';
    const sec = el.closest('section[id]');
    return sec ? sec.id : 'outro';
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (a) {
      const href = a.getAttribute('href') || '';
      if (href.indexOf('wa.me') > -1) {
        if (a.id === 'sendDress') return; // tratado pelo ateliê virtual, com mais detalhes
        track('whatsapp_click', { origem: origemDe(a) });
      } else if (href.indexOf('instagram.com') > -1) {
        track('instagram_click', { origem: origemDe(a) });
      } else if (href.indexOf('google.com/maps') > -1) {
        track('mapa_click', { origem: origemDe(a) });
      } else if (href.charAt(0) === '#' && a.closest('.nav')) {
        track('menu_click', { destino: href.slice(1) || 'inicio' });
      } else if (href === '#crie') {
        track('cta_criar_vestido', { origem: origemDe(a) });
      }
    }
    const sum = e.target.closest('details > summary');
    if (sum && !sum.parentElement.open) track('faq_aberta', { pergunta: sum.textContent.trim().slice(0, 90) });
  }, true);

  // seções vistas (uma vez por visita)
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          track('secao_vista', { secao: en.target.id }, { once: true });
          seen.unobserve(en.target);
        }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('main section[id]').forEach(s => seen.observe(s));
  }

  window.PietaAnalytics = { track, openPreferences: showBanner, config: CONFIG };
})();
