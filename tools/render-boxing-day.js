// Visuels de l'article « retourner un achat du Boxing Day ». Usage: node render-boxing-day.js <outDir>
// Gabarits :
//  - dates() : un même jour d'achat (26 déc. 2026) comparé entre magasins sur un axe de vraies dates.
//    Par ligne, des segments {from, to, color, style:'solid'|'hatch'} ; 'block' = jours sans retour en magasin (gris hachuré) ;
//    une barre qui dépasse l'axe finit par « → date de fin réelle ». Repère vertical (ex. fin d'une prolongation des Fêtes).
//    Hauteur de piste réduite (40 px) pour 8 lignes. Utile pour toute comparaison « acheté tel jour : jusqu'à quand ».
//  - cover() : couverture sans texte dépendant de la langue (sac d'achat avec étiquette %, pastille 26.12, reçu dessiné,
//    pastilles 30 / 90 / 365).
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

const D = s => new Date(s + 'T12:00:00Z');
const A0 = D('2026-12-26'), A1 = D('2027-04-15');
const pct = d => Math.max(0, Math.min(100, (D(d) - A0) / (A1 - A0) * 100));
const B = '2026-12-26';

function dates(lang) {
  const fr = lang === 'fr';
  const G = 'var(--gold)', X = '#5FD3AE', E = 'var(--green)';
  const t = fr ? {
    eyebrow: 'Calcul ReFound · achat en magasin le samedi 26 décembre 2026', title: 'Acheté au Boxing Day : jusqu’à quand le retourner?',
    rows: [
      { a: 'Walmart · électronique', b: '30 jours · hors période des Fêtes (1er nov.-25 déc.)', seg: [[B, '2027-01-25', G]], end: '25 janv.' },
      { a: 'Best Buy · la plupart des articles', b: '30 jours, plus tard que le 10 janv.', seg: [[B, '2027-01-25', G]], block: [[B, '2026-12-27']], end: '25 janv.' },
      { a: 'Sports Experts', b: 'remboursement 15 jours · échange 30 jours', seg: [[B, '2027-01-10', G], ['2027-01-10', '2027-01-25', X]], block: [[B, '2026-12-28']], end: '10 janv. / 25 janv.' },
      { a: 'Canadian Tire · Home Depot', b: 'électronique, téléviseurs, ordinateurs : 30 jours', seg: [[B, '2027-01-25', G]], end: '25 janv.' },
      { a: 'Decathlon · non-membre', b: '30 jours, reçu original', seg: [[B, '2027-01-25', G]], end: '25 janv.' },
      { a: 'Walmart · Canadian Tire · Home Depot', b: 'la plupart des articles : 90 jours', seg: [[B, '2027-03-26', G]], end: '26 mars' },
      { a: 'Costco · téléviseurs, électronique', b: '90 jours (autres articles : sans délai fixe)', seg: [[B, '2027-03-26', G]], end: '26 mars' },
      { a: 'IKEA non ouvert · Decathlon membre', b: '365 jours', seg: [[B, '2027-04-15', G]], end: '26 déc. 2027', over: true },
      { a: 'Téléviseur acheté au Québec', b: 'garantie de bon fonctionnement · 4 ans dès la livraison', seg: [[B, '2027-04-15', E]], end: '26 déc. 2030 (si livré le 26 déc.)', over: true },
    ],
    ticks: [['2026-12-26', '26 déc.'], ['2027-01-25', '25 janv.'], ['2027-02-25', '25 févr.'], ['2027-03-26', '26 mars']],
    mark: ['2027-01-10', '10 janv. · fin des retours prolongés des Fêtes'],
    lg: [[G, 'Retour (remboursement)'], [X, 'Échange seulement'], ['block', 'Aucun retour en magasin'], [E, 'Garantie légale (Québec)']],
    src: 'Sources : walmart.ca, bestbuy.ca, sportsexperts.zendesk.com, canadiantire.ca, homedepot.ca, decathlon.ca, costco.ca, ikea.com, opc.gouv.qc.ca · vérifié le 15 déc. 2026 · délais comptés à partir de la date d’achat'
  } : {
    eyebrow: 'ReFound calculation · in-store purchase on Saturday, December 26, 2026', title: 'Bought on Boxing Day: when is the last day to return it?',
    rows: [
      { a: 'Walmart · electronics', b: '30 days · outside the holiday window (Nov. 1-Dec. 25)', seg: [[B, '2027-01-25', G]], end: 'Jan. 25' },
      { a: 'Best Buy · most items', b: '30 days, later than Jan. 10', seg: [[B, '2027-01-25', G]], block: [[B, '2026-12-27']], end: 'Jan. 25' },
      { a: 'Sports Experts', b: 'refund 15 days · exchange 30 days', seg: [[B, '2027-01-10', G], ['2027-01-10', '2027-01-25', X]], block: [[B, '2026-12-28']], end: 'Jan. 10 / Jan. 25' },
      { a: 'Canadian Tire · Home Depot', b: 'electronics, TVs, computers: 30 days', seg: [[B, '2027-01-25', G]], end: 'Jan. 25' },
      { a: 'Decathlon · non-member', b: '30 days, original receipt', seg: [[B, '2027-01-25', G]], end: 'Jan. 25' },
      { a: 'Walmart · Canadian Tire · Home Depot', b: 'most items: 90 days', seg: [[B, '2027-03-26', G]], end: 'Mar. 26' },
      { a: 'Costco · TVs, electronics', b: '90 days (other items: no fixed limit)', seg: [[B, '2027-03-26', G]], end: 'Mar. 26' },
      { a: 'IKEA unopened · Decathlon member', b: '365 days', seg: [[B, '2027-04-15', G]], end: 'Dec. 26, 2027', over: true },
      { a: 'TV bought in Quebec', b: 'warranty of good working order · 4 years from delivery', seg: [[B, '2027-04-15', E]], end: 'Dec. 26, 2030 (if delivered Dec. 26)', over: true },
    ],
    ticks: [['2026-12-26', 'Dec. 26'], ['2027-01-25', 'Jan. 25'], ['2027-02-25', 'Feb. 25'], ['2027-03-26', 'Mar. 26']],
    mark: ['2027-01-10', 'Jan. 10 · end of extended holiday returns'],
    lg: [[G, 'Return (refund)'], [X, 'Exchange only'], ['block', 'No in-store returns'], [E, 'Legal warranty (Quebec)']],
    src: 'Sources: walmart.ca, bestbuy.ca, sportsexperts.zendesk.com, canadiantire.ca, homedepot.ca, decathlon.ca, costco.ca, ikea.com, opc.gouv.qc.ca · checked Dec. 15, 2026 · time limits counted from the purchase date'
  };
  const hatch = c => `repeating-linear-gradient(135deg,${c} 0 7px,transparent 7px 12px)`;
  const rows = t.rows.map(r => {
    const segs = r.seg.map(([f, to, c]) => `<div class="seg" style="left:${pct(f)}%;width:${pct(to) - pct(f)}%;background:${c}"></div>`).join('');
    const blocks = (r.block || []).map(([f, to]) => `<div class="blk" style="left:${pct(f)}%;width:calc(${pct(to) - pct(f)}% + 2px)"></div>`).join('');
    const endP = pct(r.seg[r.seg.length - 1][1]);
    const lab = r.over ? `<span class="end in h">→ ${r.end}</span>` : `<span class="end h" style="left:calc(${endP}% + 10px)">${r.end}</span>`;
    return `<div class="row"><div class="lab"><div class="a">${r.a}</div><div class="b">${r.b}</div></div><div class="track">${segs}${blocks}${lab}</div></div>`;
  }).join('');
  const ticks = t.ticks.map(([d, l]) => `<span style="left:${pct(d)}%;transform:translateX(${pct(d) === 0 ? 0 : -50}%)">${l}</span>`).join('');
  const lg = t.lg.map(([c, l]) => `<span><i style="${c === 'block' ? `background:${hatch('#C9CED6')};border:1px solid #C9CED6` : `background:${c}`}"></i>${l}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:30px 50px 22px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:14px}
  h1{font-size:32px;line-height:1.1;margin-top:6px;font-weight:800}
  .lg{display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;color:var(--muted);font-size:13px}.lg i{display:inline-block;width:22px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .grid{position:relative;margin-top:12px}
  .rows{display:grid;gap:8px}
  .row{display:grid;grid-template-columns:350px 1fr;gap:18px;align-items:center}
  .a{font-weight:700;font-size:16px}.b{color:var(--muted);font-size:12.5px;margin-top:1px;line-height:1.25}
  .track{height:40px;background:var(--card);border:1px solid var(--line);border-radius:8px;position:relative}
  .seg{position:absolute;top:0;bottom:0;border-radius:7px}
  .blk{position:absolute;top:-4px;bottom:-4px;background:repeating-linear-gradient(135deg,#C9CED6 0 4px,#14181F 4px 7px);border:1px solid #C9CED6;border-radius:3px}
  .end{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:16px;white-space:nowrap}
  .end.in{right:12px;color:#0E1217}
  .mk{position:absolute;top:-4px;bottom:-4px;border-left:2px dashed #C9CED6;opacity:.75}
  .axis{display:grid;grid-template-columns:350px 1fr;gap:18px;color:var(--muted);font-size:13px;margin-top:8px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;white-space:nowrap}
  .axis .m{color:var(--fg);font-weight:700}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:10px;margin-top:auto;gap:20px}
  .foot p{color:var(--muted);font-size:12px;max-width:980px;line-height:1.35}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="lg">${lg}</div>
  <div class="grid"><div class="rows">${rows}</div>
  <div style="position:absolute;left:368px;right:0;top:0;bottom:0;pointer-events:none"><div class="mk" style="left:${pct(t.mark[0])}%"></div></div></div>
  <div class="axis"><div></div><div>${ticks}<span class="m" style="left:${pct(t.mark[0])}%;transform:translateX(-14px);top:18px">${t.mark[1]}</span></div></div>
  <div style="height:14px"></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  return `<style>${CSS}
  .wrap{width:1200px;height:630px;position:relative;overflow:hidden;background:
    radial-gradient(680px 420px at 20% 45%, rgba(246,184,40,.14), transparent 70%),
    radial-gradient(700px 420px at 88% 35%, rgba(30,184,133,.18), transparent 70%), var(--bg)}
  .logo{position:absolute;left:64px;top:52px;height:32px}
  .bag{position:absolute;left:96px;top:190px;width:250px;height:290px;background:#E5484D;border-radius:10px 10px 18px 18px;box-shadow:0 24px 50px rgba(0,0,0,.45)}
  .bag:before{content:'';position:absolute;left:62px;top:-62px;width:126px;height:92px;border:14px solid #B7343A;border-bottom:0;border-radius:64px 64px 0 0}
  .tag{position:absolute;left:150px;top:120px;width:120px;height:72px;background:var(--gold);border-radius:8px 30px 30px 8px;transform:rotate(-12deg);
       display:flex;align-items:center;justify-content:center;color:#0E1217;font-family:'Funnel Display';font-weight:800;font-size:46px;box-shadow:0 12px 24px rgba(0,0,0,.35)}
  .cal{position:absolute;left:250px;top:330px;width:150px;height:150px;background:#F4F1E8;border-radius:16px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,.45);color:#14181F;text-align:center}
  .cal .top{height:40px;background:var(--green)}
  .cal b{display:block;font-family:'Funnel Display';font-size:66px;line-height:1;margin-top:10px}
  .cal span{font-weight:700;font-size:22px;color:#4A4F58}
  .r{position:absolute;left:470px;top:92px;width:310px;background:#F4F1E8;color:#2A2D33;border-radius:6px;padding:26px 24px 28px;transform:rotate(2deg);
     font-family:ui-monospace,Menlo,monospace;font-size:16px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .r .t{height:14px;width:60%;margin:0 auto 20px;background:#CFCBBF;border-radius:4px}
  .r .l{height:14px;background:#D9D5CA;border-radius:3px;margin:14px 0}
  .r .hl{background:rgba(246,184,40,.75)}
  .r hr{border:0;border-top:2px dashed #B9B5AA;margin:18px 0}
  .r .bars{height:44px;background:#D9D5CA;border-radius:4px}
  .pill{position:absolute;width:170px;height:104px;border-radius:22px;display:flex;align-items:center;justify-content:center;color:#0E1217;
        font-family:'Funnel Display';font-weight:800;font-size:58px;box-shadow:0 18px 40px rgba(0,0,0,.4)}
  .arrow{position:absolute;left:812px;color:var(--fg);opacity:.75;font-size:38px;font-weight:800}
  </style><div class="wrap"><img class="logo" src="${LOGO}">
  <div class="bag"></div><div class="tag">%</div>
  <div class="cal"><div class="top"></div><b>26</b><span>12</span></div>
  <div class="r"><div class="t"></div>
    <div class="l" style="width:82%"></div><div class="l hl"></div><div class="l" style="width:70%"></div><div class="l" style="width:88%"></div>
    <hr><div class="l" style="width:55%"></div><div class="l" style="width:40%"></div><hr><div class="bars"></div></div>
  <div class="arrow" style="top:118px">→</div><div class="pill" style="left:870px;top:96px;background:var(--gold)">30</div>
  <div class="arrow" style="top:262px">→</div><div class="pill" style="left:930px;top:240px;background:#F9CF6A">90</div>
  <div class="arrow" style="top:406px">→</div><div class="pill" style="left:870px;top:384px;background:var(--green)">365</div>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const jobs = [['cover.png', cover(), 1200, 630], ['dates-boxing-day-fr.png', dates('fr'), 1200, 675], ['dates-boxing-day-en.png', dates('en'), 1200, 675]];
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
