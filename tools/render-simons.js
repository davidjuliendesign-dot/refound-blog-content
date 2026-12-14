// Visuels de posts/politique-retour-simons. Usage: node render-simons.js <outDir> [prefix]
// Gabarits : calendar() de render-reitmans.js (prolongation des Fêtes « si elle s’applique »), feeShare() (frais fixes en % du montant payé, barres à l’échelle, ligne « refusé » sous un minimum) et une couverture sans texte dépendant de la langue (cintre + étiquette solde + 31.01).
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
.h{font-family:'Funnel Display',sans-serif}
.wrap{width:1200px;height:675px;padding:52px 64px 40px;display:flex;flex-direction:column}
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:18px}
h1{font-size:44px;line-height:1.1;margin-top:12px;font-weight:800}
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:16px;margin-top:auto}
.foot p{color:var(--muted);font-size:14px;max-width:900px}.foot img{height:22px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;


// calendar(): rows = [label, sub, startISO, normalEndISO, extendedEndISO|null, endLabel]; axis = [fromISO, toISO]; marker = [ISO, label]
const day = s => Date.parse(s + 'T12:00:00Z') / 864e5;
function calendar(t) {
  const [a0, a1] = t.axis.map(day); const span = a1 - a0; const x = s => (day(s) - a0) / span * 100;
  const rows = t.rows.map(([lab, sub, s, n, e, el]) => {
    const l = x(s), wn = x(n) - l, we = e ? x(e) - x(n) : 0;
    const endX = e ? x(e) : x(n);
    return `<div class="row"><div><div class="a">${lab}</div><div class="b">${sub}</div></div>
    <div class="track"><div class="bn" style="left:${l}%;width:${wn}%"></div>
    ${we > 0 ? `<div class="be" style="left:${x(n)}%;width:${we}%"></div>` : ''}
    <span class="h val" style="${endX > 80 ? `right:${100 - endX}%;margin-right:10px;text-align:right` : `left:calc(${endX}% + 10px)`}">${el}</span></div></div>`;
  }).join('');
  return `<style>${CSS}
  .legend{display:flex;gap:28px;margin-top:16px;font-size:16px;color:var(--muted)}.legend i{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:8px;vertical-align:-2px}
  .rows{margin-top:18px;display:grid;gap:9px;position:relative}
  .row{display:grid;grid-template-columns:300px 1fr;gap:24px;align-items:center}
  .a{font-weight:700;font-size:20px}.b{color:var(--muted);font-size:14px;margin-top:2px}
  .track{height:40px;background:var(--card);border:1px solid var(--line);border-radius:10px;position:relative}
  .bn{position:absolute;top:6px;bottom:6px;background:var(--gold);border-radius:6px 0 0 6px;min-width:4px}
  .be{position:absolute;top:6px;bottom:6px;background:var(--green);border-radius:0 6px 6px 0}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:18px;white-space:nowrap;background:#0E1217;padding:2px 8px;border-radius:6px}
  .grid{display:grid;grid-template-columns:300px 1fr;gap:24px;position:absolute;inset:0;pointer-events:none}
  .mk{position:absolute;top:-8px;bottom:-8px;border-left:2px dashed var(--green)}
  .axis{display:grid;grid-template-columns:300px 1fr;gap:24px;color:var(--muted);font-size:15px;margin-top:10px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
  .mkl{color:var(--green);font-weight:700}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="legend"><span><i style="background:var(--gold)"></i>${t.ln}</span><span><i style="background:var(--green)"></i>${t.le}</span></div>
  <div class="rows">${rows}<div class="grid"><div></div><div style="position:relative"><div class="mk" style="left:${x(t.marker[0])}%"></div></div></div></div>
  <div class="axis"><div></div><div>${t.ticks.map(([s, l]) => `<span style="left:${x(s)}%">${l}</span>`).join('')}<span class="mkl" style="left:${x(t.marker[0])}%;top:22px">${t.marker[1]}</span></div></div>
  <div class="foot" style="margin-top:auto"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const C = {
  fr: { eyebrow: 'Simons · retours des Fêtes 2026', title: 'Réception ou achat → dernier jour pour le retour',
    ln: 'Délai normal (30 jours à prix courant, 10 jours en solde)', le: 'Jusqu’au 31 janvier si l’achat compte comme achat des Fêtes',
    rows: [['Prix courant', 'Commande reçue le 1er déc.', '2026-12-01', '2026-12-31', '2027-01-31', '31 déc. → 31 janv.'],
      ['Prix courant', 'Commande reçue le 8 déc.', '2026-12-08', '2027-01-07', '2027-01-31', '7 janv. → 31 janv.'],
      ['En solde', 'Commande reçue le 12 déc.', '2026-12-12', '2026-12-22', '2027-01-31', '22 déc. → 31 janv.'],
      ['Prix courant', 'Acheté en magasin le 26 déc.', '2026-12-26', '2027-01-25', '2027-01-31', '25 janv. → 31 janv.'],
      ['En solde', 'Acheté en magasin le 26 déc.', '2026-12-26', '2027-01-05', '2027-01-31', '5 janv. → 31 janv.']],
    axis: ['2026-11-28', '2027-03-10'], marker: ['2027-01-31', '31 janv. 2027'],
    ticks: [['2026-12-01', '1er déc.'], ['2026-12-25', 'Noël'], ['2027-01-15', '15 janv.']],
    src: 'Calcul ReFound d’après simons.ca (Politique d’échange et de retour) · vérifié le 14 décembre 2026 · la page ne précise pas le début de la période des Fêtes' },
  en: { eyebrow: 'Simons · 2026 holiday returns', title: 'Delivery or purchase → last day to return',
    ln: 'Regular window (30 days regular price, 10 days on sale)', le: 'Until January 31 if it counts as a holiday purchase',
    rows: [['Regular price', 'Order received Dec 1', '2026-12-01', '2026-12-31', '2027-01-31', 'Dec 31 → Jan 31'],
      ['Regular price', 'Order received Dec 8', '2026-12-08', '2027-01-07', '2027-01-31', 'Jan 7 → Jan 31'],
      ['On sale', 'Order received Dec 12', '2026-12-12', '2026-12-22', '2027-01-31', 'Dec 22 → Jan 31'],
      ['Regular price', 'Bought in store Dec 26', '2026-12-26', '2027-01-25', '2027-01-31', 'Jan 25 → Jan 31'],
      ['On sale', 'Bought in store Dec 26', '2026-12-26', '2027-01-05', '2027-01-31', 'Jan 5 → Jan 31']],
    axis: ['2026-11-28', '2027-03-10'], marker: ['2027-01-31', 'Jan 31, 2027'],
    ticks: [['2026-12-01', 'Dec 1'], ['2026-12-25', 'Christmas'], ['2027-01-15', 'Jan 15']],
    src: 'ReFound calculation based on simons.ca (Exchange and Return Policy) · checked December 14, 2026 · the page does not say when the holiday season starts' }
};

// feeShare(): rows = [label, sub, pct|null, valueLabel]; bars to scale on 0-100 %
function feeShare(t) {
  const rows = t.rows.map(([lab, sub, pct, v]) => `<div class="row"><div><div class="a">${lab}</div><div class="b">${sub}</div></div>
    <div class="track">${pct === null ? `<span class="no">${v}</span>` : `<div class="bar" style="width:${pct}%"></div><span class="h val" style="left:calc(${pct}% + 12px)">${v}</span>`}</div></div>`).join('');
  return `<style>${CSS}
  .sub{color:var(--muted);font-size:19px;margin-top:10px}
  .rows{margin-top:26px;display:grid;gap:12px}
  .row{display:grid;grid-template-columns:260px 1fr;gap:24px;align-items:center}
  .a{font-weight:700;font-size:22px}.b{color:var(--muted);font-size:15px;margin-top:2px}
  .track{height:46px;background:var(--card);border:1px solid var(--line);border-radius:10px;position:relative}
  .bar{position:absolute;left:0;top:7px;bottom:7px;background:var(--gold);border-radius:6px}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:22px}
  .no{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--muted);font-weight:700;font-size:17px}
  .axis{display:grid;grid-template-columns:260px 1fr;gap:24px;color:var(--muted);font-size:14px;margin-top:8px}
  .axis div:last-child{display:flex;justify-content:space-between}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1><div class="sub">${t.sub}</div>
  <div class="rows">${rows}</div><div class="axis"><div></div><div><span>0 %</span><span>25 %</span><span>50 %</span><span>75 %</span><span>100 %</span></div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}
const F = {
  fr: { eyebrow: 'Simons · retour en ligne d’un non-membre', title: '11,49 $ de frais : quelle part de ce que vous avez payé?',
    sub: '9,99 $ + TPS 0,50 $ + TVQ 1,00 $, par demande de retour',
    rows: [['Article de 9 $', 'payé 10,35 $', null, 'Demande refusée en ligne : moins de 10 $ avant taxes'],
      ['Article de 20 $', 'payé 23,00 $', 49.96, '50 %'], ['Article de 40 $', 'payé 45,99 $', 24.98, '25 %'],
      ['Article de 80 $', 'payé 91,98 $', 12.49, '12 %'], ['Article de 150 $', 'payé 172,46 $', 6.66, '7 %']],
    src: 'Calcul ReFound d’après simons.ca et Revenu Québec (TPS 5 %, TVQ 9,975 %) · 14 décembre 2026 · un achat en ligne peut être rapporté en magasin, sauf exclusivités Web' },
  en: { eyebrow: 'Simons · non-member online return', title: 'An $11.49 fee: what share of what you paid?',
    sub: '$9.99 + $0.50 GST + $1.00 QST, per return request',
    rows: [['$9 item', 'paid $10.35', null, 'Request refused online: under $10 before tax'],
      ['$20 item', 'paid $23.00', 49.96, '50%'], ['$40 item', 'paid $45.99', 24.98, '25%'],
      ['$80 item', 'paid $91.98', 12.49, '12%'], ['$150 item', 'paid $172.46', 6.66, '7%']],
    src: 'ReFound calculation based on simons.ca and Revenu Québec (5% GST, 9.975% QST) · December 14, 2026 · online purchases can be returned in store, except online-only items' }
};

function cover() {
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(700px 420px at 78% 40%, rgba(30,184,133,.18), transparent 70%), var(--bg)}
  .left{position:absolute;left:72px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:30px;width:520px}
  .left img{height:34px;align-self:flex-start}
  .big{font-size:110px;line-height:.95;font-weight:800;letter-spacing:-.02em}.big em{font-style:normal;color:var(--green)}
  .chips{display:flex;gap:14px}.chip{border:2px solid var(--line);background:var(--card);border-radius:999px;padding:10px 24px;font-weight:800;font-size:30px}
  .hanger{position:absolute;left:610px;top:60px;width:320px}
  .tag{position:absolute;left:700px;top:250px;width:210px;height:120px;background:var(--gold);color:#14181F;border-radius:10px 40px 40px 10px;transform:rotate(-8deg);display:flex;align-items:center;justify-content:center;gap:14px;box-shadow:0 20px 40px rgba(0,0,0,.4)}
  .tag b{font-family:'Funnel Display';font-size:64px;line-height:1}.tag i{width:20px;height:20px;border-radius:50%;background:var(--bg);position:absolute;right:22px;top:50px}
  .tag s{font-size:26px;font-weight:700;opacity:.7}
  .stamp{position:absolute;right:80px;bottom:70px;width:190px;height:190px;border-radius:50%;background:var(--green);color:#0E1217;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-10deg);box-shadow:0 18px 40px rgba(0,0,0,.4)}
  .stamp b{font-family:'Funnel Display';font-size:66px;line-height:1}.stamp span{font-weight:700;font-size:18px;letter-spacing:.08em}
  </style><div class="c"><div class="left"><img src="${LOGO}"><div class="big h">Sim<em>ons</em></div>
  <div class="chips"><div class="chip h" style="color:var(--fg)">30</div><div class="chip h" style="color:var(--gold)">10</div><div class="chip h" style="color:var(--green)">31.01</div></div></div>
  <svg class="hanger" viewBox="0 0 300 200" fill="none" stroke="#F0F2F5" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M150 62c0-18 14-28 28-26 16 2 22 22 10 32-8 6-38 22-38 22L22 160c-10 6-6 18 6 18h244c12 0 16-12 6-18L150 90"/></svg>
  <div class="tag"><b>%</b><i></i></div>
  <div class="stamp"><b>31.01</b><span>2027</span></div></div>`;
}
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const only = process.argv[3];
  let jobs = [['cover.png', cover(), 630]];
  for (const l of ['fr', 'en']) { jobs.push([`retours-fetes-${l}.png`, calendar(C[l]), 675]); jobs.push([`frais-retour-${l}.png`, feeShare(F[l]), 675]); }
  if (only) jobs = jobs.filter(j => j[0].startsWith(only));
  const b = await chromium.launch();
  for (const [name, html, h] of jobs) {
    const p = await b.newPage({ viewport: { width: 1200, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
