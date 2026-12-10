// Visuels de l'article « retourner une commande en ligne en magasin ». Usage: node render-commande-en-ligne.js <outDir>
// Gabarits :
//  - dates() de render-electromenager.js avec un 4e style de segment 'transit' (gris hachuré : jours de livraison
//    déjà comptés quand le délai part de l'achat) et une prolongation des Fêtes en émeraude. Une commande passée
//    le 30 nov. et livrée le 8 déc. 2026, comparée chez 5 marchands.
//  - cover() : couverture sans texte dépendant de la langue (colis ouvert, bordereau, flèche vers une vitrine de
//    magasin, pastille calendrier).
// Les dossiers de polices sont trouvés quelle que soit la version de @fontsource.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = __dirname;
const b64 = p => fs.readFileSync(path.join(S, p)).toString('base64');
const fdir = pre => 'fonts/' + fs.readdirSync(path.join(S, 'fonts')).find(d => d.startsWith(pre) && !d.endsWith('.tgz')) + '/files/';
const FD = fdir('fontsource-funnel-display') + 'funnel-display-latin-';
const DM = fdir('fontsource-dm-sans') + 'dm-sans-latin-';
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format('woff2')}`;
const CSS = [font('Funnel Display', FD + '700-normal.woff2', 700), font('Funnel Display', FD + '800-normal.woff2', 800),
  font('DM Sans', DM + '400-normal.woff2', 400), font('DM Sans', DM + '500-normal.woff2', 500), font('DM Sans', DM + '700-normal.woff2', 700)].join('') + `
:root{--bg:#14181F;--fg:#F0F2F5;--card:#1D222A;--line:#272C34;--muted:#8491A4;--green:#1EB885;--gold:#F6B828;--red:#E5484D}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:'DM Sans',sans-serif}
.h{font-family:'Funnel Display',sans-serif}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

const D = s => new Date(s + 'T12:00:00Z');
const A0 = D('2026-11-24'), A1 = D('2027-03-16');
const pct = d => Math.max(0, Math.min(100, (D(d) - A0) / (A1 - A0) * 100));
const BUY = '2026-11-30', DEL = '2026-12-08';

function dates(lang) {
  const fr = lang === 'fr';
  const t = fr ? {
    eyebrow: 'Calcul ReFound · commandé le 30 nov., livré le 8 déc. 2026', title: 'La même commande en ligne : jusqu’à quand la retourner?',
    rows: [
      { a: 'Best Buy', b: '30 jours après la livraison · Fêtes : 10 janv.', seg: [[DEL, '2027-01-07', 'var(--gold)'], ['2027-01-07', '2027-01-10', 'var(--green)']], end: '10 janv.' },
      { a: 'Walmart', b: '90 jours après la réception', seg: [[DEL, '2027-03-08', 'var(--gold)']], end: '8 mars' },
      { a: 'Canadian Tire', b: '90 jours après l’achat', seg: [[BUY, DEL, '#8491A4', 'transit'], [DEL, '2027-02-28', 'var(--gold)']], end: '28 févr.' },
      { a: 'Home Depot', b: '90 jours après l’achat (30 j. pour certains articles)', seg: [[BUY, DEL, '#8491A4', 'transit'], [DEL, '2027-02-28', 'var(--gold)']], end: '28 févr.' },
      { a: 'IKEA, article ouvert', b: '90 jours après l’achat (non ouvert : 365 jours)', seg: [[BUY, DEL, '#8491A4', 'transit'], [DEL, '2027-02-28', 'var(--gold)']], end: '28 févr.' },
    ],
    ticks: [['2026-12-01', '1er déc.'], ['2027-01-01', '1er janv.'], ['2027-02-01', '1er févr.'], ['2027-03-01', '1er mars']],
    marks: [[BUY, 'Commande'], [DEL, 'Livraison']],
    lg: [['var(--gold)', 'Délai de retour'], ['transit', 'Jours déjà comptés pendant la livraison'], ['var(--green)', 'Prolongation des Fêtes']],
    src: 'Sources : bestbuy.ca, walmart.ca, canadiantire.ca, homedepot.ca, ikea.com/ca · vérifié le 10 déc. 2026 · délais comptés en jours à partir de la date indiquée'
  } : {
    eyebrow: 'ReFound calculation · ordered Nov. 30, delivered Dec. 8, 2026', title: 'The same online order: until when can you return it?',
    rows: [
      { a: 'Best Buy', b: '30 days after delivery · holidays: Jan. 10', seg: [[DEL, '2027-01-07', 'var(--gold)'], ['2027-01-07', '2027-01-10', 'var(--green)']], end: 'Jan. 10' },
      { a: 'Walmart', b: '90 days after arrival', seg: [[DEL, '2027-03-08', 'var(--gold)']], end: 'Mar. 8' },
      { a: 'Canadian Tire', b: '90 days after purchase', seg: [[BUY, DEL, '#8491A4', 'transit'], [DEL, '2027-02-28', 'var(--gold)']], end: 'Feb. 28' },
      { a: 'Home Depot', b: '90 days after purchase (30 for some items)', seg: [[BUY, DEL, '#8491A4', 'transit'], [DEL, '2027-02-28', 'var(--gold)']], end: 'Feb. 28' },
      { a: 'IKEA, opened item', b: '90 days after purchase (unopened: 365 days)', seg: [[BUY, DEL, '#8491A4', 'transit'], [DEL, '2027-02-28', 'var(--gold)']], end: 'Feb. 28' },
    ],
    ticks: [['2026-12-01', 'Dec. 1'], ['2027-01-01', 'Jan. 1'], ['2027-02-01', 'Feb. 1'], ['2027-03-01', 'Mar. 1']],
    marks: [[BUY, 'Order'], [DEL, 'Delivery']],
    lg: [['var(--gold)', 'Return window'], ['transit', 'Days already used during shipping'], ['var(--green)', 'Holiday extension']],
    src: 'Sources: bestbuy.ca, walmart.ca, canadiantire.ca, homedepot.ca, ikea.com/ca · checked Dec. 10, 2026 · days counted from the date shown'
  };
  const transit = `background:repeating-linear-gradient(135deg,rgba(132,145,164,.75) 0 7px,rgba(132,145,164,.25) 7px 13px);border:2px solid #8491A4;`;
  const bg = (c, st) => st === 'transit' ? transit : `background:${c};`;
  const rows = t.rows.map(r => {
    const n = r.seg.length;
    const segs = r.seg.map(([f, to, c, st], i) => {
      const rad = n > 1 ? (i === 0 ? 'border-radius:9px 0 0 9px;' : 'border-radius:0 9px 9px 0;') : '';
      return `<div class="seg" style="left:${pct(f)}%;width:${Math.max(pct(to) - pct(f), 1.2)}%;${bg(c, st)}${rad}"></div>`;
    }).join('');
    const endP = pct(r.seg[n - 1][1]);
    const lab = endP > 78 ? `<span class="end in h" style="right:calc(${100 - endP}% + 14px)">${r.end}</span>` : `<span class="end h" style="left:calc(${endP}% + 10px)">${r.end}</span>`;
    return `<div class="row"><div class="lab"><div class="a">${r.a}</div><div class="b">${r.b}</div></div><div class="track">${segs}${lab}</div></div>`;
  }).join('');
  const ticks = t.ticks.map(([d, l]) => `<span style="left:${pct(d)}%">${l}</span>`).join('');
  const marks = t.marks.map(([d, l], i) => `<div class="xm" style="left:${pct(d)}%"><span style="${i === 0 ? 'left:auto;right:6px' : ''}">${l}</span></div>`).join('');
  const lg = t.lg.map(([c, l]) => `<span><i style="${c === 'transit' ? transit : 'background:' + c}"></i>${l}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:36px 60px 28px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:15px}
  h1{font-size:36px;line-height:1.1;margin-top:8px;font-weight:800}
  .lg{display:flex;gap:18px;flex-wrap:wrap;margin-top:12px;color:var(--muted);font-size:14px}.lg i{display:inline-block;width:22px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .grid{position:relative;margin-top:34px}
  .rows{display:grid;gap:14px}
  .row{display:grid;grid-template-columns:330px 1fr;gap:20px;align-items:center}
  .a{font-weight:700;font-size:18px}.b{color:var(--muted);font-size:14px;margin-top:2px;line-height:1.3}
  .track{height:56px;background:var(--card);border:1px solid var(--line);border-radius:10px;position:relative;overflow:visible}
  .seg{position:absolute;top:0;bottom:0;border-radius:9px}
  .end{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:18px;white-space:nowrap}
  .end.in{color:#0E1217}
  .xm{position:absolute;top:-26px;bottom:-6px;border-left:2px dashed #C9CED6;opacity:.75}
  .xm span{position:absolute;top:0;left:6px;font-size:13px;color:var(--fg);font-weight:700;white-space:nowrap}
  .axis{display:grid;grid-template-columns:330px 1fr;gap:20px;color:var(--muted);font-size:14px;margin-top:8px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;white-space:nowrap;transform:translateX(-50%)}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
  .foot p{color:var(--muted);font-size:13px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="lg">${lg}</div>
  <div class="grid"><div class="rows">${rows}</div>
  <div style="position:absolute;left:350px;right:0;top:0;bottom:0;pointer-events:none">${marks}</div></div>
  <div class="axis"><div></div><div>${ticks}</div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  return `<style>${CSS}
  .wrap{width:1200px;height:630px;position:relative;overflow:hidden;background:
    radial-gradient(620px 420px at 25% 55%, rgba(246,184,40,.13), transparent 70%),
    radial-gradient(640px 420px at 82% 45%, rgba(30,184,133,.18), transparent 70%), var(--bg)}
  .logo{position:absolute;left:64px;top:52px;height:32px}
  .box{position:absolute;left:110px;top:250px;width:340px;height:250px;background:linear-gradient(180deg,#C99A5B,#B4844A);border-radius:10px;box-shadow:0 30px 60px rgba(0,0,0,.5)}
  .box .tape{position:absolute;left:150px;top:0;width:40px;height:100%;background:rgba(240,226,196,.55)}
  .flap{position:absolute;top:-70px;width:170px;height:80px;background:#D7AB6C;border-radius:8px}
  .slip{position:absolute;left:190px;top:130px;width:230px;background:#F4F1E8;border-radius:6px;padding:20px 18px;transform:rotate(-7deg);box-shadow:0 24px 48px rgba(0,0,0,.45)}
  .slip .g{height:11px;background:#D9D5CA;border-radius:3px;margin:10px 0}
  .slip .hl{height:18px;background:rgba(246,184,40,.65);border-radius:4px;margin:10px 0}
  .slip .bc{height:26px;background:#C8C4B9;border-radius:3px;margin-top:14px}
  .cal{position:absolute;right:-22px;top:-22px;width:56px;height:56px;border-radius:12px;background:var(--green);display:flex;align-items:center;justify-content:center}
  .arrow{position:absolute;left:520px;top:300px}
  .store{position:absolute;left:720px;top:170px;width:390px;height:330px}
  </style><div class="wrap"><img class="logo" src="${LOGO}">
  <div class="box"><div class="flap" style="left:0;transform:rotate(-14deg);transform-origin:left bottom"></div><div class="flap" style="right:0;transform:rotate(14deg);transform-origin:right bottom"></div><div class="tape"></div></div>
  <div class="slip"><div class="cal"><svg width="30" height="30" viewBox="0 0 30 30"><rect x="3" y="6" width="24" height="21" rx="3" fill="none" stroke="#0E1217" stroke-width="3"/><path d="M3 12 H27 M9 3 V8 M21 3 V8" stroke="#0E1217" stroke-width="3"/></svg></div>
    <div class="g" style="width:60%"></div><div class="g"></div><div class="hl"></div><div class="g" style="width:70%"></div><div class="bc"></div></div>
  <svg class="arrow" width="170" height="80" viewBox="0 0 170 80"><path d="M6 40 H140" stroke="#1EB885" stroke-width="10" stroke-linecap="round" stroke-dasharray="4 20"/><path d="M128 14 L160 40 L128 66" fill="none" stroke="#1EB885" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <svg class="store" viewBox="0 0 390 330">
    <path d="M20 110 L50 30 H340 L370 110 Z" fill="#1EB885"/>
    <path d="M20 110 Q57 140 94 110 Q131 140 168 110 Q205 140 242 110 Q279 140 316 110 Q343 140 370 110" fill="#17996E"/>
    <rect x="40" y="125" width="310" height="190" rx="8" fill="#1D222A" stroke="#272C34" stroke-width="4"/>
    <rect x="70" y="160" width="120" height="155" rx="6" fill="#272C34"/><rect x="215" y="160" width="105" height="80" rx="6" fill="#2E3540"/>
    <circle cx="170" cy="240" r="6" fill="#F6B828"/>
    <path d="M245 290 L262 307 L295 268" fill="none" stroke="#F6B828" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const jobs = [['cover.png', cover(), 1200, 630], ['delais-commande-en-ligne-fr.png', dates('fr'), 1200, 675], ['delais-commande-en-ligne-en.png', dates('en'), 1200, 675]];
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
