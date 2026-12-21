/* Gerador de croquis em SVG: monta o vestido a partir de silhueta, decote, comprimento, cor e acabamento. */
(function () {
  const COLORS = {
    champagne: { nome: 'Champagne', hex: '#e6cfa6' },
    rose: { nome: 'Rosé', hex: '#d8a19b' },
    vermelho: { nome: 'Vermelho paixão', hex: '#a3192c' },
    esmeralda: { nome: 'Esmeralda', hex: '#1d6a52' },
    serenity: { nome: 'Azul serenity', hex: '#9db8d8' },
    marinho: { nome: 'Azul marinho', hex: '#1f2b4d' },
    lilas: { nome: 'Lilás', hex: '#b8a1cc' },
    lima: { nome: 'Verde lima', hex: '#c3d264' },
    dourado: { nome: 'Dourado', hex: '#c9a04c' },
    offwhite: { nome: 'Off-white', hex: '#f3ede2' },
    preto: { nome: 'Preto', hex: '#1c1a1e' }
  };

  const LABELS = {
    sil: { sereia: 'Sereia', princesa: 'Princesa', evase: 'Evasê', reto: 'Coluna' },
    neck: { v: 'decote V', tomara: 'tomara que caia', ombro: 'ombro a ombro', halter: 'frente única' },
    len: { longo: 'longo', midi: 'midi', curto: 'curto' },
    fin: { liso: 'liso', cetim: 'em cetim', brilho: 'com brilho', renda: 'com renda' }
  };

  const HEM = { longo: 500, midi: 405, curto: 315 };
  let uid = 0;

  function mix(hex, target, amt) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(target.slice(1), 16);
    const ch = (n, s) => (n >> s) & 255;
    const m = s => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * amt);
    return '#' + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1);
  }
  const dark = (h, a) => mix(h, '#000000', a);
  const light = (h, a) => mix(h, '#ffffff', a);

  function bodice(neck) {
    switch (neck) {
      case 'tomara':
        return 'M116,190 C110,162 100,136 103,106 Q126,94 150,112 Q174,94 197,106 C200,136 190,162 184,190 Z';
      case 'ombro':
        return 'M116,190 C110,160 100,130 102,102 Q150,92 198,102 C200,130 190,160 184,190 Z';
      case 'halter':
        return 'M116,190 C110,160 100,132 105,104 L141,42 L159,42 L195,104 C200,132 190,160 184,190 Z';
      default: // decote V
        return 'M116,190 C110,160 100,128 107,96 L113,58 L126,58 L150,134 L174,58 L187,58 L193,96 C200,128 190,160 184,190 Z';
    }
  }

  function skirtShape(sil, len) {
    const hem = sil === 'sereia' ? HEM.longo : HEM[len];
    let d, spread;
    if (sil === 'sereia') {
      spread = 92;
      d = 'M116,190 C107,252 111,334 124,402 C112,450 84,484 58,' + hem +
        ' Q150,' + (hem + 16) + ' 242,' + hem + ' C216,484 188,450 176,402 C189,334 193,252 184,190 Z';
    } else if (sil === 'princesa') {
      const hw = 36 + (hem - 190) * 0.36;
      spread = hw;
      d = 'M116,190 C78,206 ' + (150 - hw * 0.86) + ',' + (hem - 95) + ' ' + (150 - hw) + ',' + hem +
        ' Q150,' + (hem + 18) + ' ' + (150 + hw) + ',' + hem +
        ' C' + (150 + hw * 0.86) + ',' + (hem - 95) + ' 222,206 184,190 Z';
    } else if (sil === 'evase') {
      const hw = 36 + (hem - 190) * 0.25;
      spread = hw;
      d = 'M116,190 C108,230 ' + (150 - hw * 0.7) + ',' + (hem - 60) + ' ' + (150 - hw) + ',' + hem +
        ' Q150,' + (hem + 12) + ' ' + (150 + hw) + ',' + hem +
        ' C' + (150 + hw * 0.7) + ',' + (hem - 60) + ' 192,230 184,190 Z';
    } else { // coluna
      spread = 38;
      d = 'M116,190 C108,250 111,' + (hem - 40) + ' 112,' + hem + ' Q150,' + (hem + 7) + ' 188,' + hem +
        ' C189,' + (hem - 40) + ' 192,250 184,190 Z';
    }
    return { d, hem, spread };
  }

  function folds(sil, hem, spread) {
    let out = '';
    for (let i = -3; i <= 3; i++) {
      const x0 = 150 + i * 9;
      const x1 = 150 + i * spread * 0.3;
      const midY = sil === 'sereia' ? 400 : (hem + 200) / 2;
      const midX = sil === 'sereia' ? 150 + i * 8 : (x0 + x1) / 2 + i * 3;
      out += 'M' + x0 + ',198 Q' + midX + ',' + midY + ' ' + x1 + ',' + (hem + 4) + ' ';
    }
    return out;
  }

  /**
   * Devolve o SVG do vestido.
   * cfg: { sil, neck, len, color, fin }
   * opts.mode: 'fill' (padrão) ou 'line' (croqui só com traço)
   */
  function dressSVG(cfg, opts) {
    opts = opts || {};
    const id = 'd' + (++uid);
    const c = (COLORS[cfg.color] || COLORS.champagne).hex;
    const body = bodice(cfg.neck);
    const sk = skirtShape(cfg.sil, cfg.len);
    const fl = folds(cfg.sil, sk.hem, sk.spread);
    const view = '-30 0 360 540';

    if (opts.mode === 'line') {
      return '<svg viewBox="' + view + '" xmlns="http://www.w3.org/2000/svg" class="dress-svg line">' +
        '<path class="draw" pathLength="1" d="' + sk.d + '"/>' +
        '<path class="draw" pathLength="1" d="' + body + '"/>' +
        '<path class="draw thin" pathLength="1" d="' + fl + '"/>' +
        '<path class="draw thin" pathLength="1" d="M118,190 Q150,198 182,190"/>' +
        '<path class="draw thin dash" pathLength="1" d="M150,20 L150,40"/>' +
        '</svg>';
    }

    const shine = cfg.fin === 'cetim' ? 0.42 : 0.2;
    const grad =
      '<linearGradient id="' + id + 'g" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="' + dark(c, 0.42) + '"/>' +
      '<stop offset=".28" stop-color="' + c + '"/>' +
      '<stop offset=".46" stop-color="' + light(c, shine) + '"/>' +
      '<stop offset=".62" stop-color="' + c + '"/>' +
      '<stop offset="1" stop-color="' + dark(c, 0.5) + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'v" x1="0" x2="0" y1="0" y2="1">' +
      '<stop offset="0" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".28"/>' +
      '</linearGradient>' +
      '<clipPath id="' + id + 'c"><path d="' + sk.d + '"/><path d="' + body + '"/></clipPath>';

    let pattern = '', overlay = '';
    if (cfg.fin === 'brilho') {
      pattern = '<pattern id="' + id + 'p" width="14" height="14" patternUnits="userSpaceOnUse">' +
        '<circle cx="3" cy="4" r=".9" fill="#fff" opacity=".85"/>' +
        '<circle cx="10" cy="10" r=".6" fill="#fff" opacity=".6"/>' +
        '<circle cx="11" cy="3" r=".4" fill="#fff" opacity=".5"/></pattern>';
      overlay = '<rect class="sparkle" x="0" y="0" width="300" height="540" fill="url(#' + id + 'p)" clip-path="url(#' + id + 'c)"/>';
    } else if (cfg.fin === 'renda') {
      const ink = cfg.color === 'offwhite' || cfg.color === 'champagne' ? '#9b8566' : '#ffffff';
      pattern = '<pattern id="' + id + 'p" width="16" height="16" patternUnits="userSpaceOnUse">' +
        '<circle cx="8" cy="8" r="3.4" fill="none" stroke="' + ink + '" stroke-width=".6" opacity=".55"/>' +
        '<circle cx="8" cy="8" r="1" fill="' + ink + '" opacity=".45"/>' +
        '<circle cx="0" cy="0" r="1.6" fill="none" stroke="' + ink + '" stroke-width=".5" opacity=".4"/>' +
        '<circle cx="16" cy="16" r="1.6" fill="none" stroke="' + ink + '" stroke-width=".5" opacity=".4"/></pattern>' +
        '<linearGradient id="' + id + 'm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset=".9" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<mask id="' + id + 'k"><rect x="0" y="0" width="300" height="540" fill="url(#' + id + 'm)"/></mask>';
      overlay = '<g mask="url(#' + id + 'k)"><rect x="0" y="0" width="300" height="540" fill="url(#' + id + 'p)" clip-path="url(#' + id + 'c)"/></g>';
    }

    const foldStroke = dark(c, 0.55);
    const seam = light(c, 0.35);
    let straps = '';
    if (cfg.neck === 'halter') {
      straps = '<path d="M141,42 Q150,36 159,42" fill="none" stroke="' + dark(c, 0.3) + '" stroke-width="2"/>';
    } else if (cfg.neck === 'ombro') {
      // mangas caídas sobre os braços
      straps = '<path d="M103,102 Q86,97 70,106 L66,128 Q84,121 104,121 Z" fill="url(#' + id + 'g)"/>' +
        '<path d="M197,102 Q214,97 230,106 L234,128 Q216,121 196,121 Z" fill="url(#' + id + 'g)"/>' +
        '<path d="M70,106 Q150,90 230,106" fill="none" stroke="' + light(c, 0.3) + '" stroke-width="1.2" opacity=".6"/>';
    }

    return '<svg viewBox="' + view + '" xmlns="http://www.w3.org/2000/svg" class="dress-svg">' +
      '<defs>' + grad + pattern + '</defs>' +
      '<ellipse cx="150" cy="' + (sk.hem + 14) + '" rx="' + (sk.spread + 26) + '" ry="10" fill="#000" opacity=".28"/>' +
      '<path d="' + sk.d + '" fill="url(#' + id + 'g)"/>' +
      '<path d="' + sk.d + '" fill="url(#' + id + 'v)"/>' +
      '<path d="' + fl + '" fill="none" stroke="' + foldStroke + '" stroke-width="1.4" opacity=".35" clip-path="url(#' + id + 'c)"/>' +
      '<path d="' + body + '" fill="url(#' + id + 'g)"/>' +
      '<path d="M128,130 Q150,170 150,190 M172,130 Q150,170 150,190" fill="none" stroke="' + foldStroke + '" stroke-width="1" opacity=".3"/>' +
      overlay + straps +
      '<path d="M117,190 Q150,197 183,190" fill="none" stroke="' + seam + '" stroke-width="1.6" opacity=".7"/>' +
      '</svg>';
  }

  function describe(cfg) {
    const len = cfg.sil === 'sereia' ? 'longo' : cfg.len;
    return LABELS.sil[cfg.sil] + ' ' + LABELS.len[len] + ', ' + LABELS.neck[cfg.neck] + ', ' +
      (COLORS[cfg.color] || COLORS.champagne).nome.toLowerCase() + ' ' + LABELS.fin[cfg.fin];
  }

  window.Dress = { COLORS, LABELS, dressSVG, describe };
})();
