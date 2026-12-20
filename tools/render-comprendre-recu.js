// Visuels de l'article comprendre-recu-lignes-abregees. Usage: node render-comprendre-recu.js <outDir>
// - cover() : couverture 1200×630 sans texte dépendant de la langue (reçu aux vraies lignes abrégées du kit → loupe → cartes produit).
// - lines() : « sur 258 lignes de 17 reçus réels » — barres horizontales à l'échelle (n / 258), une par constat calculé sur kit/receipts.json.
//   Réutilisable pour tout constat chiffré du kit : changer `rows` (valeur, libellé, détail, couleur).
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

function cover() {
  // Vraies lignes imprimées du kit (Canadian Tire, IKEA, Home Depot, Reitmans, Maxi) ; prix réels de ces lignes.
  const lines = [['BAT VIC FUS HR', '14,99', 1], ['DETRT NTTY LIQ', '9,79', 0], ['KALAS bwl mixed colo', '0,99', 0],
    ['CDN 18 HD <A>', '31,54', 0], ['Jupes', '14,99', 0], ['ECOFRAIS', '0,64', 2], ['CONSIGNE 1', '1,20', 2]];
  const rl = lines.map(([t, p, k]) => `<div class="rl ${k === 1 ? 'hl' : k === 2 ? 'fee' : ''}"><span>${t.replace(/</g, '&lt;')}</span><span>${p}</span></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 78% 30%,#1c2a26 0,#14181F 55%)}
  .rc{position:absolute;left:110px;top:58px;width:400px;height:520px;background:#F4F1E8;border-radius:6px;padding:34px 30px;transform:rotate(-3deg);box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .rc:after{content:'';position:absolute;left:0;right:0;bottom:-14px;height:14px;background:linear-gradient(135deg,#F4F1E8 50%,transparent 50%) 0 0/20px 14px,linear-gradient(225deg,#F4F1E8 50%,transparent 50%) 10px 0/20px 14px}
  .bar{height:16px;background:#d9d5ca;border-radius:3px;margin-bottom:10px}
  .rl{display:flex;justify-content:space-between;font-family:ui-monospace,Menlo,monospace;font-weight:700;font-size:20px;color:#2A2D33;padding:7px 8px;border-radius:5px}
  .rl.hl{background:#F6B828;color:#14181F}.rl.fee{color:#8a8f99}
  .lens{position:absolute;left:300px;top:96px;width:190px;height:190px;border:14px solid #1EB885;border-radius:50%;background:rgba(30,184,133,.10);box-shadow:0 0 0 6px rgba(20,24,31,.6)}
  .lens:after{content:'';position:absolute;width:26px;height:110px;background:#1EB885;border-radius:13px;right:-62px;bottom:-96px;transform:rotate(-45deg)}
  .arrow{position:absolute;left:630px;top:190px;color:#1EB885;font-size:70px;font-weight:800}
  .cards{position:absolute;left:740px;top:120px;display:grid;gap:22px}
  .card{width:360px;background:#1D222A;border:1px solid #272C34;border-radius:16px;padding:18px;display:flex;gap:16px;align-items:center}
  .ph{width:70px;height:70px;border-radius:12px;background:#F0F2F5;display:flex;align-items:center;justify-content:center}
  .ph i{display:block;background:#1EB885;border-radius:4px}
  .t{flex:1}.t b{display:block;height:14px;background:#F0F2F5;border-radius:7px;margin-bottom:10px}.t s{display:block;height:10px;width:60%;background:#8491A4;border-radius:5px;text-decoration:none}
  .tag{border:2px solid #1EB885;color:#1EB885;border-radius:10px;padding:6px 10px;font-weight:800;font-size:20px}
  .logo{position:absolute;right:46px;bottom:34px;height:26px}
  </style><div class="c"><div class="rc"><div class="bar" style="width:60%"></div><div class="bar" style="width:40%;margin-bottom:22px"></div>${rl}
  <div class="bar" style="width:100%;margin-top:22px"></div><div class="bar" style="width:70%"></div></div>
  <div class="lens"></div><div class="arrow h">→</div>
  <div class="cards">
   <div class="card"><div class="ph"><i style="width:10px;height:56px;transform:rotate(30deg)"></i></div><div class="t"><b></b><s></s></div><div class="tag h">✓</div></div>
   <div class="card"><div class="ph"><i style="width:44px;height:30px;border-radius:0 0 22px 22px"></i></div><div class="t"><b style="width:80%"></b><s></s></div><div class="tag h">✓</div></div>
   <div class="card"><div class="ph"><i style="width:40px;height:40px;background:#F6B828;border-radius:50%"></i></div><div class="t"><b style="width:65%"></b><s style="width:45%"></s></div><div class="tag h" style="border-color:#8491A4;color:#8491A4">?</div></div>
  </div><img class="logo" src="${LOGO}"></div>`;
}

function lines(lang) {
  const T = 258;
  const t = lang === 'fr' ? {
    eyebrow: 'Ce que ReFound a appris · 17 reçus réels', title: 'Sur 258 lignes d’articles imprimées',
    rows: [[203, '20 caractères ou moins', 'ex. « BAT VIC FUS HR », « DETRT NTTY LIQ »', 'var(--gold)'],
      [215, 'Un nom de produit plus complet associé', 'par ReFound, à partir de la ligne imprimée', 'var(--green)'],
      [42, 'Une garantie trouvée', 'aucune n’est imprimée sur ces reçus', '#5FD3AE'],
      [25, 'Un seul mot', 'ex. « SHORTS », « Jupes », « LIVRE »', 'var(--muted)'],
      [11, 'Pas un produit', 'écofrais, consigne, bon du fabricant, adhésion…', 'var(--muted)']],
    src: 'Calcul ReFound sur 17 reçus réels de 17 magasins (Québec et Ottawa, 2025-2026), 20 décembre 2026 · barres à l’échelle sur 258 lignes'
  } : {
    eyebrow: 'What ReFound learned · 17 real receipts', title: 'Out of 258 printed item lines',
    rows: [[203, '20 characters or fewer', 'e.g. “BAT VIC FUS HR”, “DETRT NTTY LIQ”', 'var(--gold)'],
      [215, 'A fuller product name matched', 'by ReFound, from the printed line', 'var(--green)'],
      [42, 'A warranty found', 'none is printed on these receipts', '#5FD3AE'],
      [25, 'A single word', 'e.g. “SHORTS”, “Jupes” (skirts), “LIVRE” (book)', 'var(--muted)'],
      [11, 'Not a product', 'eco fee, deposit, manufacturer coupon, membership…', 'var(--muted)']],
    src: 'ReFound calculation on 17 real receipts from 17 stores (Quebec and Ottawa, 2025-2026), December 20, 2026 · bars to scale out of 258 lines'
  };
  const rows = t.rows.map(([n, a, b, c]) => `<div class="row"><div class="lab"><div class="a">${a}</div><div class="b">${b}</div></div>
    <div class="track"><div class="bar" style="width:${n / T * 100}%;background:${c}"></div>
    <span class="h val" style="${n / T > .7 ? `left:calc(${n / T * 100}% - 132px);color:#0E1217` : `left:calc(${n / T * 100}% + 14px)`}">${n} / ${T}</span></div></div>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:46px 60px 34px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
  h1{font-size:40px;line-height:1.1;margin-top:10px;font-weight:800}
  .rows{margin-top:30px;display:grid;gap:18px}
  .row{display:grid;grid-template-columns:370px 1fr;gap:26px;align-items:center}
  .a{font-weight:700;font-size:21px}.b{color:var(--muted);font-size:15px;margin-top:3px}
  .track{height:52px;background:var(--card);border:1px solid var(--line);border-radius:10px;position:relative}
  .bar{height:100%;border-radius:9px}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:22px;white-space:nowrap}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
  .foot p{color:var(--muted);font-size:13px;max-width:930px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="rows">${rows}</div><div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (html, w, h, f) => { const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(out, f) }); await p.close(); };
  await shot(cover(), 1200, 630, 'cover.png');
  for (const l of ['fr', 'en']) await shot(lines(l), 1200, 675, `lignes-${l}.png`);
  await b.close();
})();
