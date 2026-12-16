// Usage: node render-dates-retour.js <outDir>
// Gabarits : timeline() (achats d'un foyer sur un axe de vraies dates, barre achat → date limite,
// couleur par type de délai, repère « aujourd'hui », barre qui dépasse l'axe finie par « → date réelle »),
// spread() (délais à l'échelle en jours avec la liste des magasins par délai, ligne « aucune date limite » hachurée),
// cover() sans texte dépendant de la langue.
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
:root{--bg:#14181F;--fg:#F0F2F5;--card:#1D222A;--line:#272C34;--muted:#8491A4;--green:#1EB885;--gold:#F6B828;--red:#E5675A}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:'DM Sans',sans-serif}
.h{font-family:'Funnel Display',sans-serif}
.wrap{width:1200px;height:675px;padding:40px 56px 30px;display:flex;flex-direction:column}
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
h1{font-size:38px;line-height:1.1;margin-top:8px;font-weight:800}
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
.foot p{color:var(--muted);font-size:14px}.foot img{height:20px}
.legend{display:flex;gap:22px;color:var(--muted);font-size:14px;margin-top:10px}.legend i{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:6px;vertical-align:-2px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;
const day = s => Date.UTC(...s.split('-').map((n, i) => i === 1 ? n - 1 : +n)) / 864e5;

function timeline(lang) {
  const fr = lang === 'fr';
  const A0 = day('2026-11-25'), A1 = day('2027-03-22'), W = A1 - A0;
  const x = d => (day(d) - A0) / W * 100;
  // [libellé, magasin, achat, limite, type, étiquette, au-delà]
  const R = fr ? [
    ['Cellulaire', 'Best Buy', '2026-11-27', '2026-12-12', 'past', '12 déc. · passée'],
    ['Ordinateur portable', 'Best Buy', '2026-11-27', '2027-01-10', 'short', '10 janv.'],
    ['Haut-parleur', 'Canadian Tire', '2026-12-05', '2027-01-04', 'short', '4 janv.'],
    ['Téléviseur', 'Home Depot', '2026-12-12', '2027-01-11', 'short', '11 janv.'],
    ['Coffret d’outils', 'Canadian Tire', '2026-12-05', '2027-03-05', 'long', '5 mars'],
    ['Lampe (ouverte)', 'IKEA · non ouverte : 6 déc. 2027', '2026-12-06', '2027-03-06', 'long', '6 mars'],
    ['Perceuse', 'Home Depot', '2026-12-12', '2027-03-12', 'long', '12 mars'],
    ['Téléviseur', 'Costco', '2026-12-13', '2027-03-13', 'long', '13 mars'],
    ['Poêle (en ligne)', 'Walmart.ca · reçue', '2026-12-17', '2027-03-17', 'long', '17 mars'],
  ] : [
    ['Cell phone', 'Best Buy', '2026-11-27', '2026-12-12', 'past', 'Dec 12 · passed'],
    ['Laptop', 'Best Buy', '2026-11-27', '2027-01-10', 'short', 'Jan 10'],
    ['Speaker', 'Canadian Tire', '2026-12-05', '2027-01-04', 'short', 'Jan 4'],
    ['TV', 'Home Depot', '2026-12-12', '2027-01-11', 'short', 'Jan 11'],
    ['Tool set', 'Canadian Tire', '2026-12-05', '2027-03-05', 'long', 'Mar 5'],
    ['Lamp (opened)', 'IKEA · unopened: Dec 6, 2027', '2026-12-06', '2027-03-06', 'long', 'Mar 6'],
    ['Drill', 'Home Depot', '2026-12-12', '2027-03-12', 'long', 'Mar 12'],
    ['TV', 'Costco', '2026-12-13', '2027-03-13', 'long', 'Mar 13'],
    ['Frying pan (online)', 'Walmart.ca · received', '2026-12-17', '2027-03-17', 'long', 'Mar 17'],
  ];
  const col = { past: 'var(--red)', short: 'var(--gold)', long: 'var(--green)' };
  const t = fr ? { eb: 'Fêtes 2026 · exemple calculé', ti: 'Neuf achats, neuf dates limites de retour', today: 'aujourd’hui · 16 déc.',
    lg: ['Délai court (15 ou 30 jours, ou prolongation des Fêtes)', '90 jours', 'Date déjà passée'],
    months: [['2026-12-01', 'déc.'], ['2027-01-01', 'janv.'], ['2027-02-01', 'févr.'], ['2027-03-01', 'mars']],
    src: 'Calcul ReFound à partir des politiques de Best Buy, Canadian Tire, Home Depot, IKEA, Costco et Walmart · vérifiées le 16 décembre 2026' }
    : { eb: 'Holidays 2026 · worked example', ti: 'Nine purchases, nine return deadlines', today: 'today · Dec 16',
    lg: ['Short window (15 or 30 days, or holiday extension)', '90 days', 'Already passed'],
    months: [['2026-12-01', 'Dec'], ['2027-01-01', 'Jan'], ['2027-02-01', 'Feb'], ['2027-03-01', 'Mar']],
    src: 'ReFound calculation from Best Buy, Canadian Tire, Home Depot, IKEA, Costco and Walmart policies · checked December 16, 2026' };
  const rows = R.map(([a, s, d0, d1, k, lab, beyond]) => {
    const l = x(d0), w = x(d1) - l, end = l + w;
    const inside = end > 70;
    return `<div class="row"><div class="lab"><b>${a}</b><span>${s}</span></div><div class="trk">
      <div class="bar" style="left:${l}%;width:${w}%;background:${col[k]}"></div>
      <span class="val" style="${inside ? `right:${100 - end}%;margin-right:10px;color:#0E1217` : `left:${end}%;margin-left:10px;color:${col[k]}`}">${lab}</span>
      ${beyond ? `<span class="bey">${beyond}</span>` : ''}</div></div>`;
  }).join('');
  const ticks = t.months.map(([d, m]) => `<span style="left:${x(d)}%">${m}</span><i style="left:${x(d)}%"></i>`).join('');
  return `<style>${CSS}
  .grid{position:relative;margin-top:18px}
  .row{display:grid;grid-template-columns:230px 1fr;gap:18px;align-items:center;height:42px}
  .lab b{display:block;font-size:17px}.lab span{color:var(--muted);font-size:13px}
  .trk{position:relative;height:24px;background:var(--card);border-radius:6px}
  .bar{position:absolute;top:0;height:100%;border-radius:6px}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:700;font-size:14px;white-space:nowrap}
  .bey{position:absolute;right:-4px;top:-17px;font-size:12px;color:var(--muted);white-space:nowrap}
  .ax{display:grid;grid-template-columns:230px 1fr;gap:18px;margin-top:6px}
  .ax div{position:relative;height:18px;color:var(--muted);font-size:13px}.ax span{position:absolute;transform:translateX(-50%)}
  .lines{position:absolute;left:248px;right:0;top:0;bottom:0;pointer-events:none}
  .lines i{position:absolute;top:0;bottom:0;border-left:1px solid #2A303A}
  .today{position:absolute;top:-14px;bottom:0;border-left:2px dashed var(--fg)}
  .today span{position:absolute;top:-6px;left:6px;font-size:12px;font-weight:700;white-space:nowrap}
  </style><div class="wrap"><div class="eyebrow">${t.eb}</div><h1 class="h">${t.ti}</h1>
  <div class="grid"><div class="lines">${t.months.map(([d]) => `<i style="left:${x(d)}%"></i>`).join('')}<div class="today" style="left:${x('2026-12-16')}%"><span>${t.today}</span></div></div>${rows}</div>
  <div class="ax"><div></div><div>${t.months.map(([d, m]) => `<span style="left:${x(d)}%">${m}</span>`).join('')}</div></div>
  <div class="legend"><span><i style="background:var(--gold)"></i>${t.lg[0]}</span><span><i style="background:var(--green)"></i>${t.lg[1]}</span><span><i style="background:var(--red)"></i>${t.lg[2]}</span></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function spread(lang) {
  const fr = lang === 'fr';
  const R = fr ? [
    [15, '15 jours', '1 magasin', 'Sports Experts (remboursement)'],
    [30, '30 jours', '6 magasins', 'BMR, Bureau en Gros, Maxi, Metro, Princess Auto, Reitmans'],
    [90, '90 jours', '5 magasins', 'Canadian Tire, Home Depot, RONA, RONA+, Walmart'],
    [365, '365 jours', '1 magasin', 'IKEA (article non ouvert)'],
    [null, 'Aucune limite', '1 magasin', 'Tigre Géant'],
  ] : [
    [15, '15 days', '1 store', 'Sports Experts (refund)'],
    [30, '30 days', '6 stores', 'BMR, Staples, Maxi, Metro, Princess Auto, Reitmans'],
    [90, '90 days', '5 stores', 'Canadian Tire, Home Depot, RONA, RONA+, Walmart'],
    [365, '365 days', '1 store', 'IKEA (unopened item)'],
    [null, 'No deadline', '1 store', 'Giant Tiger'],
  ];
  const t = fr ? { eb: '14 reçus réels · 14 magasins', ti: 'Combien de temps pour retourner l’achat?', ax: ['0', '90 j', '180 j', '270 j', '365 j'],
    src: 'Dates limites estimées par ReFound selon la politique générale de chaque magasin · reçus de test réels · les délais par catégorie ne sont pas inclus' }
    : { eb: '14 real receipts · 14 stores', ti: 'How long do you have to return the purchase?', ax: ['0', '90 d', '180 d', '270 d', '365 d'],
    src: 'Deadlines estimated by ReFound from each store’s general policy · real test receipts · category windows not included' };
  const MAX = 400;
  const rows = R.map(([d, a, n, st]) => `<div class="row"><div class="lab"><b class="h">${a}</b><span>${n}</span></div><div class="trk">
    ${d ? `<div class="bar" style="width:${d / MAX * 100}%"></div>` : `<div class="bar inf" style="width:100%"></div>`}
    <span class="st" style="${d > 200 ? `right:calc(${100 - d / MAX * 100}% + 16px);color:#0E1217;font-weight:700` : `left:${d ? `calc(${d / MAX * 100}% + 14px)` : '14px'}`}">${st}</span></div></div>`).join('');
  return `<style>${CSS}
  .rows{margin-top:26px;display:grid;gap:16px}
  .row{display:grid;grid-template-columns:200px 1fr;gap:20px;align-items:center}
  .lab b{display:block;font-size:24px;font-weight:800}.lab span{color:var(--muted);font-size:15px}
  .trk{position:relative;height:58px;background:var(--card);border:1px solid var(--line);border-radius:10px}
  .bar{position:absolute;left:0;top:0;height:100%;background:var(--green);border-radius:9px}
  .bar.inf{background:repeating-linear-gradient(135deg,rgba(246,184,40,.35) 0 10px,rgba(246,184,40,.12) 10px 20px)}
  .st{position:absolute;top:50%;transform:translateY(-50%);font-size:17px;font-weight:500;white-space:nowrap}
  .ax{display:grid;grid-template-columns:200px 1fr;gap:20px;margin-top:8px}
  .ax div{position:relative;height:18px;color:var(--muted);font-size:14px}.ax span{position:absolute;transform:translateX(-50%)}.ax span:first-child{transform:none}
  </style><div class="wrap"><div class="eyebrow">${t.eb}</div><h1 class="h">${t.ti}</h1><div class="rows">${rows}</div>
  <div class="ax"><div></div><div>${[0, 90, 180, 270, 365].map((v, i) => `<span style="left:${v / MAX * 100}%">${t.ax[i]}</span>`).join('')}</div></div>
  <div class="foot" style="margin-top:auto"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  const rc = (rot, top, left, hl) => `<div class="rc" style="top:${top}px;left:${left}px;transform:rotate(${rot}deg)">
    ${[70, 90, 55, 80, 65].map((w, i) => `<div class="ln" style="width:${w}%;${i === hl ? 'background:var(--gold)' : ''}"></div>`).join('')}<hr>
    <div class="ln" style="width:40%;margin-left:auto"></div><div class="bc"></div></div>`;
  const cells = Array.from({ length: 35 }, (_, i) => {
    const m = { 9: 'var(--red)', 17: 'var(--gold)', 30: 'var(--green)' }[i];
    return `<div class="c">${m ? `<b style="background:${m}"></b>` : ''}</div>`;
  }).join('');
  return `<style>${CSS}
  .w{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(700px 420px at 75% 45%, rgba(30,184,133,.16), transparent 70%), var(--bg)}
  .logo{position:absolute;left:64px;top:52px;height:32px}
  .rc{position:absolute;width:190px;height:300px;background:#F4F1E8;border-radius:5px;padding:26px 20px;box-shadow:0 24px 50px rgba(0,0,0,.45)}
  .ln{height:9px;background:#C9C4B8;border-radius:4px;margin:12px 0}
  .rc hr{border:0;border-top:2px dashed #B9B5AA;margin:18px 0}
  .bc{position:absolute;left:20px;right:20px;bottom:24px;height:34px;background:#C9C4B8;border-radius:3px}
  .cal{position:absolute;right:120px;top:120px;width:430px;background:var(--card);border:2px solid var(--line);border-radius:22px;padding:22px;box-shadow:0 30px 60px rgba(0,0,0,.4)}
  .cal .top{height:34px;border-radius:10px;background:#272C34;margin-bottom:16px;position:relative}
  .cal .top:before,.cal .top:after{content:'';position:absolute;top:-22px;width:12px;height:30px;border-radius:6px;background:var(--muted)}
  .cal .top:before{left:80px}.cal .top:after{right:80px}
  .g{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}
  .c{height:44px;border-radius:8px;background:#232932;display:flex;align-items:center;justify-content:center}
  .c b{width:26px;height:26px;border-radius:50%}
  .bell{position:absolute;right:76px;top:74px;width:92px;height:92px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center;box-shadow:0 16px 36px rgba(0,0,0,.4);transform:rotate(12deg)}
  .bell svg{width:50px;height:50px}
  .arc{position:absolute;left:0;top:0;z-index:2}
  </style><div class="w"><img class="logo" src="${LOGO}">
  <svg class="arc" width="1200" height="630"><g fill="none" stroke-width="3" stroke-dasharray="8 8">
   <path d="M418 222 C 560 170, 700 200, 792 262" stroke="#E5675A"/><path d="M548 378 C 680 400, 780 380, 850 330" stroke="#F6B828"/><path d="M556 536 C 660 560, 760 510, 800 440" stroke="#1EB885"/></g></svg>
  ${rc(-8, 130, 70, 1)}${rc(4, 210, 220, 3)}${rc(-2, 290, 360, 0)}
  <div class="cal"><div class="top"></div><div class="g">${cells}</div></div>
  <div class="bell"><svg viewBox="0 0 24 24" fill="#0E1217"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/></svg></div>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const jobs = [['cover.png', cover(), 1200, 630], ['recus-reels-fr.png', spread('fr'), 1200, 675], ['recus-reels-en.png', spread('en'), 1200, 675],
    ['calendrier-retours-fr.png', timeline('fr'), 1200, 675], ['calendrier-retours-en.png', timeline('en'), 1200, 675]];
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
