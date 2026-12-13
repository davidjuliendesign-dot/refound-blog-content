// Visuels de posts/copie-recu-perdu. Usage: node render-copie-recu.js <outDir>
// Gabarits : matrix() (une ligne par magasin : où est la copie, condition, recherche au comptoir, avec pastille de statut)
// et cover() (reçu perdu en pointillé à gauche, copies numériques à droite : courriel, téléphone, nuage ; sans texte dépendant de la langue).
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
.wrap{width:1200px;height:675px;padding:42px 60px 32px;display:flex;flex-direction:column}
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
h1{font-size:36px;line-height:1.12;margin-top:8px;font-weight:800}
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
.foot p{color:var(--muted);font-size:13px;max-width:930px}.foot img{height:20px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

// matrix(): t.cols = [store, where, condition, counter]; rows [store, where, condition, counter, color]
function matrix(t) {
  const grid = '170px 1fr 1fr 230px';
  const rows = t.rows.map(([s, w, c, k, col]) => `<div class="row" style="grid-template-columns:${grid}">
    <div class="st h"><i style="background:${col}"></i>${s}</div><div class="w">${w}</div><div class="c">${c}</div><div class="k">${k}</div></div>`).join('');
  return `<style>${CSS}
  .th{display:grid;grid-template-columns:${grid};gap:18px;margin-top:18px;padding:0 18px;color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
  .rows{margin-top:8px;display:grid;gap:7px}
  .row{display:grid;gap:18px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 18px;min-height:62px}
  .st{font-weight:800;font-size:20px;display:flex;align-items:center;gap:10px}.st i{width:12px;height:12px;border-radius:50%;flex:none}
  .w{font-size:16px;font-weight:700;line-height:1.28}.c{font-size:15px;color:#C9D0DA;line-height:1.28}.k{font-size:14px;color:var(--muted);line-height:1.28}
  .legend{display:flex;gap:22px;margin-top:10px;color:var(--muted);font-size:13px}.legend span{display:flex;align-items:center;gap:7px}.legend i{width:10px;height:10px;border-radius:50%}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="th">${t.cols.map(c => `<div>${c}</div>`).join('')}</div>
  <div class="rows">${rows}</div>
  <div class="legend">${t.legend.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const G = 'var(--green)', GOLD = 'var(--gold)', RED = '#E5735C';
const L = {
  fr: { eyebrow: 'Reçu perdu · où chercher une copie', title: 'La copie existe seulement si l’achat a été relié à vous',
    cols: ['Magasin', 'Où est la copie', 'À une condition', 'Au comptoir'],
    rows: [['Costco', 'Appli Costco : reçus des achats en entrepôt et en ligne', 'Être connecté à son compte dans l’appli', 'Non précisé', G],
      ['IKEA', 'IKEA.ca › Achats › télécharger le reçu', 'Connecté à IKEA Family au moment de l’achat ; sinon, impossible', 'Service à la clientèle', GOLD],
      ['Walmart', 'Historique d’achats de l’appli, ou reçu par courriel / texto', 'Caisse libre-service seulement (identifiant de compte scanné)', 'Non précisé', GOLD],
      ['Home Depot', 'Reçu électronique par courriel (copie du reçu papier)', 'Inscrit avant l’achat ; aucun duplicata envoyé', 'Crédit, débit, chèque : 90 jours', GOLD],
      ['Metro', 'Reçu électronique par courriel', 'Carte de fidélité liée à un compte metro.ca, présentée à la caisse', 'Non précisé', GOLD],
      ['Canadian Tire', 'Aucune copie en libre-service décrite', 'Recherche de reçu au magasin', 'Crédit ou débit : 90 jours', RED]],
    legend: [[G, 'copie accessible après coup'], [GOLD, 'seulement si fait à la caisse'], [RED, 'recherche au magasin seulement']],
    src: 'Sources : costco.ca, ikea.com/ca, walmart.ca, homedepot.ca, metro.ca, canadiantire.ca · pages consultées le 13 décembre 2026 · les politiques peuvent changer' },
  en: { eyebrow: 'Lost receipt · where to look for a copy', title: 'A copy exists only if the purchase was linked to you',
    cols: ['Store', 'Where the copy is', 'On one condition', 'At the counter'],
    rows: [['Costco', 'Costco app: receipts for warehouse and online purchases', 'Signed in to your account in the app', 'Not specified', G],
      ['IKEA', 'IKEA.ca › Purchases › download the receipt', 'Logged in to IKEA Family at the time of purchase; otherwise not possible', 'Customer service', GOLD],
      ['Walmart', 'Purchase history in the app, or receipt by email / text', 'Self-checkout only (Account ID scanned)', 'Not specified', GOLD],
      ['Home Depot', 'eReceipt by email (copy of the paper receipt)', 'Registered before the purchase; no duplicates sent', 'Credit, debit, cheque: 90 days', GOLD],
      ['Metro', 'E-receipt by email', 'Loyalty Card linked to a metro.ca account, shown at the till', 'Not specified', GOLD],
      ['Canadian Tire', 'No self-serve copy described', 'Receipt look-up in store', 'Credit or debit: 90 days', RED]],
    legend: [[G, 'copy available afterwards'], [GOLD, 'only if done at the till'], [RED, 'in-store look-up only']],
    src: 'Sources: costco.ca, ikea.com/ca, walmart.ca, homedepot.ca, metro.ca, canadiantire.ca · pages checked December 13, 2026 · policies can change' }
};

function cover() {
  const lines = w => Array.from({ length: 9 }, (_, i) => `<div class="ln" style="width:${[78, 62, 84, 55, 70, 88, 48, 66, 74][i] * w}%"></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(640px 420px at 78% 40%, rgba(30,184,133,.20), transparent 70%), var(--bg)}
  .logo{position:absolute;left:72px;top:64px;height:34px}
  .ghost{position:absolute;left:110px;top:150px;width:300px;height:420px;border:4px dashed #4A5260;border-radius:8px;transform:rotate(-7deg);padding:46px 34px;display:flex;flex-direction:column;gap:18px;opacity:.85}
  .ghost .ln{height:12px;border-radius:6px;background:#2C323C}
  .arrow{position:absolute;left:440px;top:300px;font-family:'Funnel Display';font-weight:800;font-size:110px;color:var(--green);line-height:1}
  .copy{position:absolute;left:600px;top:90px;width:300px;height:450px;background:#F4F1E8;border-radius:10px;transform:rotate(3deg);box-shadow:0 30px 60px rgba(0,0,0,.5);padding:46px 34px;display:flex;flex-direction:column;gap:18px}
  .copy .ln{height:12px;border-radius:6px;background:#C9C3B4}.copy .ln.hl{background:var(--green)}
  .check{position:absolute;left:840px;top:410px;width:150px;height:150px;border-radius:50%;background:var(--green);display:flex;align-items:center;justify-content:center;box-shadow:0 20px 40px rgba(0,0,0,.45)}
  .check svg{width:84px;height:84px}
  .env{position:absolute;right:70px;top:110px;width:170px;height:118px;border-radius:12px;background:var(--card);border:3px solid var(--line)}
  .env svg{position:absolute;inset:0}
  .phone{position:absolute;right:120px;top:270px;width:96px;height:170px;border-radius:18px;border:4px solid var(--muted);background:var(--card)}
  .phone:before{content:'';position:absolute;left:16px;right:16px;top:20px;bottom:30px;border-radius:6px;background:linear-gradient(#F4F1E8,#E5E0D2)}
  </style><div class="c"><img class="logo" src="${LOGO}">
  <div class="ghost">${lines(1)}</div>
  <div class="arrow">→</div>
  <div class="copy">${lines(1).replace('<div class="ln" style="width:84%">', '<div class="ln hl" style="width:84%">')}</div>
  <div class="check"><svg viewBox="0 0 24 24" fill="none" stroke="#0E1217" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
  <div class="env"><svg viewBox="0 0 170 118" fill="none" stroke="#8491A4" stroke-width="4" stroke-linejoin="round"><path d="M14 18 L85 70 L156 18"/></svg></div>
  <div class="phone"></div>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const jobs = [['cover.png', cover(), 630]];
  for (const l of ['fr', 'en']) jobs.push([`ou-trouver-copie-${l}.png`, matrix(L[l]), 675]);
  const b = await chromium.launch();
  for (const [name, html, h] of jobs) {
    const p = await b.newPage({ viewport: { width: 1200, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
