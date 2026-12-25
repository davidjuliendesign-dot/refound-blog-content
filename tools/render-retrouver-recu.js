// Visuels de l'article retrouver-recu-achat. Usage: node render-retrouver-recu.js <outDir>
// - cover() : couverture 1200×630 sans texte dépendant de la langue (vrai reçu Canadian Tire du kit, barre de recherche
//   « hockey » → 0, les 3 lignes qui sont pourtant des articles de hockey surlignées).
// - search(lang) : « un mot de tous les jours trouve-t-il l'article dans le texte imprimé? » — un point par article
//   (vert = le mot est imprimé sur la ligne, gris = absent), une colonne pour le mot en français, une pour le mot en anglais.
//   Réutilisable pour tout test de recherche sur kit/receipts.json : changer `R` (mot FR, mot EN, magasins, [trouvé FR], [trouvé EN]).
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
  // Vraies lignes du reçu Canadian Tire du kit (3 mai 2026), prix réels non affichés : seulement les lignes.
  const lines = [['BAT VIC FUS HR', 1], ['BATON HOCK.RUE', 1], ['BALLE TENNIS MT', 0], ['CASQ BASE MVP C', 0],
    ['TL PRT LRD BN 1', 0], ['PILE ALC ENR AA', 0], ['EQ.H.R RW 4P 21', 1], ["CRT LT TRP 4X6'", 0]];
  const rl = lines.map(([t, k]) => `<div class="rl ${k ? 'hl' : ''}"><span>${t}</span><span class="dots">····</span></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 75% 35%,#1c2a26 0,#14181F 58%)}
  .rc{position:absolute;left:120px;top:60px;width:420px;height:520px;background:#F4F1E8;border-radius:6px;padding:34px 30px;transform:rotate(-2.5deg);box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .rc:after{content:'';position:absolute;left:0;right:0;bottom:-14px;height:14px;background:linear-gradient(135deg,#F4F1E8 50%,transparent 50%) 0 0/20px 14px,linear-gradient(225deg,#F4F1E8 50%,transparent 50%) 10px 0/20px 14px}
  .bar{height:16px;background:#d9d5ca;border-radius:3px;margin-bottom:10px}
  .rl{display:flex;justify-content:space-between;font-family:ui-monospace,Menlo,monospace;font-weight:700;font-size:21px;color:#2A2D33;padding:7px 8px;border-radius:5px;margin-bottom:2px}
  .rl .dots{color:#b9b4a8}
  .rl.hl{background:rgba(246,184,40,.35);outline:2px dashed #C98F0A}
  .search{position:absolute;left:640px;top:150px;width:470px;height:92px;background:#1D222A;border:2px solid #272C34;border-radius:46px;display:flex;align-items:center;padding:0 34px;gap:22px}
  .mag{width:40px;height:40px;border:6px solid #8491A4;border-radius:50%;position:relative;flex:none}
  .mag:after{content:'';position:absolute;width:6px;height:20px;background:#8491A4;border-radius:3px;right:-10px;bottom:-16px;transform:rotate(-45deg)}
  .q{font-size:40px;font-weight:700;flex:1}.q:after{content:'';display:inline-block;width:3px;height:40px;background:#1EB885;margin-left:6px;vertical-align:-6px}
  .res{position:absolute;left:640px;top:280px;width:470px;display:grid;gap:16px}
  .r{height:70px;border:2px dashed #3a414c;border-radius:16px;display:flex;align-items:center;padding:0 24px;gap:18px}
  .r i{width:40px;height:40px;border-radius:10px;background:#272C34}.r b{height:14px;width:220px;background:#272C34;border-radius:7px}
  .zero{position:absolute;left:1010px;top:110px;width:110px;height:110px;border-radius:50%;background:#F6B828;color:#14181F;display:flex;align-items:center;justify-content:center;font-size:62px;font-weight:800;box-shadow:0 10px 30px rgba(0,0,0,.4)}
  .logo{position:absolute;right:46px;bottom:34px;height:26px}
  </style><div class="c"><div class="rc"><div class="bar" style="width:55%"></div><div class="bar" style="width:35%;margin-bottom:22px"></div>${rl}
  <div class="bar" style="width:100%;margin-top:20px"></div><div class="bar" style="width:65%"></div></div>
  <div class="search"><div class="mag"></div><div class="q">hockey</div></div><div class="zero h">0</div>
  <div class="res"><div class="r"><i></i><b></b></div><div class="r"><i></i><b style="width:170px"></b></div><div class="r"><i></i><b style="width:200px"></b></div></div>
  <img class="logo" src="${LOGO}"></div>`;
}

// [mot FR, mot EN, magasins FR, magasins EN, trouvés FR (par article), trouvés EN (par article)]
const R = [
  ['hockey', 'hockey', 'Canadian Tire', 'Canadian Tire', [0, 0, 0], [0, 0, 0]],
  ['rouleau', 'roller', 'Home Depot', 'Home Depot', [0, 0, 0, 0], [0, 0, 0, 0]],
  ['chaussures', 'shoes', 'Decathlon, Sports Experts', 'Decathlon, Sports Experts', [0, 0, 0], [0, 0, 0]],
  ['patins', 'skates', 'Decathlon', 'Decathlon', [0, 0], [0, 0]],
  ['bâche', 'tarp', 'Canadian Tire', 'Canadian Tire', [0, 0], [0, 0]],
  ['sandales', 'sandals', 'Decathlon', 'Decathlon', [0], [1]],
  ['serviette', 'towel', 'Decathlon, IKEA', 'Decathlon, IKEA', [0, 0], [1, 0]],
  ['piles', 'batteries', 'Canadian Tire, RONA+', 'Canadian Tire, RONA+', [1, 1, 1, 1], [0, 0, 0, 0]],
  ['short', 'shorts', 'Walmart, Costco', 'Walmart, Costco', [1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 0]],
  ['gants', 'gloves', 'RONA+, Canadian Tire', 'RONA+, Canadian Tire', [1, 1, 0], [0, 0, 0]]];

function search(lang) {
  const fr = lang === 'fr';
  const t = fr ? {
    eyebrow: 'Ce que ReFound a appris · 17 reçus réels', title: 'Le mot que vous tapez est-il imprimé sur le reçu?',
    c1: 'Mot cherché', c2: 'En français', c3: 'En anglais', tot: ['11 sur 29', '7 sur 29'],
    leg: ['le mot est imprimé sur la ligne : la recherche la trouve', 'absent : l’article reste introuvable'],
    src: 'Calcul ReFound du 25 décembre 2026 sur 29 articles de nos reçus de test (Québec et Ottawa, 2025-2026) · un point = un article · recherche du mot (ou de son début) dans le texte imprimé'
  } : {
    eyebrow: 'What ReFound learned · 17 real receipts', title: 'Is the word you type printed on the receipt?',
    c1: 'Search word', c2: 'In English', c3: 'In French', tot: ['11 of 29', '7 of 29'],
    leg: ['the word is printed on the line: search finds it', 'missing: the item can’t be found'],
    src: 'ReFound calculation, December 25, 2026, on 29 items from our test receipts (Quebec and Ottawa, 2025-2026) · one dot = one item · search for the word (or its start) in the printed text'
  };
  const dots = a => a.map(v => `<i class="${v ? 'y' : 'n'}"></i>`).join('');
  const rows = R.map(([f, e, sf, se, a, b]) => `<div class="row"><div class="w"><b>${fr ? f : e}</b><span>${fr ? `/ ${e}` : `/ ${f}`}</span><small>${fr ? sf : se}</small></div>
    <div class="d">${dots(fr ? a : b)}</div><div class="d">${dots(fr ? b : a)}</div></div>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:40px 60px 30px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:36px;line-height:1.1;margin-top:8px;font-weight:800}
  .hd,.row{display:grid;grid-template-columns:470px 1fr 1fr;align-items:center}
  .hd{margin-top:20px;color:var(--muted);font-weight:700;font-size:15px;text-transform:uppercase;letter-spacing:.08em;padding-bottom:6px;border-bottom:1px solid var(--line)}
  .row{height:38px;border-bottom:1px solid var(--line)}
  .w b{font-size:19px}.w span{color:var(--muted);font-size:15px;margin-left:8px}.w small{color:var(--muted);font-size:13px;margin-left:12px}
  .d{display:flex;gap:7px}.d i{width:19px;height:19px;border-radius:50%;display:block}
  .y{background:var(--green)}.n{border:2px solid #4a5361}
  .tot{display:grid;grid-template-columns:470px 1fr 1fr;margin-top:10px;font-weight:800;font-size:22px}.tot span:first-child{color:var(--muted);font-size:15px;font-weight:700;align-self:center}
  .leg{display:flex;gap:28px;margin-top:10px;font-size:15px;color:var(--muted)}.leg i{display:inline-block;width:15px;height:15px;border-radius:50%;vertical-align:-2px;margin-right:8px}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:10px;margin-top:auto}
  .foot p{color:var(--muted);font-size:12.5px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="hd"><span>${t.c1}</span><span>${t.c2}</span><span>${t.c3}</span></div>${rows}
  <div class="tot"><span>${fr ? 'Articles trouvés' : 'Items found'}</span><span class="h" style="color:var(--green)">${fr ? t.tot[0] : t.tot[1]}</span><span class="h" style="color:var(--green)">${fr ? t.tot[1] : t.tot[0]}</span></div>
  <div class="leg"><span><i class="y"></i>${t.leg[0]}</span><span><i class="n" style="border:2px solid #4a5361"></i>${t.leg[1]}</span></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (html, w, h, f) => { const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(out, f) }); await p.close(); };
  await shot(cover(), 1200, 630, 'cover.png');
  for (const l of ['fr', 'en']) await shot(search(l), 1200, 675, `recherche-${l}.png`);
  await b.close();
})();
