// Visuels de l'article « jouet brisé : retour, échange ou garantie ». Usage: node render-jouet-brise.js <outDir>
// Gabarits :
//  - dates() : délais d'un cadeau acheté en décembre sur un axe de vraies dates. Par ligne, des segments
//    {from, to, color, style:'solid'|'hatch'} ; une barre qui dépasse l'axe finit par une flèche et la vraie date de fin.
//    Repère vertical (ex. Noël). Utile pour « un cadeau brisé : jusqu'à quand quel recours ».
//  - cover() : couverture sans texte dépendant de la langue (cube-jouet fissuré, reçu dessiné avec une ligne surlignée,
//    flèches vers un retour « 90 » et un bouclier de garantie « 3 ans → ✓ »).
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

const D = s => new Date(s + 'T12:00:00Z');
const A0 = D('2026-12-01'), A1 = D('2027-03-31');
const pct = d => Math.max(0, Math.min(100, (D(d) - A0) / (A1 - A0) * 100));

function dates(lang) {
  const fr = lang === 'fr';
  const t = fr ? {
    eyebrow: 'Calcul ReFound · cadeaux achetés en décembre 2026', title: 'Un cadeau brise : jusqu’à quand, et quel recours?',
    rows: [
      { a: 'Console de jeu vidéo · Walmart', b: 'achetée le 1er déc. · 30 jours, puis Fêtes si non ouverte', seg: [['2026-12-01', '2026-12-31', 'var(--gold)'], ['2026-12-31', '2027-01-24', '#5FD3AE']], end: '24 janv.' },
      { a: 'Jouet · Canadian Tire', b: 'acheté le 10 déc. · non ouvert, avec reçu', seg: [['2026-12-10', '2027-03-10', 'var(--gold)']], end: '10 mars' },
      { a: 'Jouet · Decathlon, non-membre', b: 'acheté le 15 déc. · reçu original', seg: [['2026-12-15', '2027-01-14', 'var(--gold)']], end: '14 janv.' },
      { a: 'Jouet · Dollarama', b: 'acheté le 15 déc. · défaut seulement', seg: [['2026-12-15', '2027-01-14', 'var(--gold)', 'hatch']], end: '14 janv.' },
      { a: 'Console achetée au Québec', b: 'garantie de bon fonctionnement · 3 ans', seg: [['2026-12-01', '2027-03-31', 'var(--green)']], end: '1er déc. 2029', over: true },
    ],
    ticks: [['2026-12-01', '1er déc.'], ['2027-01-01', '1er janv.'], ['2027-02-01', '1er févr.'], ['2027-03-01', '1er mars']],
    xmas: 'Noël', lg: [['var(--gold)', 'Retour (remboursement ou échange)'], ['#5FD3AE', 'Fêtes, article non ouvert'], ['hatch', 'Signaler un défaut seulement'], ['var(--green)', 'Garantie de bon fonctionnement']],
    src: 'Sources : walmart.ca, canadiantire.ca, decathlon.ca, dollarama.com, educaloi.qc.ca, opc.gouv.qc.ca · vérifié le 6 déc. 2026 · 30 jours comptés à partir de l’achat'
  } : {
    eyebrow: 'ReFound calculation · gifts bought in December 2026', title: 'A gift breaks: until when, and which remedy?',
    rows: [
      { a: 'Video game console · Walmart', b: 'bought Dec. 1 · 30 days, then holidays if unopened', seg: [['2026-12-01', '2026-12-31', 'var(--gold)'], ['2026-12-31', '2027-01-24', '#5FD3AE']], end: 'Jan. 24' },
      { a: 'Toy · Canadian Tire', b: 'bought Dec. 10 · unopened, with receipt', seg: [['2026-12-10', '2027-03-10', 'var(--gold)']], end: 'Mar. 10' },
      { a: 'Toy · Decathlon, non-member', b: 'bought Dec. 15 · original receipt', seg: [['2026-12-15', '2027-01-14', 'var(--gold)']], end: 'Jan. 14' },
      { a: 'Toy · Dollarama', b: 'bought Dec. 15 · defects only', seg: [['2026-12-15', '2027-01-14', 'var(--gold)', 'hatch']], end: 'Jan. 14' },
      { a: 'Console bought in Quebec', b: 'warranty of good working order · 3 years', seg: [['2026-12-01', '2027-03-31', 'var(--green)']], end: 'Dec. 1, 2029', over: true },
    ],
    ticks: [['2026-12-01', 'Dec. 1'], ['2027-01-01', 'Jan. 1'], ['2027-02-01', 'Feb. 1'], ['2027-03-01', 'Mar. 1']],
    xmas: 'Christmas', lg: [['var(--gold)', 'Return (refund or exchange)'], ['#5FD3AE', 'Holiday extension, unopened item'], ['hatch', 'Report a defect only'], ['var(--green)', 'Warranty of good working order (Quebec)']],
    src: 'Sources: walmart.ca, canadiantire.ca, decathlon.ca, dollarama.com, educaloi.qc.ca, opc.gouv.qc.ca · checked Dec. 6, 2026 · 30 days counted from purchase'
  };
  const hatch = c => `repeating-linear-gradient(135deg,${c} 0 8px,transparent 8px 14px)`;
  const rows = t.rows.map(r => {
    const segs = r.seg.map(([f, to, c, st]) => `<div class="seg" style="left:${pct(f)}%;width:${pct(to) - pct(f)}%;background:${st === 'hatch' ? hatch(c) : c};${st === 'hatch' ? `border:2px solid ${c};` : ''}"></div>`).join('');
    const endP = pct(r.seg[r.seg.length - 1][1]);
    const lab = r.over ? `<span class="end in h">→ ${r.end}</span>` : (endP > 78 ? `<span class="end in h" style="right:calc(${100 - endP}% + 14px);">${r.end}</span>` : `<span class="end h" style="left:calc(${endP}% + 10px)">${r.end}</span>`);
    return `<div class="row"><div class="lab"><div class="a">${r.a}</div><div class="b">${r.b}</div></div><div class="track">${segs}${lab}</div></div>`;
  }).join('');
  const ticks = t.ticks.map(([d, l]) => `<span style="left:${pct(d)}%">${l}</span>`).join('');
  const lg = t.lg.map(([c, l]) => `<span><i style="background:${c === 'hatch' ? hatch('var(--gold)') : c};${c === 'hatch' ? 'border:2px solid var(--gold);' : ''}"></i>${l}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:40px 60px 30px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
  h1{font-size:38px;line-height:1.1;margin-top:8px;font-weight:800}
  .lg{display:flex;gap:18px;flex-wrap:wrap;margin-top:14px;color:var(--muted);font-size:14px}.lg i{display:inline-block;width:22px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .grid{position:relative;margin-top:16px}
  .rows{display:grid;gap:16px}
  .row{display:grid;grid-template-columns:330px 1fr;gap:20px;align-items:center}
  .a{font-weight:700;font-size:18px}.b{color:var(--muted);font-size:14px;margin-top:2px;line-height:1.3}
  .track{height:60px;background:var(--card);border:1px solid var(--line);border-radius:10px;position:relative;overflow:visible}
  .seg{position:absolute;top:0;bottom:0;border-radius:9px}
  .end{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:19px;white-space:nowrap}
  .end.in{right:14px;color:#0E1217}
  .xm{position:absolute;top:-6px;bottom:-26px;border-left:2px dashed #C9CED6;opacity:.7}
  .xm span{position:absolute;bottom:-2px;right:8px;font-size:13px;color:var(--fg);font-weight:700;white-space:nowrap}
  .axis{display:grid;grid-template-columns:330px 1fr;gap:20px;color:var(--muted);font-size:14px;margin-top:8px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;white-space:nowrap}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
  .foot p{color:var(--muted);font-size:13px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="lg">${lg}</div>
  <div class="grid"><div class="rows">${rows}</div>
  <div style="position:absolute;left:350px;right:0;top:0;bottom:0;pointer-events:none"><div class="xm" style="left:${pct('2026-12-25')}%"><span>${t.xmas}</span></div></div></div>
  <div class="axis"><div></div><div>${ticks}</div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  return `<style>${CSS}
  .wrap{width:1200px;height:630px;position:relative;overflow:hidden;background:
    radial-gradient(680px 420px at 20% 40%, rgba(246,184,40,.13), transparent 70%),
    radial-gradient(700px 420px at 88% 30%, rgba(30,184,133,.18), transparent 70%), var(--bg)}
  .logo{position:absolute;left:64px;top:52px;height:32px}
  .toy{position:absolute;left:110px;top:170px;width:300px;height:300px}
  .blk{position:absolute;border-radius:18px;box-shadow:0 20px 40px rgba(0,0,0,.45)}
  .stud{position:absolute;top:-22px;width:52px;height:26px;border-radius:10px 10px 4px 4px}
  .crack{position:absolute;left:0;top:0;width:300px;height:300px}
  .r{position:absolute;left:470px;top:96px;width:330px;background:#F4F1E8;color:#2A2D33;border-radius:6px;padding:28px 26px 30px;transform:rotate(-3deg);
     font-family:ui-monospace,Menlo,monospace;font-size:16px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .r .t{height:14px;width:60%;margin:0 auto 22px;background:#CFCBBF;border-radius:4px}
  .r .l{display:grid;grid-template-columns:1fr auto;gap:12px;margin:10px 0;padding:4px 6px;border-radius:4px}
  .r .hl{background:rgba(246,184,40,.55);font-weight:700}
  .r .g{height:12px;background:#D9D5CA;border-radius:3px;margin:12px 0}
  .r hr{border:0;border-top:2px dashed #B9B5AA;margin:18px 0}
  .bars{height:46px;background:#D9D5CA;border-radius:4px}
  .arrow{position:absolute;color:var(--green);font-size:46px;font-weight:800}
  .pill{position:absolute;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 18px 40px rgba(0,0,0,.4)}
  .pill b{font-family:'Funnel Display';line-height:1}
  .shield{position:absolute;right:92px;top:300px;width:200px;height:230px}
  </style><div class="wrap"><img class="logo" src="${LOGO}">
  <div class="toy">
    <div class="blk" style="left:20px;top:120px;width:260px;height:150px;background:#E5484D"></div>
    <div class="stud" style="left:44px;top:98px;background:#E5484D"></div><div class="stud" style="left:124px;top:98px;background:#E5484D"></div><div class="stud" style="left:204px;top:98px;background:#E5484D"></div>
    <div class="blk" style="left:70px;top:30px;width:150px;height:92px;background:#3B82F6;transform:rotate(-14deg) translate(-10px,-8px)"></div>
    <svg class="crack" viewBox="0 0 300 300"><path d="M150 122 L138 160 L162 182 L140 214 L158 240 L148 270" fill="none" stroke="#14181F" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></svg>
  </div>
  <div class="r"><div class="t"></div>
    <div class="l"><span>JEU A PECHE</span><span>3.00</span></div>
    <div class="l hl"><span>EQ.H.R RW 4P 21</span><span>59.99</span></div>
    <div class="l"><span>BAT VIC FUS HR</span><span>14.99</span></div>
    <div class="g"></div><hr><div class="g" style="width:70%"></div><div class="g" style="width:45%"></div><hr><div class="bars"></div></div>
  <div class="arrow" style="left:828px;top:150px">→</div>
  <div class="pill" style="left:900px;top:120px;width:190px;height:120px;background:var(--gold);color:#0E1217"><b style="font-size:62px">90</b><span style="font-weight:700;font-size:20px">↩</span></div>
  <div class="arrow" style="left:828px;top:360px">→</div>
  <svg class="shield" viewBox="0 0 200 230"><path d="M100 8 L186 40 V112 C186 168 146 206 100 222 C54 206 14 168 14 112 V40 Z" fill="#1EB885"/>
    <path d="M60 116 L90 146 L144 88" fill="none" stroke="#0E1217" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const jobs = [['cover.png', cover(), 1200, 630], ['dates-cadeau-fr.png', dates('fr'), 1200, 675], ['dates-cadeau-en.png', dates('en'), 1200, 675]];
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
