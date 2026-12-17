// Visuels de l'article « politique de retour Apple ». Usage: node render-apple.js <outDir>
// Gabarits :
//  - dates(lang) : plusieurs achats à des dates différentes, chacun de sa date d'achat/réception à sa date limite,
//    sur un axe de vraies dates (barre de couleur par magasin, pastille au départ, date de fin à droite).
//    Réutilisable pour tout « acheté tel jour, chez tel marchand : jusqu'à quand ».
//  - years(lang) : durées à l'échelle en années (retour, garantie du fabricant, garantie de bon fonctionnement),
//    avec une barre hachurée « sans durée fixe » pour la garantie légale.
//  - cover() : couverture sans texte dépendant de la langue (boîte de téléphone, reçu, pastilles 15 et 3).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = __dirname;
const b64 = p => fs.readFileSync(path.join(S, p)).toString('base64');
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format('woff2')}`;
const fdir = pre => 'fonts/' + fs.readdirSync(path.join(S, 'fonts')).find(d => d.startsWith(pre) && !d.endsWith('.tgz')) + '/files/';
const FD = fdir('fontsource-funnel-display') + 'funnel-display-latin-';
const DM = fdir('fontsource-dm-sans') + 'dm-sans-latin-';
const CSS = [font('Funnel Display', FD + '700-normal.woff2', 700), font('Funnel Display', FD + '800-normal.woff2', 800),
  font('DM Sans', DM + '400-normal.woff2', 400), font('DM Sans', DM + '500-normal.woff2', 500), font('DM Sans', DM + '700-normal.woff2', 700)].join('') + `
:root{--bg:#14181F;--fg:#F0F2F5;--card:#1D222A;--line:#272C34;--muted:#8491A4;--green:#1EB885;--gold:#F6B828}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:'DM Sans',sans-serif}
.h{font-family:'Funnel Display',sans-serif}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;
const FOOT = `.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:10px;margin-top:auto;gap:20px}
  .foot p{color:var(--muted);font-size:12px;max-width:980px;line-height:1.35}.foot img{height:20px}`;

const D = s => new Date(s + 'T12:00:00Z');
const A0 = D('2026-12-01'), A1 = D('2027-01-24');
const pct = d => Math.max(0, Math.min(100, (D(d) - A0) / (A1 - A0) * 100));

function dates(lang) {
  const fr = lang === 'fr';
  const AP = 'var(--green)', BB = 'var(--gold)';
  const t = fr ? {
    eyebrow: 'Calcul ReFound · achats Apple de décembre 2026', title: 'Même mois, même marque : sept dates limites de retour',
    rows: [
      { a: 'iPhone · apple.com', b: 'reçu le 9 déc. · prolongation des Fêtes', f: '2026-12-09', to: '2027-01-08', c: AP, end: '8 janv.' },
      { a: 'iPad · boutique Apple Store', b: 'acheté le 20 déc. · 15 jours', f: '2026-12-20', to: '2027-01-04', c: AP, end: '4 janv.*' },
      { a: 'iPad · apple.com', b: 'reçu le 28 déc. · 15 jours calendaires', f: '2026-12-28', to: '2027-01-12', c: AP, end: '12 janv.' },
      { a: 'AirPods · Best Buy', b: 'achetés le 5 déc. · boîte scellée seulement', f: '2026-12-05', to: '2027-01-10', c: BB, end: '10 janv.' },
      { a: 'MacBook · Best Buy', b: 'acheté le 18 déc. · 30 jours', f: '2026-12-18', to: '2027-01-17', c: BB, end: '17 janv.' },
      { a: 'iPhone débloqué · Best Buy', b: 'acheté le 1er déc. · 30 jours, sans prolongation', f: '2026-12-01', to: '2026-12-31', c: BB, end: '31 déc.' },
      { a: 'iPhone avec forfait · Best Buy', b: 'acheté le 18 déc. · 15 jours, même magasin', f: '2026-12-18', to: '2027-01-02', c: BB, end: '2 janv.' },
    ],
    ticks: [['2026-12-01', '1er déc.'], ['2026-12-15', '15 déc.'], ['2027-01-01', '1er janv.'], ['2027-01-15', '15 janv.']],
    lg: [[AP, 'Apple'], [BB, 'Best Buy']],
    note: '* Prolongation au 8 janv. non mentionnée pour les achats en boutique : à demander.',
    src: 'Sources : apple.com (Retours et remboursements ; Politiques d’achat de l’Apple Store), bestbuy.ca (Return and Exchange Policies ; Extended Holiday Returns) · vérifié le 17 déc. 2026 · délai ajouté à la date d’achat ou de réception'
  } : {
    eyebrow: 'ReFound calculation · Apple purchases in December 2026', title: 'Same month, same brand: seven return deadlines',
    rows: [
      { a: 'iPhone · apple.com', b: 'received Dec. 9 · holiday extension', f: '2026-12-09', to: '2027-01-08', c: AP, end: 'Jan. 8' },
      { a: 'iPad · Apple Store', b: 'bought Dec. 20 · 15 days', f: '2026-12-20', to: '2027-01-04', c: AP, end: 'Jan. 4*' },
      { a: 'iPad · apple.com', b: 'received Dec. 28 · 15 calendar days', f: '2026-12-28', to: '2027-01-12', c: AP, end: 'Jan. 12' },
      { a: 'AirPods · Best Buy', b: 'bought Dec. 5 · sealed box only', f: '2026-12-05', to: '2027-01-10', c: BB, end: 'Jan. 10' },
      { a: 'MacBook · Best Buy', b: 'bought Dec. 18 · 30 days', f: '2026-12-18', to: '2027-01-17', c: BB, end: 'Jan. 17' },
      { a: 'Unlocked iPhone · Best Buy', b: 'bought Dec. 1 · 30 days, no extension', f: '2026-12-01', to: '2026-12-31', c: BB, end: 'Dec. 31' },
      { a: 'iPhone on a plan · Best Buy', b: 'bought Dec. 18 · 15 days, same store', f: '2026-12-18', to: '2027-01-02', c: BB, end: 'Jan. 2' },
    ],
    ticks: [['2026-12-01', 'Dec. 1'], ['2026-12-15', 'Dec. 15'], ['2027-01-01', 'Jan. 1'], ['2027-01-15', 'Jan. 15']],
    lg: [[AP, 'Apple'], [BB, 'Best Buy']],
    note: '* The January 8 extension isn’t mentioned for in-store purchases: ask at checkout.',
    src: 'Sources: apple.com (Returns and Refunds; Apple Retail Store Purchase Policies), bestbuy.ca (Return and Exchange Policies; Extended Holiday Returns) · checked Dec. 17, 2026 · period added to the purchase or delivery date'
  };
  const rows = t.rows.map(r => `<div class="row"><div class="lab"><div class="a">${r.a}</div><div class="b">${r.b}</div></div>
    <div class="track"><div class="seg" style="left:${pct(r.f)}%;width:${pct(r.to) - pct(r.f)}%;background:${r.c}"></div>
    <div class="dot" style="left:${pct(r.f)}%"></div>
    <span class="end h" style="left:calc(${pct(r.to)}% + 10px)">${r.end}</span></div></div>`).join('');
  const ticks = t.ticks.map(([d, l]) => `<span style="left:${pct(d)}%;transform:translateX(${pct(d) === 0 ? 0 : -50}%)">${l}</span>`).join('');
  const grid = t.ticks.map(([d]) => `<div class="gl" style="left:${pct(d)}%"></div>`).join('');
  const lg = t.lg.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:30px 50px 22px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:14px}
  h1{font-size:32px;line-height:1.1;margin-top:6px;font-weight:800}
  .lg{display:flex;gap:18px;margin-top:10px;color:var(--muted);font-size:13px}.lg i{display:inline-block;width:22px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .grid{position:relative;margin-top:14px}
  .rows{display:grid;gap:9px;position:relative}
  .row{display:grid;grid-template-columns:330px 1fr;gap:18px;align-items:center}
  .a{font-weight:700;font-size:16px}.b{color:var(--muted);font-size:12.5px;margin-top:1px}
  .track{height:44px;background:var(--card);border:1px solid var(--line);border-radius:8px;position:relative}
  .seg{position:absolute;top:8px;bottom:8px;border-radius:6px}
  .dot{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--fg);border:3px solid var(--bg)}
  .end{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:16px;white-space:nowrap}
  .gls{position:absolute;left:348px;right:0;top:0;bottom:0;pointer-events:none}.gl{position:absolute;top:-6px;bottom:-6px;border-left:1px dashed #3A414C}
  .axis{display:grid;grid-template-columns:330px 1fr;gap:18px;color:var(--muted);font-size:13px;margin-top:10px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;white-space:nowrap}
  .note{color:var(--muted);font-size:13px;margin-top:10px}
  ${FOOT}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="lg">${lg}</div>
  <div class="grid"><div class="gls">${grid}</div><div class="rows">${rows}</div></div>
  <div class="axis"><div></div><div>${ticks}</div></div>
  <div class="note">${t.note}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function years(lang) {
  const fr = lang === 'fr';
  const MAX = 3.4, w = y => y / MAX * 100;
  const G = 'var(--gold)', E = 'var(--green)', W = '#7FB2FF';
  const hatch = c => `repeating-linear-gradient(135deg,${c} 0 8px,rgba(0,0,0,0) 8px 15px)`;
  const t = fr ? {
    eyebrow: 'Produit Apple acheté neuf au Québec depuis le 5 octobre 2026', title: 'Le retour dure quelques semaines, les garanties des années',
    groups: [
      ['iPhone, iPad, Mac', [[G, 30 / 365, 'Retour', '15 à 30 jours'], [W, 1, 'Garantie limitée d’Apple', '1 an dès l’achat'], [E, 3, 'Garantie de bon fonctionnement', '3 ans dès la livraison']]],
      ['AirPods, Apple Watch', [[G, 30 / 365, 'Retour', '15 à 30 jours'], [W, 1, 'Garantie limitée d’Apple', '1 an dès l’achat'], ['hatch', MAX, 'Garantie légale', 'durée raisonnable, non chiffrée par la loi']]],
    ],
    ticks: [[0, 'Achat'], [1, '1 an'], [2, '2 ans'], [3, '3 ans']],
    src: 'Sources : apple.com (garanties limitées d’un an, Canada), bestbuy.ca, educaloi.qc.ca, opc.gouv.qc.ca · vérifié le 17 déc. 2026 · barres à l’échelle · écouteurs et montres absents de la liste de la garantie de bon fonctionnement'
  } : {
    eyebrow: 'Apple product bought new in Quebec since October 5, 2026', title: 'The return lasts weeks, the warranties last years',
    groups: [
      ['iPhone, iPad, Mac', [[G, 30 / 365, 'Return', '15 to 30 days'], [W, 1, 'Apple limited warranty', '1 year from purchase'], [E, 3, 'Warranty of good working order', '3 years from delivery']]],
      ['AirPods, Apple Watch', [[G, 30 / 365, 'Return', '15 to 30 days'], [W, 1, 'Apple limited warranty', '1 year from purchase'], ['hatch', MAX, 'Legal warranty', 'reasonable length, no number set by law']]],
    ],
    ticks: [[0, 'Purchase'], [1, '1 year'], [2, '2 years'], [3, '3 years']],
    src: 'Sources: apple.com (one-year limited warranties, Canada), bestbuy.ca, educaloi.qc.ca, opc.gouv.qc.ca · checked Dec. 17, 2026 · bars to scale · headphones and watches aren’t on the warranty of good working order list'
  };
  const groups = t.groups.map(([name, rows]) => `<div class="grp"><div class="gn h">${name}</div>${rows.map(([c, y, a, b]) => {
    const bg = c === 'hatch' ? `background:${hatch('#C9CED6')};border:1px solid #6B7380` : `background:${c}`;
    const inside = y > 1.5;
    return `<div class="row"><div class="lab"><span class="a">${a}</span></div><div class="track">
      <div class="seg" style="width:${w(y)}%;${bg}"></div>
      <span class="val" style="${inside && c !== 'hatch' ? 'left:auto;right:calc(' + (100 - w(y)) + '% + 12px);color:#0E1217' : c === 'hatch' ? 'left:12px;background:var(--bg);padding:2px 8px;border-radius:5px' : 'left:calc(' + w(y) + '% + 10px)'}">${b}</span></div></div>`;
  }).join('')}</div>`).join('');
  const ticks = t.ticks.map(([y, l]) => `<span style="left:${w(y)}%;transform:translateX(${y === 0 ? 0 : -50}%)">${l}</span>`).join('');
  const grid = t.ticks.map(([y]) => `<div class="gl" style="left:${w(y)}%"></div>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:30px 50px 22px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:14px}
  h1{font-size:32px;line-height:1.1;margin-top:6px;font-weight:800}
  .body{position:relative;margin-top:16px}
  .grp{margin-bottom:14px}.gn{font-size:20px;font-weight:800;margin-bottom:8px}
  .row{display:grid;grid-template-columns:290px 1fr;gap:18px;align-items:center;margin-bottom:8px}
  .a{font-weight:700;font-size:15px;color:#D5DAE1}
  .track{height:38px;background:var(--card);border:1px solid var(--line);border-radius:8px;position:relative;overflow:hidden}
  .seg{position:absolute;left:0;top:0;bottom:0;border-radius:7px;min-width:8px}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:700;font-size:14.5px;white-space:nowrap}
  .gls{position:absolute;left:308px;right:0;top:0;bottom:0;pointer-events:none}.gl{position:absolute;top:0;bottom:0;border-left:1px dashed #3A414C}
  .axis{display:grid;grid-template-columns:290px 1fr;gap:18px;color:var(--muted);font-size:13px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;white-space:nowrap}
  ${FOOT}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="body"><div class="gls">${grid}</div>${groups}</div>
  <div class="axis"><div></div><div>${ticks}</div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  return `<style>${CSS}
  .wrap{width:1200px;height:630px;position:relative;overflow:hidden;background:
    radial-gradient(640px 420px at 25% 50%, rgba(30,184,133,.16), transparent 70%),
    radial-gradient(640px 420px at 85% 40%, rgba(246,184,40,.13), transparent 70%), var(--bg)}
  .logo{position:absolute;left:64px;top:52px;height:32px}
  .box{position:absolute;left:120px;top:150px;width:230px;height:330px;background:#F4F1E8;border-radius:22px;box-shadow:0 28px 56px rgba(0,0,0,.5);transform:rotate(-6deg)}
  .box .ph{position:absolute;left:52px;top:44px;width:126px;height:242px;border-radius:24px;background:#2A3039;border:6px solid #3B434E}
  .box .ph:after{content:'';position:absolute;left:40px;top:10px;width:34px;height:8px;border-radius:5px;background:#14181F}
  .bow{position:absolute;left:300px;top:128px;width:70px;height:70px;border-radius:50%;background:#E5484D;box-shadow:0 10px 22px rgba(0,0,0,.35)}
  .r{position:absolute;left:420px;top:170px;width:270px;background:#F4F1E8;border-radius:6px;padding:24px 22px 26px;transform:rotate(3deg);box-shadow:0 28px 56px rgba(0,0,0,.45)}
  .r .t{height:14px;width:55%;margin:0 auto 18px;background:#CFCBBF;border-radius:4px}
  .r .l{height:13px;background:#D9D5CA;border-radius:3px;margin:13px 0}
  .r .hl{background:rgba(30,184,133,.6)}
  .r hr{border:0;border-top:2px dashed #B9B5AA;margin:16px 0}
  .r .bars{height:40px;background:#D9D5CA;border-radius:4px}
  .pill{position:absolute;width:200px;height:120px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#0E1217;
        font-family:'Funnel Display';font-weight:800;box-shadow:0 18px 40px rgba(0,0,0,.4)}
  .pill b{font-size:72px;line-height:.9}
  .pill i{display:block;width:70px;height:8px;border-radius:4px;background:rgba(14,18,23,.35);margin-top:10px}
  .arrow{position:absolute;left:740px;color:var(--fg);opacity:.75;font-size:40px;font-weight:800}
  </style><div class="wrap"><img class="logo" src="${LOGO}">
  <div class="box"><div class="ph"></div></div><div class="bow"></div>
  <div class="r"><div class="t"></div><div class="l" style="width:80%"></div><div class="l hl"></div><div class="l" style="width:66%"></div>
    <hr><div class="l" style="width:52%"></div><div class="l" style="width:38%"></div><hr><div class="bars"></div></div>
  <div class="arrow" style="top:170px">→</div><div class="pill" style="left:820px;top:130px;background:var(--gold)"><b>15</b><i></i></div>
  <div class="arrow" style="top:360px">→</div><div class="pill" style="left:880px;top:320px;background:var(--green)"><b>3</b><i></i></div>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const jobs = [['cover.png', cover(), 1200, 630], ['dates-apple-fr.png', dates('fr'), 1200, 675], ['dates-apple-en.png', dates('en'), 1200, 675],
    ['garanties-apple-fr.png', years('fr'), 1200, 675], ['garanties-apple-en.png', years('en'), 1200, 675]];
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
