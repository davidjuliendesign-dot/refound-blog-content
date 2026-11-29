// Visuels de posts/carte-cadeau-expiration. Usage : node render-carte-cadeau.js ../posts/carte-cadeau-expiration/images [prefix]
// unlimited() de render-tigre-geant.js, rendu paramétrable (reçoit les textes) : carte-cadeau sans date d'expiration
// vs carte de remboursement d'un an et délais de retour d'un même magasin, à l'échelle en jours.
// compare4() : compare() de render-jean-coutu.js élargi à 4 colonnes (ici 4 provinces) et 3 lignes.
// cover() : couverture sans texte dépendant de la langue (deux cartes : l'une avec ∞, l'autre avec un sablier d'un an).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = __dirname;
const b64 = p => fs.readFileSync(path.join(S, p)).toString('base64');
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format('woff2')}`;
const FD = 'fonts/fontsource-funnel-display-5.3.0/files/funnel-display-latin-';
const DM = 'fonts/fontsource-dm-sans-5.3.0/files/dm-sans-latin-';
const CSS = [font('Funnel Display', FD + '700-normal.woff2', 700), font('Funnel Display', FD + '800-normal.woff2', 800),
  font('DM Sans', DM + '400-normal.woff2', 400), font('DM Sans', DM + '500-normal.woff2', 500), font('DM Sans', DM + '700-normal.woff2', 700)].join('') + `
:root{--bg:#14181F;--fg:#F0F2F5;--card:#1D222A;--line:#272C34;--muted:#8491A4;--green:#1EB885;--gold:#F6B828}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:'DM Sans',sans-serif}
.h{font-family:'Funnel Display',sans-serif}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

const MAX = 365, AX = 80; // l'axe 0-365 jours occupe 80 % de la piste ; les 20 % restants = « aucune limite »
function unlimited(t) {
    const rows = t.rows.map(([m, a, d, c], i) => {
    const w = d === null ? 100 : d / MAX * AX;
    const label = d === null ? t.none : (d === 365 ? t.year : `${d} ${t.d}`);
    const bar = d === null
      ? `<div class="bar inf" style="width:100%;background:linear-gradient(90deg,${c} 0%,${c} ${AX}%,transparent 100%)"></div><span class="h val in">${label} →</span>`
      : `<div class="bar" style="width:${w}%;background:${c}"></div><span class="h val" style="left:calc(${w}% + 12px)">${label}</span>`;
    return `<div class="row${i === 0 ? ' first' : ''}"><div class="lab"><span class="m">${m}</span><span class="a">${a}</span></div><div class="track">${bar}</div></div>`;
  }).join('');
  const ticks = [0, 30, 90, 180, 365].map(v => `<span style="left:${v / MAX * AX}%">${v}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:44px 60px 34px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
  h1{font-size:38px;line-height:1.1;margin-top:10px;font-weight:800}
  .rows{margin-top:26px;display:grid;gap:12px;position:relative}
  .row{display:grid;grid-template-columns:300px 1fr;gap:22px;align-items:center}
  .lab{display:flex;flex-direction:column}.m{font-weight:700;font-size:19px}.a{color:var(--muted);font-size:15px;margin-top:2px}
  .track{height:46px;background:var(--card);border:1px solid var(--line);border-radius:10px;position:relative;overflow:hidden}
  .track::after{content:'';position:absolute;left:${AX}%;top:0;bottom:0;right:0;background:repeating-linear-gradient(135deg,rgba(132,145,164,.10) 0 6px,transparent 6px 12px);border-left:2px dashed #3A414C}
  .bar{height:100%;border-radius:9px}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:20px;white-space:nowrap}
  .val.in{left:18px;color:#0E1217}
  .row.first .track{border-color:var(--green)}
  .axis{display:grid;grid-template-columns:300px 1fr;gap:22px;color:var(--muted);font-size:14px;margin-top:8px}
  .axis .sc{position:relative;height:18px}.axis .sc span{position:absolute;transform:translateX(-50%)}.axis .sc span:first-child{transform:none}
  .axis .sc .b{left:${(AX + 100) / 2}%;color:var(--fg);font-weight:700}
  .axis .cap{grid-column:2;font-size:13px}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:14px;margin-top:auto}
  .foot p{color:var(--muted);font-size:13.5px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="rows">${rows}</div>
  <div class="axis"><div></div><div class="sc">${ticks}<span class="b">${t.beyond}</span></div><div></div><div class="cap">${t.axis}</div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}


const U = {
  fr: { eyebrow: 'Canadian Tire · deux cartes, deux règles', title: 'La carte-cadeau n’expire jamais. La carte de remboursement, après un an.',
    none: 'N’expire jamais', year: '1 an', d: 'j', axis: 'jours après l’achat ou l’émission de la carte', beyond: 'sans limite',
    rows: [
      ['Carte-cadeau', 'Achetée en magasin ou offerte', null, 'var(--green)'],
      ['Carte de remboursement', 'Remise lors de certains retours', 365, 'var(--gold)'],
      ['Retour d’un article', 'La plupart des articles, avec reçu', 90, '#5FD3AE'],
      ['Recherche de reçu', 'Achat payé par carte de crédit ou de débit', 90, '#5FD3AE'],
      ['Retour d’électronique', 'Électronique et trottinettes électriques', 30, '#5FD3AE'],
    ],
    src: 'Sources : canadiantire.ca (retours, FAQ des cartes-cadeaux) · vérifié le 29 novembre 2026 · sauf cartes de remboursement émises en Saskatchewan · à l’échelle' },
  en: { eyebrow: 'Canadian Tire · two cards, two rules', title: 'The gift card never expires. The Refund Card does, after a year.',
    none: 'Never expires', year: '1 year', d: 'd', axis: 'days after purchase or card issue', beyond: 'no limit',
    rows: [
      ['Gift card', 'Bought in store or received', null, 'var(--green)'],
      ['Refund Card', 'Issued on some returns', 365, 'var(--gold)'],
      ['Item return', 'Most items, with receipt', 90, '#5FD3AE'],
      ['Receipt look-up', 'Credit or debit card purchases', 90, '#5FD3AE'],
      ['Electronics return', 'Electronics and e-scooters', 30, '#5FD3AE'],
    ],
    src: 'Sources: canadiantire.ca (returns, gift card FAQ) · checked November 29, 2026 · except Refund Cards issued in Saskatchewan · to scale' }
};

function compare4(t) {
  const head = `<div></div>` + t.cols.map(c => `<div class="ch"><div class="h a">${c[0]}</div><div class="b">${c[1]}</div></div>`).join('');
  const body = t.rows.map(([k, v], i) => `<div class="k">${k}</div>` + v.map(x => `<div class="c${i === t.hl ? ' hl' : ''}"><span>${x}</span></div>`).join('')).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:44px 56px 32px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
  h1{font-size:38px;line-height:1.1;margin-top:10px;font-weight:800}
  .g{display:grid;grid-template-columns:150px repeat(4,1fr);gap:8px 10px;margin-top:24px;align-items:stretch}
  .ch{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--green);border-radius:12px;padding:10px 14px}
  .ch .a{font-size:21px;font-weight:800}.ch .b{color:var(--muted);font-size:13px;margin-top:2px}
  .k{color:var(--muted);font-size:15px;font-weight:700;display:flex;align-items:center}
  .c{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 14px;font-size:15.5px;line-height:1.3;font-weight:500;display:flex;align-items:center;min-height:96px}
  .c.hl{color:var(--gold);font-weight:700}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:14px;margin-top:auto}
  .foot p{color:var(--muted);font-size:13px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="g">${head}${body}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}
const P = {
  fr: { eyebrow: 'Cartes-cadeaux · 4 provinces', title: 'Pas de date d’expiration. Le crédit après un retour, c’est moins clair.', hl: 2,
    cols: [['Québec', 'OPC'], ['Ontario', 'Gouv. de l’Ontario'], ['C.-B.', 'Consumer Protection BC'], ['Alberta', 'Gouv. de l’Alberta']],
    rows: [
      ['Date d’expiration', ['Interdite, sauf usage illimité d’un service pour une période', 'Interdite, sauf service précis ou bienfaisance', 'Interdite, sauf bien ou service précis, carte vendue à rabais, bienfaisance', 'Interdite, sauf carte d’une institution financière']],
      ['Carte de centre commercial', ['3,50 $ à l’émission, ou 2,50 $/mois dès le 15e mois sans usage', '1,50 $ à l’achat ; max. 2,50 $/mois après 15 mois', '1,50 $ à l’achat ; max. 2,50 $/mois', 'Pas de règle propre ; frais d’inactivité interdits sur toute carte']],
      ['Crédit remis après un retour', ['Non précisé par l’OPC', 'Non précisé', 'Peut expirer s’il est un geste commercial', 'Non précisé']],
    ],
    src: 'Sources : OPC, ontario.ca, consumerprotectionbc.ca, alberta.ca · vérifié le 29 novembre 2026 · résumé : d’autres exceptions s’appliquent' },
  en: { eyebrow: 'Gift cards · 4 provinces', title: 'No expiry dates. Store credit after a return is less clear.', hl: 2,
    cols: [['Quebec', 'OPC'], ['Ontario', 'Gov. of Ontario'], ['B.C.', 'Consumer Protection BC'], ['Alberta', 'Gov. of Alberta']],
    rows: [
      ['Expiry date', ['Banned, except unlimited use of a service for a period', 'Banned, except one specific service or charity', 'Banned, except specific good or service, discounted or charity cards', 'Banned, except cards from a financial institution']],
      ['Shopping mall card', ['$3.50 at issue, or $2.50/month from month 15 if unused', '$1.50 at purchase; max. $2.50/month after 15 months', '$1.50 at purchase; max. $2.50/month', 'No specific rule; dormancy fees banned on all cards']],
      ['Credit given after a return', ['Not addressed by the OPC', 'Not addressed', 'May expire if given as goodwill', 'Not addressed']],
    ],
    src: 'Sources: OPC, ontario.ca, consumerprotectionbc.ca, alberta.ca · checked November 29, 2026 · summary: other exceptions apply' }
};

function cover() {
  return `<style>${CSS}
  .wrap{width:1200px;height:630px;position:relative;overflow:hidden;background:
    radial-gradient(700px 420px at 30% 40%, rgba(30,184,133,.18), transparent 70%), radial-gradient(600px 380px at 85% 70%, rgba(246,184,40,.12), transparent 70%), var(--bg)}
  .logo{position:absolute;left:72px;top:60px;height:34px}
  .card{position:absolute;width:440px;height:276px;border-radius:24px;padding:30px 34px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .g{left:120px;top:170px;transform:rotate(-6deg);background:linear-gradient(135deg,#1EB885,#128A63)}
  .r{left:620px;top:220px;transform:rotate(5deg);background:linear-gradient(135deg,#2A3039,#1D222A);border:2px solid #F6B828}
  .chip{width:58px;height:44px;border-radius:9px;background:linear-gradient(135deg,#F6D77A,#C99A1E)}
  .bow{position:absolute;right:34px;top:26px;width:66px;height:66px;border-radius:50%;border:8px solid rgba(255,255,255,.85)}
  .inf{position:absolute;right:40px;bottom:6px;font-size:150px;line-height:1;font-weight:800;color:#0E1217}
  .num{position:absolute;left:34px;bottom:34px;display:flex;gap:14px}
  .num span{width:62px;height:12px;border-radius:6px;background:rgba(14,18,23,.45)}
  .r .num span{background:#3A414C}
  .glass{position:absolute;right:46px;bottom:34px;width:84px;height:120px}
  .glass:before,.glass:after{content:'';position:absolute;left:0;right:0;height:60px;background:var(--gold);}
  .glass:before{top:0;clip-path:polygon(0 0,100% 0,52% 100%,48% 100%);opacity:.35}
  .glass:after{bottom:0;clip-path:polygon(48% 0,52% 0,100% 100%,0 100%)}
  .tl{position:absolute;left:620px;top:540px;width:480px;height:6px;border-radius:3px;background:#272C34}
  .tl i{position:absolute;left:0;top:0;height:6px;width:60%;border-radius:3px;background:var(--gold)}
  .tl b{position:absolute;left:60%;top:-9px;width:24px;height:24px;border-radius:50%;background:var(--gold)}
  </style><div class="wrap">
  <img class="logo" src="${LOGO}">
  <div class="card g"><div class="chip"></div><div class="bow"></div><div class="inf h">∞</div><div class="num"><span></span><span></span><span></span></div></div>
  <div class="card r"><div class="chip"></div><div class="glass"></div><div class="num"><span></span><span></span><span></span></div></div>
  <div class="tl"><i></i><b></b></div>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const only = process.argv[3];
  let jobs = [['cover.png', cover(), 1200, 630],
    ['cartes-canadian-tire-fr.png', unlimited(U.fr), 1200, 675], ['cartes-canadian-tire-en.png', unlimited(U.en), 1200, 675],
    ['provinces-fr.png', compare4(P.fr), 1200, 675], ['provinces-en.png', compare4(P.en), 1200, 675]];
  if (only) jobs = jobs.filter(j => j[0].startsWith(only));
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
