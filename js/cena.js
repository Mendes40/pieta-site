/*
 * Cena de abertura: a máquina de costura puxa o fio, o fio sai pela agulha
 * e vai costurando o contorno de um vestido, que ganha tecido e brilho no final.
 * Animação guiada pela rolagem com GSAP (ScrollTrigger + DrawSVG).
 * Sem GSAP ou com "reduzir movimento", a cena aparece pronta, sem animação.
 */
(function () {
  const svg = document.getElementById('cenaSvg');
  if (!svg) return;

  const LAYOUTS = {
    desktop: { vb: [1600, 900], machine: { x: 700, y: 593, s: 0.75 }, dress: { x: 1040, y: 62, s: 1.5 } },
    mobile: { vb: [600, 1000], machine: { x: 40, y: 731, s: 0.7 }, dress: { x: 150, y: 162, s: 1 } }
  };

  // Vestido sereia com decote V. A saia começa na barra (ponto onde o fio chega).
  const SKIRT = 'M58,500 C84,484 112,450 124,402 C111,334 107,252 116,190 L184,190 C193,252 189,334 176,402 C188,450 216,484 242,500 Q150,516 58,500 Z';
  const BODICE = 'M116,190 C110,160 100,128 107,96 L113,58 L126,58 L150,134 L174,58 L187,58 L193,96 C200,128 190,160 184,190';
  const WAIST = 'M117,190 Q150,198 183,190';
  const FOLDS = [
    'M123,200 C121,300 128,380 132,402 C120,450 100,480 80,498',
    'M137,200 C136,300 140,380 141,404 C134,450 122,482 108,503',
    'M150,200 C150,300 150,380 150,405 C150,450 150,482 150,508',
    'M163,200 C164,300 160,380 159,404 C166,450 178,482 192,503',
    'M177,200 C179,300 172,380 168,402 C180,450 200,480 220,498'
  ];
  const BUST = 'M128,128 Q150,168 150,190 M172,128 Q150,168 150,190';
  const THREAD = 'M262,58 C320,30 400,46 430,72 L440,110 L470,104 L458,262 L450,318';

  function machineSVG() {
    return '' +
      '<ellipse cx="270" cy="372" rx="300" ry="12" fill="#000" opacity=".45"/>' +
      // volante (fica atrás do corpo)
      '<g class="m-wheel">' +
      '<circle cx="60" cy="170" r="54" class="m-metal"/>' +
      '<circle cx="60" cy="170" r="44" class="m-line"/>' +
      '<path class="m-line" d="M60,126 V214 M16,170 H104 M29,139 L91,201 M91,139 L29,201"/>' +
      '<circle cx="60" cy="170" r="11" class="m-hub"/>' +
      '</g>' +
      // luz da máquina sobre o tecido
      '<path d="M418,258 L372,332 H528 L486,258 Z" fill="url(#cLamp)" class="m-lamp"/>' +
      // base
      '<path class="m-body" d="M0,330 H520 Q530,330 530,340 V360 Q530,370 520,370 H10 Q0,370 0,360 Z"/>' +
      '<path class="m-trim" d="M14,350 H516"/>' +
      // corpo: coluna, braço e cabeça
      '<path class="m-body" d="M70,330 V150 Q70,86 134,86 H404 Q420,62 452,62 H478 Q500,62 500,84 V246 Q500,258 488,258 H420 Q408,258 408,246 V160 H170 Q150,160 150,180 V330 Z"/>' +
      '<path class="m-trim" d="M90,318 V156 Q90,106 140,106 H398"/>' +
      '<path class="m-trim" d="M426,82 H484 M426,238 H484"/>' +
      '<path class="m-orn" d="M182,142 q12,-14 24,0 t24,0 M330,142 q12,-14 24,0 t24,0"/>' +
      '<text x="280" y="138" class="m-name" text-anchor="middle">Pietà</text>' +
      // carretel
      '<g class="m-spool">' +
      '<rect x="244" y="30" width="4" height="58" class="m-metal"/>' +
      '<rect x="228" y="40" width="36" height="6" rx="2" class="m-metal"/>' +
      '<rect x="232" y="46" width="28" height="34" rx="2" class="m-spool-body"/>' +
      '<path class="m-spool-lines" d="M232,52 H260 M232,58 H260 M232,64 H260 M232,70 H260 M232,76 H260"/>' +
      '<rect x="228" y="80" width="36" height="6" rx="2" class="m-metal"/>' +
      '</g>' +
      // guia e disco de tensão
      '<circle cx="430" cy="72" r="5" class="m-hub"/>' +
      '<circle cx="440" cy="110" r="10" class="m-metal"/><circle cx="440" cy="110" r="4" class="m-hub"/>' +
      // alavanca do fio
      '<g class="m-lever"><path class="m-line thick" d="M470,150 V104"/><circle cx="470" cy="104" r="5" class="m-hub"/></g>' +
      // barra da agulha e calcador
      '<path class="m-line thick" d="M436,258 V318"/>' +
      '<path class="m-metal" d="M424,318 H462 L466,328 H420 Z"/>' +
      '<g class="m-needle"><rect x="446" y="250" width="8" height="48" rx="2" class="m-metal"/><path class="m-needle-tip" d="M450,296 V328"/></g>';
  }

  function dressPaths(cls) {
    return '<path class="' + cls + ' d-skirt" d="' + SKIRT + '"/>' +
      '<path class="' + cls + ' d-bodice" d="' + BODICE + '"/>' +
      FOLDS.map(f => '<path class="' + cls + ' d-fold" d="' + f + '"/>').join('') +
      '<path class="' + cls + ' d-waist" d="' + WAIST + '"/>';
  }

  function build(L) {
    const m = L.machine, d = L.dress;
    const mT = 'translate(' + m.x + ',' + m.y + ') scale(' + m.s + ')';
    const dT = 'translate(' + d.x + ',' + d.y + ') scale(' + d.s + ')';
    const n = { x: m.x + 450 * m.s, y: m.y + 328 * m.s };
    const h = { x: d.x + 58 * d.s, y: d.y + 500 * d.s };
    const conn = L === LAYOUTS.desktop
      ? 'M' + n.x + ',' + n.y + ' C' + (n.x + 60) + ',' + (n.y + 40) + ' ' + (h.x - 90) + ',' + (h.y + 30) + ' ' + h.x + ',' + h.y
      : 'M' + n.x + ',' + n.y + ' C470,970 560,880 520,790 S300,690 ' + h.x + ',' + h.y;
    const [w, hgt] = L.vb;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + hgt);

    svg.innerHTML =
      '<defs>' +
      '<linearGradient id="cBody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a3029"/><stop offset="1" stop-color="#16120f"/></linearGradient>' +
      '<linearGradient id="cMetal" x1="0" x2="1"><stop offset="0" stop-color="#8d7a62"/><stop offset=".5" stop-color="#e9d6b4"/><stop offset="1" stop-color="#7a6853"/></linearGradient>' +
      '<linearGradient id="cLamp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe6b8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe6b8" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="cSilk" x1="0" x2="1"><stop offset="0" stop-color="#5e3f35"/><stop offset=".24" stop-color="#d4ab92"/><stop offset=".44" stop-color="#f8e8d8"/><stop offset=".6" stop-color="#e0bba3"/><stop offset="1" stop-color="#6e4a3d"/></linearGradient>' +
      '<linearGradient id="cShade" x1="0" x2="0" y1="0" y2="1"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
      '<radialGradient id="cGlow"><stop offset="0" stop-color="#f3d2a6" stop-opacity=".45"/><stop offset="1" stop-color="#f3d2a6" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cSpark"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffe2b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf80" stop-opacity="0"/></radialGradient>' +
      '<mask id="cMask" maskUnits="userSpaceOnUse" x="0" y="0" width="' + w + '" height="' + hgt + '">' +
      '<g transform="' + mT + '"><path class="mk mk-thread" d="' + THREAD + '"/></g>' +
      '<path class="mk mk-conn" d="' + conn + '"/>' +
      '<g transform="' + dT + '">' + dressPaths('mk') + '</g>' +
      '</mask>' +
      '</defs>' +
      // brilho atrás do vestido
      '<ellipse class="c-glow" cx="' + (d.x + 150 * d.s) + '" cy="' + (d.y + 300 * d.s) + '" rx="' + 190 * d.s + '" ry="' + 280 * d.s + '" fill="url(#cGlow)"/>' +
      // linha do chão
      (L === LAYOUTS.desktop ? '<path class="c-floor" d="M120,870 H1520"/>' : '') +
      // vestido em tecido (aparece no final)
      '<g class="c-fabric" transform="' + dT + '">' +
      '<ellipse cx="150" cy="512" rx="120" ry="9" fill="#000" opacity=".35"/>' +
      '<path d="' + SKIRT + '" fill="url(#cSilk)"/>' +
      '<path d="' + SKIRT + '" fill="url(#cShade)"/>' +
      '<path d="' + BODICE + ' Z" fill="url(#cSilk)"/>' +
      FOLDS.map(f => '<path d="' + f + '" class="c-fold"/>').join('') +
      '<path d="' + BUST + '" class="c-fold"/>' +
      '<path d="' + WAIST + '" class="c-belt"/>' +
      '<g class="c-sparkles"></g>' +
      '</g>' +
      // máquina
      '<g class="c-machine" transform="' + mT + '">' + machineSVG() + '</g>' +
      // fio e pespontos revelados pela máscara
      '<g mask="url(#cMask)">' +
      '<g transform="' + mT + '"><path class="c-thread" d="' + THREAD + '"/></g>' +
      '<path class="c-thread" d="' + conn + '"/>' +
      '<g transform="' + dT + '">' + dressPaths('c-stitch') + '</g>' +
      '</g>' +
      '<circle class="c-spark" r="' + (L === LAYOUTS.desktop ? 16 : 10) + '" cx="-50" cy="-50" fill="url(#cSpark)"/>';

    // brilhos espalhados dentro do vestido
    const skirt = svg.querySelector('.c-fabric path:nth-of-type(1)');
    const sp = svg.querySelector('.c-sparkles');
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    let out = '', count = 0, guard = 0;
    const pt = svg.createSVGPoint();
    while (count < 42 && guard++ < 600) {
      pt.x = 60 + rnd() * 180; pt.y = 200 + rnd() * 300;
      if (skirt.isPointInFill && skirt.isPointInFill(pt)) {
        out += '<circle class="c-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + (0.8 + rnd() * 1.6).toFixed(2) + '"/>';
        count++;
      }
    }
    sp.innerHTML = out;
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger && window.DrawSVGPlugin;
  const layoutFor = () => (window.matchMedia('(min-width: 900px)').matches ? LAYOUTS.desktop : LAYOUTS.mobile);

  if (!hasGsap || reduce) {
    build(layoutFor());
    document.documentElement.classList.add('cena-static');
    window.addEventListener('resize', () => build(layoutFor()));
    return;
  }

  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  const mm = gsap.matchMedia();

  mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, c => {
    const L = c.conditions.desk ? LAYOUTS.desktop : LAYOUTS.mobile;
    build(L);

    const q = s => svg.querySelectorAll(s);
    const spark = svg.querySelector('.c-spark');
    const mkThread = q('.mk-thread')[0], mkConn = q('.mk-conn')[0];
    const mkSkirt = q('.mk.d-skirt')[0], mkBodice = q('.mk.d-bodice')[0];
    const mkFolds = q('.mk.d-fold'), mkWaist = q('.mk.d-waist')[0];
    const mT = { x: L.machine.x, y: L.machine.y, s: L.machine.s };
    const dT = { x: L.dress.x, y: L.dress.y, s: L.dress.s };
    const ID = { x: 0, y: 0, s: 1 };

    // a faísca acompanha a ponta do fio que está sendo desenhada
    function follow(path, T) {
      const len = path.getTotalLength();
      return function () {
        const p = this.progress();
        const pt = path.getPointAtLength(len * p);
        spark.setAttribute('cx', T.x + pt.x * T.s);
        spark.setAttribute('cy', T.y + pt.y * T.s);
        spark.style.opacity = p > 0.001 && p < 0.999 ? 1 : 0;
      };
    }

    const desk = c.conditions.desk;
    const copySub = document.querySelector('.cena-sub');
    const head = document.querySelectorAll('.cena-eyebrow, .cena .hero-title');
    const ctas = document.querySelector('.cena-ctas');
    const final = document.querySelector('.cena-final');
    const cue = document.querySelector('.cena .scroll-cue');
    const caps = document.querySelectorAll('.cena-caps p');

    gsap.set(q('.mk'), { drawSVG: '0%' });
    gsap.set(q('.c-fabric'), { autoAlpha: 0 });
    gsap.set(q('.c-dot'), { scale: 0, transformOrigin: '50% 50%' });
    gsap.set(q('.c-glow'), { autoAlpha: 0, scale: 0.7, transformOrigin: '50% 50%' });
    gsap.set(caps, { autoAlpha: 0, y: 14 });
    gsap.set(svg, { autoAlpha: 1 });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.cena',
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * (c.conditions.desk ? 3.2 : 2.6)),
        pin: true,
        scrub: 0.9,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        // medição: até onde a pessoa assistiu a costura (25, 50, 75, 100%)
        onUpdate: self => {
          const pa = window.PietaAnalytics;
          if (!pa) return;
          [25, 50, 75, 100].forEach(m => {
            if (self.progress * 100 >= m - 0.5) pa.track('cena_progresso', { percentual: m }, { once: true });
          });
        }
      }
    });

    // texto inicial dá lugar às legendas
    tl.to([copySub, cue], { autoAlpha: 0, y: -12, duration: 0.5, ease: 'power1.in' }, 0.1)
      .to(ctas, { autoAlpha: 0, y: -8, duration: 0.5 }, 0.15)
      .to(caps[0], { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.6)
      .to(caps[0], { autoAlpha: 0, y: -14, duration: 0.4 }, 3.7)
      .to(caps[1], { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 4.1)
      .to(caps[1], { autoAlpha: 0, y: -14, duration: 0.4 }, 7.9)
      .to(caps[2], { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 8.3);
    if (desk) {
      tl.to(ctas, { autoAlpha: 1, y: 0, duration: 0.6 }, 9.1);
    } else {
      // no celular o título sai de cena para o vestido ocupar a tela
      gsap.set(final, { autoAlpha: 0, y: 10 });
      tl.to(head, { autoAlpha: 0, y: -24, duration: 0.5, ease: 'power1.in' }, 0.1)
        .to(final, { autoAlpha: 1, y: 0, duration: 0.6 }, 9.1);
    }

    // máquina trabalhando
    tl.to(q('.m-wheel'), { rotation: 1440, svgOrigin: '60 170', duration: 8.5 }, 0.4)
      .to(q('.m-needle'), { y: -18, duration: 0.11, repeat: 61, yoyo: true, ease: 'sine.inOut' }, 0.6)
      .to(q('.m-lever'), { y: 16, duration: 0.11, repeat: 61, yoyo: true, ease: 'sine.inOut' }, 0.6)
      .to(q('.m-spool-lines'), { y: 3, duration: 0.2, repeat: 30, yoyo: true }, 0.6)
      .fromTo(q('.m-lamp'), { opacity: 0.35 }, { opacity: 1, duration: 0.6 }, 0.4);

    // o fio percorre a máquina, sai pela agulha e costura o vestido
    tl.to(mkThread, { drawSVG: '100%', duration: 2.4, ease: 'power1.inOut', onUpdate: follow(mkThread, mT) }, 0.6)
      .to(mkConn, { drawSVG: '100%', duration: 1.3, onUpdate: follow(mkConn, ID) }, 3.0)
      .to(mkSkirt, { drawSVG: '100%', duration: 2.4, ease: 'power1.inOut', onUpdate: follow(mkSkirt, dT) }, 4.3)
      .to(mkBodice, { drawSVG: '100%', duration: 1.4, ease: 'power1.inOut', onUpdate: follow(mkBodice, dT) }, 6.6)
      .to(mkFolds, { drawSVG: '100%', duration: 0.9, stagger: 0.12 }, 6.9)
      .to(mkWaist, { drawSVG: '100%', duration: 0.4 }, 7.8);

    // o croqui vira tecido
    tl.to(q('.c-glow'), { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, 7.9)
      .to(q('.c-fabric'), { autoAlpha: 1, duration: 1.1, ease: 'power1.inOut' }, 8.1)
      .to(q('.c-stitch'), { opacity: 0.35, duration: 0.8 }, 8.5)
      .to(q('.c-dot'), { scale: 1, duration: 0.3, stagger: { each: 0.02, from: 'random' }, ease: 'back.out(3)' }, 8.7)
      .to(q('.c-machine'), { opacity: 0.55, duration: 0.8 }, 8.6)
      .to({}, { duration: 0.6 }, 9.7);

    return () => { spark.style.opacity = 0; };
  });
})();
