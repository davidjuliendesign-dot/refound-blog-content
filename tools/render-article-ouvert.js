// Usage: node render-article-ouvert.js ../posts/retourner-article-ouvert/images [prefix]
// Gabarits : compare5() (matrice magasins × critères, couleur par cellule : vert = accepté, doré = sous condition, gris = non précisé)
// et une couverture sans texte dépendant de la langue (boîte ouverte, reçu, deux issues : retour / garantie).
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
const COL = { g: 'var(--green)', o: 'var(--gold)', m: 'var(--muted)' };

// t: {eyebrow, title, cols:[..3], rows:[[store, sub, [[tone, text] x3]]], legend:[[tone,label]], src}
function compare5(t) {
  const head = `<div></div>` + t.cols.map(c => `<div class="ch">${c}</div>`).join('');
  const body = t.rows.map(([k, sub, v]) => `<div class="k"><b class="h">${k}</b><span>${sub}</span></div>` +
    v.map(([tone, x]) => `<div class="c" style="border-left-color:${COL[tone]}"><span>${x}</span></div>`).join('')).join('');
  const leg = t.legend.map(([tone, l]) => `<span><i style="background:${COL[tone]}"></i>${l}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:36px 48px 26px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:34px;line-height:1.1;margin-top:8px;font-weight:800}
  .g{display:grid;grid-template-columns:150px 1fr 1.25fr 1.25fr;gap:7px 9px;margin-top:18px}
  .ch{color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:0 4px}
  .k{display:flex;flex-direction:column;justify-content:center}.k b{font-size:20px;font-weight:800}.k span{color:var(--muted);font-size:12.5px}
  .c{background:var(--card);border:1px solid var(--line);border-left:5px solid;border-radius:10px;padding:7px 12px;font-size:14.5px;line-height:1.28;font-weight:500;display:flex;align-items:center;min-height:74px}
  .leg{display:flex;gap:22px;margin-top:12px;color:var(--muted);font-size:13px}.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
  .foot p{color:var(--muted);font-size:12.5px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="g">${head}${body}</div><div class="leg">${leg}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const C = {
  fr: { eyebrow: 'Article ouvert · 5 grands magasins', title: 'Boîte ouverte, article qui fonctionne : qui le reprend?',
    cols: ['Non ouvert', 'Ouvert, sans défaut', 'Frais ou limites'],
    rows: [
      ['IKEA', 'neuf ou assemblé', [['g', '365 jours, avec preuve d’achat'], ['g', '90 jours, même assemblé, s’il est inutilisé et revendable'], ['o', 'Traces d’usage : carte de remboursement IKEA']]],
      ['Best Buy', 'boîte ouverte', [['g', '30 jours'], ['o', 'Accepté pour la plupart des produits s’il est comme neuf, sans marque d’usage'], ['o', '15 % si l’emballage est ouvert : appareils photo, drones, projecteurs, vélos électriques…']]],
      ['Canadian Tire', 'emballage d’origine', [['g', '90 jours avec reçu (30 pour l’électronique)'], ['o', 'Ouvert : « peut ne pas être admissible » au remboursement ou à l’échange'], ['o', 'Encre, cartes mémoire, matelas… : seulement s’ils ne sont pas ouverts']]],
      ['Home Depot', 'état comme neuf', [['g', '90 jours (30 pour téléviseurs, ordinateurs, meubles…)'], ['o', 'Exige un article « inutilisé, dans un état comme neuf » ; l’emballage n’est pas mentionné'], ['o', '15 % sur certaines commandes spéciales']]],
      ['Walmart', 'preuve d’achat', [['g', '90 jours (30 pour l’électronique)'], ['m', 'La politique standard ne parle ni d’ouverture ni d’emballage'], ['m', 'Aucuns frais mentionnés ; liste d’articles non retournables']]],
    ],
    legend: [['g', 'accepté'], ['o', 'sous condition'], ['m', 'non précisé par la politique']],
    src: 'Sources : pages officielles d’IKEA Canada, Best Buy, Canadian Tire, Home Depot et Walmart Canada · vérifié le 1er décembre 2026 · résumé : d’autres exceptions s’appliquent' },
  en: { eyebrow: 'Opened items · 5 major stores', title: 'Box opened, item works: who takes it back?',
    cols: ['Unopened', 'Opened, not defective', 'Fees or limits'],
    rows: [
      ['IKEA', 'new or assembled', [['g', '365 days, with proof of purchase'], ['g', '90 days, even assembled, if unused and re-saleable'], ['o', 'Traces of use: IKEA refund card']]],
      ['Best Buy', 'opened box', [['g', '30 days'], ['o', 'Most products accepted if like new, with no signs of use'], ['o', '15% if packaging is opened: cameras, drones, projectors, e-bikes…']]],
      ['Canadian Tire', 'original packaging', [['g', '90 days with receipt (30 for electronics)'], ['o', 'Opened: “may not be eligible” for a refund or exchange'], ['o', 'Ink, memory cards, mattresses…: only if unopened']]],
      ['Home Depot', 'like-new condition', [['g', '90 days (30 for TVs, computers, furniture…)'], ['o', 'Requires “unused, like-new condition”; packaging not mentioned'], ['o', '15% on some special orders']]],
      ['Walmart', 'proof of purchase', [['g', '90 days (30 for electronics)'], ['m', 'The standard policy says nothing about opening or packaging'], ['m', 'No fees mentioned; list of non-returnable items']]],
    ],
    legend: [['g', 'accepted'], ['o', 'with conditions'], ['m', 'not addressed by the policy']],
    src: 'Sources: official IKEA Canada, Best Buy, Canadian Tire, Home Depot and Walmart Canada pages · checked December 1, 2026 · summary: other exceptions apply' }
};

function cover() {
  const lines = [62, 40, 0, 84, 70, 78, 0, 55, 46].map((w, i) => `<div class="pl${i === 4 ? ' hl' : ''}" style="width:${w}%"></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 40% 55%,#1c2a28 0,#14181F 60%)}
  .box{position:absolute;left:150px;top:250px;width:380px;height:270px;background:linear-gradient(180deg,#C99A5B,#B0844A);border-radius:6px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .box:after{content:'';position:absolute;left:0;right:0;top:0;height:26px;background:#8f6a39;border-radius:6px 6px 0 0}
  .tape{position:absolute;left:170px;top:0;width:40px;height:100%;background:rgba(240,235,220,.25)}
  .flap{position:absolute;top:196px;width:200px;height:80px;background:#D7AC6E;box-shadow:0 10px 20px rgba(0,0,0,.25)}
  .fl{left:118px;transform:skewY(18deg) rotate(-24deg);transform-origin:right bottom;border-radius:4px}
  .fr{left:362px;transform:skewY(-18deg) rotate(24deg);transform-origin:left bottom;border-radius:4px}
  .item{position:absolute;left:262px;top:150px;width:150px;height:140px;border-radius:18px;background:linear-gradient(160deg,#2b313b,#1b2027);border:2px solid #3a414d}
  .item:after{content:'';position:absolute;left:44px;top:38px;width:58px;height:58px;border-radius:50%;border:8px solid #1EB885;opacity:.85}
  .paper{position:absolute;left:640px;top:96px;width:240px;height:400px;background:#EDE8DA;border-radius:6px;padding:30px 24px;transform:rotate(5deg);box-shadow:0 30px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:15px;
     clip-path:polygon(0 0,100% 0,100% 96%,92% 100%,84% 96%,76% 100%,68% 96%,60% 100%,52% 96%,44% 100%,36% 96%,28% 100%,20% 96%,12% 100%,4% 96%,0 100%)}
  .pl{height:11px;background:#6b6f78;border-radius:3px}.pl.hl{background:#F6B828;height:16px}
  .pill{position:absolute;width:86px;height:86px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.4)}
  .p1{left:930px;top:150px;background:#F6B828}.p2{left:930px;top:330px;background:#1EB885}
  .p1:after{content:'';width:34px;height:34px;border:7px solid #0E1217;border-radius:50%;border-right-color:transparent;transform:rotate(45deg)}
  .p1:before{content:'';position:absolute;right:22px;top:18px;border-left:14px solid #0E1217;border-top:8px solid transparent;border-bottom:8px solid transparent;transform:rotate(-40deg)}
  .p2:after{content:'';width:12px;height:40px;background:#0E1217;border-radius:4px;transform:rotate(45deg)}
  .p2:before{content:'';position:absolute;width:30px;height:30px;border:7px solid #0E1217;border-radius:50%;left:38px;top:16px;border-bottom-color:transparent}
  .ln{position:absolute;height:4px;background:linear-gradient(90deg,rgba(30,184,133,.15),rgba(240,242,245,.5));left:875px;width:60px;border-radius:2px}
  .logo{position:absolute;left:60px;bottom:40px;height:30px}
  </style><div class="c"><div class="item"></div><div class="flap fl"></div><div class="flap fr"></div><div class="box"><div class="tape"></div></div>
  <div class="paper">${lines}</div><div class="ln" style="top:192px"></div><div class="ln" style="top:372px"></div>
  <div class="pill p1"></div><div class="pill p2"></div><img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  let jobs = [['cover.png', cover(), 1200, 630], ['comparatif-fr.png', compare5(C.fr), 1200, 675], ['comparatif-en.png', compare5(C.en), 1200, 675]];
  if (process.argv[3]) jobs = jobs.filter(j => j[0].startsWith(process.argv[3]));
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
