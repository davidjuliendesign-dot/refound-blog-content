// Visuels de l'article « retourner un électroménager ». Usage: node render-electromenager.js <outDir>
// Gabarits :
//  - dates() : un même achat (réfrigérateur acheté le 27 nov., livré le 15 déc. 2026) chez plusieurs marchands,
//    sur un axe de vraies dates. Segments {from,to,color,style:'solid'|'hatch'|'soft'} ; repères verticaux
//    (achat, livraison). Une barre qui dépasse l'axe finit par une flèche et la vraie date de fin.
//    Réutilisable pour tout achat livré (meuble, matelas) : le point de départ change selon le marchand.
//  - cover() : couverture sans texte dépendant de la langue (réfrigérateur, reçu de vente et bon de livraison
//    dessinés, bouclier « 6 »).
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
const A0 = D('2026-11-20'), A1 = D('2027-03-10');
const pct = d => Math.max(0, Math.min(100, (D(d) - A0) / (A1 - A0) * 100));

function dates(lang) {
  const fr = lang === 'fr';
  const t = fr ? {
    eyebrow: 'Calcul ReFound · réfrigérateur acheté le 27 nov., livré le 15 déc. 2026', title: 'Le même réfrigérateur, quatre magasins : jusqu’à quand?',
    rows: [
      { a: 'Home Depot', b: 'aucun retour · dommage signalé en 48 h', seg: [['2026-12-15', '2026-12-17', 'var(--red)', 'hatch']], end: '17 déc. (dommage)' },
      { a: 'RONA, livré', b: 'défaut en 48 h · retour 30 jours après la livraison', seg: [['2026-12-15', '2027-01-14', 'var(--gold)']], end: '14 janv.' },
      { a: 'Best Buy, commande en ligne', b: '30 jours après la livraison · emballage non ouvert', seg: [['2026-12-15', '2027-01-14', 'var(--gold)', 'soft']], end: '14 janv.' },
      { a: 'Costco', b: '90 jours après l’achat', seg: [['2026-11-27', '2027-02-25', 'var(--gold)']], end: '25 févr.' },
      { a: 'Garantie de bon fonctionnement', b: 'Québec · 6 ans après la livraison', seg: [['2026-12-15', '2027-03-10', 'var(--green)']], end: '15 déc. 2032', over: true },
    ],
    ticks: [['2026-12-01', '1er déc.'], ['2027-01-01', '1er janv.'], ['2027-02-01', '1er févr.'], ['2027-03-01', '1er mars']],
    marks: [['2026-11-27', 'Achat'], ['2026-12-15', 'Livraison']],
    lg: [['var(--gold)', 'Retour (remboursement ou échange)'], ['soft', 'Retour si l’emballage n’est pas ouvert'], ['hatch', 'Signaler un dommage seulement'], ['var(--green)', 'Réparation gratuite']],
    src: 'Sources : homedepot.ca, rona.ca, bestbuy.ca, costco.ca, opc.gouv.qc.ca · vérifié le 7 déc. 2026 · délais comptés en jours à partir de la date indiquée'
  } : {
    eyebrow: 'ReFound calculation · fridge bought Nov. 27, delivered Dec. 15, 2026', title: 'The same fridge, four stores: until when?',
    rows: [
      { a: 'Home Depot', b: 'no returns · report damage within 48 h', seg: [['2026-12-15', '2026-12-17', 'var(--red)', 'hatch']], end: 'Dec. 17 (damage)' },
      { a: 'RONA, delivered', b: 'defects within 48 h · return 30 days after delivery', seg: [['2026-12-15', '2027-01-14', 'var(--gold)']], end: 'Jan. 14' },
      { a: 'Best Buy, online order', b: '30 days after delivery · unopened packaging', seg: [['2026-12-15', '2027-01-14', 'var(--gold)', 'soft']], end: 'Jan. 14' },
      { a: 'Costco', b: '90 days after purchase', seg: [['2026-11-27', '2027-02-25', 'var(--gold)']], end: 'Feb. 25' },
      { a: 'Warranty of good working order', b: 'Quebec · 6 years after delivery', seg: [['2026-12-15', '2027-03-10', 'var(--green)']], end: 'Dec. 15, 2032', over: true },
    ],
    ticks: [['2026-12-01', 'Dec. 1'], ['2027-01-01', 'Jan. 1'], ['2027-02-01', 'Feb. 1'], ['2027-03-01', 'Mar. 1']],
    marks: [['2026-11-27', 'Purchase'], ['2026-12-15', 'Delivery']],
    lg: [['var(--gold)', 'Return (refund or exchange)'], ['soft', 'Return only if packaging unopened'], ['hatch', 'Report damage only'], ['var(--green)', 'Free repair']],
    src: 'Sources: homedepot.ca, rona.ca, bestbuy.ca, costco.ca, opc.gouv.qc.ca · checked Dec. 7, 2026 · days counted from the date shown'
  };
  const hatch = c => `repeating-linear-gradient(135deg,${c} 0 8px,transparent 8px 14px)`;
  const soft = `repeating-linear-gradient(90deg,rgba(246,184,40,.55) 0 14px,rgba(246,184,40,.35) 14px 20px)`;
  const bg = (c, st) => st === 'hatch' ? `background:${hatch(c)};border:2px solid ${c};` : st === 'soft' ? `background:${soft};border:2px dashed var(--gold);` : `background:${c};`;
  const rows = t.rows.map(r => {
    const segs = r.seg.map(([f, to, c, st]) => `<div class="seg" style="left:${pct(f)}%;width:${Math.max(pct(to) - pct(f), 1.2)}%;${bg(c, st)}"></div>`).join('');
    const endP = pct(r.seg[r.seg.length - 1][1]);
    const dark = r.seg[r.seg.length - 1][3] ? 'var(--fg)' : '#0E1217';
    const lab = r.over ? `<span class="end in h">→ ${r.end}</span>` : (endP > 78 ? `<span class="end in h" style="right:calc(${100 - endP}% + 14px);color:${dark}">${r.end}</span>` : `<span class="end h" style="left:calc(${endP}% + 10px)">${r.end}</span>`);
    return `<div class="row"><div class="lab"><div class="a">${r.a}</div><div class="b">${r.b}</div></div><div class="track">${segs}${lab}</div></div>`;
  }).join('');
  const ticks = t.ticks.map(([d, l]) => `<span style="left:${pct(d)}%">${l}</span>`).join('');
  const marks = t.marks.map(([d, l]) => `<div class="xm" style="left:${pct(d)}%"><span>${l}</span></div>`).join('');
  const lg = t.lg.map(([c, l]) => `<span><i style="${c === 'hatch' ? bg('var(--red)', 'hatch') : c === 'soft' ? bg('', 'soft') : 'background:' + c}"></i>${l}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:36px 60px 28px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:15px}
  h1{font-size:36px;line-height:1.1;margin-top:8px;font-weight:800}
  .lg{display:flex;gap:18px;flex-wrap:wrap;margin-top:12px;color:var(--muted);font-size:14px}.lg i{display:inline-block;width:22px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .grid{position:relative;margin-top:30px}
  .rows{display:grid;gap:14px}
  .row{display:grid;grid-template-columns:330px 1fr;gap:20px;align-items:center}
  .a{font-weight:700;font-size:18px}.b{color:var(--muted);font-size:14px;margin-top:2px;line-height:1.3}
  .track{height:56px;background:var(--card);border:1px solid var(--line);border-radius:10px;position:relative;overflow:visible}
  .seg{position:absolute;top:0;bottom:0;border-radius:9px}
  .end{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:18px;white-space:nowrap}
  .end.in{right:14px;color:#0E1217}
  .xm{position:absolute;top:-24px;bottom:-6px;border-left:2px dashed #C9CED6;opacity:.75}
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
    radial-gradient(640px 420px at 22% 45%, rgba(246,184,40,.12), transparent 70%),
    radial-gradient(700px 420px at 86% 35%, rgba(30,184,133,.18), transparent 70%), var(--bg)}
  .logo{position:absolute;left:64px;top:52px;height:32px}
  .fridge{position:absolute;left:120px;top:120px;width:250px;height:440px;border-radius:22px;background:linear-gradient(90deg,#C9CED6,#E8EBEF 45%,#B8BEC7);box-shadow:0 30px 60px rgba(0,0,0,.5)}
  .fridge .split{position:absolute;left:0;right:0;top:150px;height:6px;background:#8E96A2}
  .fridge .hd{position:absolute;right:26px;width:12px;border-radius:6px;background:#6B7480}
  .tape{position:absolute;left:96px;top:300px;width:300px;height:44px;background:rgba(246,184,40,.85);transform:rotate(-8deg);border-radius:4px}
  .r{position:absolute;width:280px;background:#F4F1E8;color:#2A2D33;border-radius:6px;padding:24px 22px 26px;font-family:ui-monospace,Menlo,monospace;font-size:15px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .r .t{height:14px;width:60%;margin:0 auto 18px;background:#CFCBBF;border-radius:4px}
  .r .g{height:12px;background:#D9D5CA;border-radius:3px;margin:12px 0}
  .r .hl{height:20px;background:rgba(246,184,40,.6);border-radius:4px;margin:12px 0}
  .r hr{border:0;border-top:2px dashed #B9B5AA;margin:16px 0}
  .sig{height:34px;border-bottom:2px solid #9A968C;position:relative}
  .sig svg{position:absolute;left:10px;bottom:4px}
  .cal{position:absolute;right:36px;top:14px;width:58px;height:58px;border-radius:10px;background:var(--green);display:flex;align-items:center;justify-content:center}
  .arrow{position:absolute;color:var(--green);font-size:46px;font-weight:800}
  .shield{position:absolute;right:96px;top:170px;width:220px;height:252px}
  </style><div class="wrap"><img class="logo" src="${LOGO}">
  <div class="fridge"><div class="split"></div><div class="hd" style="top:40px;height:80px"></div><div class="hd" style="top:190px;height:120px"></div></div>
  <div class="r" style="left:430px;top:110px;transform:rotate(-4deg)"><div class="t"></div>
    <div class="g"></div><div class="hl"></div><div class="g" style="width:75%"></div><hr><div class="g" style="width:55%"></div><div class="g" style="width:40%"></div></div>
  <div class="r" style="left:500px;top:300px;transform:rotate(3deg);width:260px">
    <div class="cal"><svg width="30" height="30" viewBox="0 0 30 30"><rect x="3" y="6" width="24" height="21" rx="3" fill="none" stroke="#0E1217" stroke-width="3"/><path d="M3 12 H27 M9 3 V8 M21 3 V8" stroke="#0E1217" stroke-width="3"/><path d="M9 19 L13 23 L21 15" fill="none" stroke="#0E1217" stroke-width="3" stroke-linecap="round"/></svg></div>
    <div class="g" style="width:50%"></div><div class="g" style="width:40%"></div><hr>
    <div class="sig"><svg width="150" height="30" viewBox="0 0 150 30"><path d="M4 22 C20 2 30 30 44 14 S70 4 80 20 S110 26 146 8" fill="none" stroke="#2A2D33" stroke-width="3" stroke-linecap="round"/></svg></div></div>
  <div class="arrow" style="left:808px;top:250px">→</div>
  <svg class="shield" viewBox="0 0 200 230"><path d="M100 8 L186 40 V112 C186 168 146 206 100 222 C54 206 14 168 14 112 V40 Z" fill="#1EB885"/>
    <text x="100" y="152" text-anchor="middle" font-family="Funnel Display" font-weight="800" font-size="110" fill="#0E1217">6</text></svg>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const jobs = [['cover.png', cover(), 1200, 630], ['delais-refrigerateur-fr.png', dates('fr'), 1200, 675], ['delais-refrigerateur-en.png', dates('en'), 1200, 675]];
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
