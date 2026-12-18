// Visuels de l'article « scanner-recus-scanner-documents ». Usage: node render-scanner-recus.js <outDir>
// Gabarits :
//  - cover() : couverture 1200×630 sans texte dépendant de la langue (reçu papier → scanner de documents (page
//    plate) vs reçu « compris » : ligne surlignée, pastilles retour / garantie / carte).
//  - methods() : matrice méthodes × critères (5 × 5), une pastille par cellule : vert = oui, doré = sous condition,
//    gris = à faire soi-même / non. Réutilisable pour toute comparaison « façons de faire » à critères qualitatifs.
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
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
.foot p{color:var(--muted);font-size:13px;max-width:930px}.foot img{height:20px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

function cover() {
  const lines = ['CDN 18 HD <A>', 'CER ES 5QT', 'VERNIS FINI SAT', 'EQ.H.R RW 4P 21', 'PILE ALC AA ENR'];
  const rc = (hl, faded) => lines.map((l, i) => `<div class="ln ${i === hl ? 'hl' : ''}" style="opacity:${faded ? 1 - i * 0.15 : 1}">${l.replace(/</g, '&lt;')}<span>${['31,54', '34,97', '18,53', '59,99', '24,99'][i]}</span></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 78% 40%,#1B3A31 0,#14181F 55%)}
  .paper{position:absolute;left:90px;top:95px;width:270px;height:440px;background:#F4F1E8;border-radius:6px;padding:26px 22px;transform:rotate(-5deg);box-shadow:0 20px 50px #0008}
  .paper .bar{height:12px;background:#CFCAB9;border-radius:3px;margin-bottom:10px}
  .ln{font-family:ui-monospace,Menlo,monospace;font-size:15px;font-weight:700;color:#3A3D44;display:flex;justify-content:space-between;padding:7px 4px;border-radius:4px}
  .paper .ln{color:#6B6A62}
  .grey{height:34px;background:#CFCAB9;border-radius:4px;margin-top:16px}
  .arrow{position:absolute;left:400px;top:285px;color:var(--green);font-size:64px;font-weight:800}
  .phone{position:absolute;left:520px;top:55px;width:300px;height:520px;border-radius:40px;background:#0E1116;border:3px solid #2E3440;padding:44px 18px 18px;box-shadow:0 24px 60px #000a}
  .scr{background:#F4F1E8;border-radius:10px;padding:14px 12px}
  .scr .ln{font-size:13px;padding:6px 4px}
  .hl{background:#F6B82855;outline:2px solid var(--gold)}
  .pills{position:absolute;left:850px;top:120px;display:flex;flex-direction:column;gap:26px}
  .pill{display:flex;align-items:center;gap:16px}
  .dot{width:74px;height:74px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Funnel Display';font-weight:800;font-size:30px}
  .bar2{height:16px;border-radius:8px;background:var(--line)}
  .logo{position:absolute;right:48px;bottom:36px;height:26px}
  </style><div class="c">
  <div class="paper"><div class="bar" style="width:60%"></div><div class="bar" style="width:40%"></div>${rc(-1, true)}<div class="grey"></div><div class="grey" style="width:70%"></div></div>
  <div class="arrow">→</div>
  <div class="phone"><div class="scr">${rc(1, false)}</div>
    <div style="margin-top:18px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px">
      <div class="bar2" style="width:85%;background:#F0F2F5"></div><div class="bar2" style="width:55%;margin-top:10px"></div></div></div>
  <div class="pills">
    <div class="pill"><div class="dot" style="background:#F6B82822;border:3px solid var(--gold);color:var(--gold)">90</div><div class="bar2" style="width:150px;background:var(--gold)"></div></div>
    <div class="pill"><div class="dot" style="background:#1EB88522;border:3px solid var(--green);color:var(--green)">✓</div><div class="bar2" style="width:230px;background:var(--green)"></div></div>
    <div class="pill"><div class="dot" style="background:#8491A422;border:3px solid var(--muted);color:var(--fg);font-size:22px">••••</div><div class="bar2" style="width:110px;background:var(--muted)"></div></div>
  </div>
  <img class="logo" src="${LOGO}"></div>`;
}

// t: {eyebrow,title,cols:[...5],rows:[[label, [k,text]x5]], legend:[g,o,n], src}
function methods(t) {
  const col = { g: 'var(--green)', o: 'var(--gold)', n: 'var(--muted)' };
  const cell = ([k, txt]) => `<div class="cell"><i style="background:${col[k]}"></i><span style="color:${k === 'n' ? 'var(--muted)' : 'var(--fg)'}">${txt}</span></div>`;
  const rows = t.rows.map((r, i) => `<div class="row ${i === t.rows.length - 1 ? 'last' : ''}"><div class="lab">${r[0]}</div>${r.slice(1).map(cell).join('')}</div>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:40px 56px 30px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:33px;line-height:1.12;margin-top:6px;font-weight:800}
  .grid{margin-top:18px;display:flex;flex-direction:column;gap:6px}
  .row,.hd{display:grid;grid-template-columns:210px repeat(5,1fr);gap:8px;align-items:stretch}
  .hd div{color:var(--muted);font-size:13.5px;font-weight:700;line-height:1.2;padding:0 6px}
  .row{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px;min-height:62px}
  .row.last{border:2px solid var(--green)}
  .lab{font-weight:700;font-size:16px;line-height:1.2;align-self:center}
  .cell{display:flex;gap:8px;align-items:center;font-size:14px;line-height:1.2}
  .cell i{flex:0 0 12px;height:12px;border-radius:50%}
  .leg{display:flex;gap:22px;margin-top:12px;color:var(--muted);font-size:13.5px}.leg span{display:flex;gap:7px;align-items:center}.leg i{width:11px;height:11px;border-radius:50%;display:inline-block}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="grid"><div class="hd"><div></div>${t.cols.map(c => `<div>${c}</div>`).join('')}</div>${rows}</div>
  <div class="leg"><span><i style="background:var(--green)"></i>${t.legend[0]}</span><span><i style="background:var(--gold)"></i>${t.legend[1]}</span><span><i style="background:var(--muted)"></i>${t.legend[2]}</span></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const M = {
  fr: {
    eyebrow: 'Garder ses reçus · 5 façons comparées', title: 'Une copie lisible ne suffit pas pour un retour ou une garantie',
    cols: ['Lisible à long terme', 'Retrouver le reçu', 'Savoir ce qu’est l’article', 'Date limite de retour', 'Garantie de l’article'],
    rows: [
      ['Papier dans un tiroir', ['n', 'Papier thermique : pâlit'], ['n', 'À la main'], ['n', 'Ligne abrégée'], ['n', 'À calculer soi-même'], ['n', 'Pas sur le reçu']],
      ['Photo dans la galerie', ['g', 'Oui'], ['o', 'Mêlée aux autres photos'], ['n', 'Ligne abrégée'], ['n', 'À calculer soi-même'], ['n', 'Pas sur le reçu']],
      ['Scanner de documents (Notes, Google Drive)', ['g', 'Oui'], ['o', 'Selon le nom du fichier'], ['n', 'Ligne abrégée'], ['n', 'À calculer soi-même'], ['n', 'Pas sur le reçu']],
      ['Reçu par courriel', ['g', 'Oui'], ['g', 'Recherche dans la boîte'], ['o', 'Selon le magasin'], ['n', 'À calculer soi-même'], ['o', 'Selon le magasin']],
      ['App de reçus (ex. ReFound)', ['g', 'Oui'], ['g', 'Magasin, date, montant'], ['o', 'Nom réel, quand disponible'], ['o', 'Estimée : politique générale'], ['o', 'Quand l’info est disponible']]],
    legend: ['Oui', 'Sous condition', 'À faire soi-même ou non'],
    src: 'ReFound, 18 déc. 2026 · Apple et Google (aide officielle sur la numérisation) · OPC : numériser les reçus sur papier thermique · reçus de test ReFound : aucune garantie imprimée'
  },
  en: {
    eyebrow: 'Keeping receipts · 5 ways compared', title: 'A readable copy isn’t enough for a return or a warranty',
    cols: ['Readable long term', 'Finding the receipt', 'Knowing what the item is', 'Return deadline', 'Item warranty'],
    rows: [
      ['Paper in a drawer', ['n', 'Thermal paper: fades'], ['n', 'By hand'], ['n', 'Abbreviated line'], ['n', 'Work it out yourself'], ['n', 'Not on the receipt']],
      ['Photo in your camera roll', ['g', 'Yes'], ['o', 'Mixed with other photos'], ['n', 'Abbreviated line'], ['n', 'Work it out yourself'], ['n', 'Not on the receipt']],
      ['Document scanner (Notes, Google Drive)', ['g', 'Yes'], ['o', 'Depends on file name'], ['n', 'Abbreviated line'], ['n', 'Work it out yourself'], ['n', 'Not on the receipt']],
      ['Emailed receipt', ['g', 'Yes'], ['g', 'Inbox search'], ['o', 'Depends on the store'], ['n', 'Work it out yourself'], ['o', 'Depends on the store']],
      ['Receipt app (e.g. ReFound)', ['g', 'Yes'], ['g', 'Store, date, amount'], ['o', 'Real name, when available'], ['o', 'Estimated: general policy'], ['o', 'When info is available']]],
    legend: ['Yes', 'With conditions', 'Do it yourself, or no'],
    src: 'ReFound, Dec. 18, 2026 · Apple and Google (official scanning help) · Quebec OPC: scan thermal-paper receipts · ReFound test receipts: no warranty printed'
  }
};

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(cover()); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(out, 'cover.png') }); await p.close();
  for (const l of ['fr', 'en']) {
    p = await b.newPage({ viewport: { width: 1200, height: 675 } });
    await p.setContent(methods(M[l])); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `methodes-${l}.png`) }); await p.close();
  }
  await b.close();
})();
