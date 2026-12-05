// Visuels de posts/argent-canadian-tire-retour. Usage: node render-argent-ct.js <outDir>
// deadlines() de render-cadeaux-noel.js (une ligne par date d'achat et par type d'article, barre émeraude pour 14/30 jours, dorée pour 90 jours),
// settle() : au comptoir de retour, ce que vous aviez reçu à l'achat → ce qui se passe au retour (5 lignes, une couleur par issue),
// et une couverture sans texte dépendant de la langue (reçu à ligne surlignée, flèche de retour, pièces + et −).
// Gabarit : deadlines() — un même achat comparé entre marchands sur un axe de dates réelles : barre de la date d'achat à la date limite,
// jours sans retour hachurés PAR LIGNE, et une ligne verticale repère (ex. Noël). Réutilisable pour toute comparaison de dates limites entre magasins.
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
.wrap{width:1200px;height:675px;padding:52px 64px 40px;display:flex;flex-direction:column}
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:18px}
h1{font-size:44px;line-height:1.1;margin-top:12px;font-weight:800}
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:16px;margin-top:auto}
.foot p{color:var(--muted);font-size:15px}.foot img{height:22px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;


// deadlines(): rows = [label, sub, fromISO, toISO, endLabel, blockedRanges[[fromISO,toISO]]]; marker = [ISO, label]
const day = s => Date.parse(s + 'T12:00:00Z') / 864e5;
function deadlines(t) {
  const [a0, a1] = t.axis.map(day); const span = a1 - a0; const x = s => (day(s) - a0) / span * 100;
  const rows = t.rows.map(([lab, sub, f, to, el, bl]) => `<div class="row"><div><div class="a">${lab}</div><div class="b">${sub}</div></div>
    <div class="track"><div class="bar" style="left:${x(f)}%;width:${x(to) - x(f)}%;${/30|14/.test(sub)?'background:var(--green)':''}"></div>
    ${(bl || []).map(([bf, bt]) => `<div class="blk" style="left:${x(bf)}%;width:${x(bt) - x(bf)}%"></div>`).join('')}
    <span class="h val" style="left:calc(${x(to)}% + 10px)">${el}</span></div></div>`).join('');
  return `<style>${CSS}
  h1{font-size:40px}
  .legend{display:flex;gap:26px;margin-top:14px;font-size:15px;color:var(--muted);flex-wrap:wrap}.legend i{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:8px;vertical-align:-2px}
  .rows{margin-top:36px;display:grid;gap:9px;position:relative}
  .row{display:grid;grid-template-columns:300px 1fr;gap:20px;align-items:center;position:relative;z-index:1}
  .a{font-weight:700;font-size:19px}.b{color:var(--muted);font-size:14px;margin-top:2px}
  .track{height:42px;background:rgba(29,34,42,.75);border:1px solid var(--line);border-radius:10px;position:relative}
  .bar{position:absolute;top:6px;bottom:6px;background:var(--gold);border-radius:6px}
  .blk{position:absolute;top:2px;bottom:2px;background:repeating-linear-gradient(135deg,#F05F5F 0 3px,#14181F 3px 6px);border:1px solid #F05F5F;min-width:6px}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:16px;white-space:nowrap;background:#0E1217;padding:2px 8px;border-radius:6px;z-index:2}
  .grid{display:grid;grid-template-columns:300px 1fr;gap:20px;position:absolute;inset:-10px 0;pointer-events:none;z-index:2}
  .mk{position:absolute;top:0;bottom:0;border-left:2px dashed var(--green)}
  .mk span{position:absolute;top:-24px;left:6px;color:var(--green);font-weight:700;font-size:14px;white-space:nowrap}
  .axis{display:grid;grid-template-columns:300px 1fr;gap:20px;color:var(--muted);font-size:14px;margin-top:12px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
  .hatch{background:repeating-linear-gradient(135deg,#F05F5F 0 3px,transparent 3px 6px);border:1px solid #F05F5F}
  .dash{border-left:2px dashed var(--green);border-radius:0;width:2px!important}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="legend"><span><i style="background:var(--green)"></i>${t.ls}</span><span><i style="background:var(--gold)"></i>${t.lr}</span>${t.lb ? `<span><i class="hatch"></i>${t.lb}</span>` : ''}<span><i class="dash"></i>${t.lm}</span></div>
  <div class="rows"><div class="grid"><div></div><div style="position:relative"><div class="mk" style="left:${x(t.marker[0])}%"><span>${t.marker[1]}</span></div></div></div>${rows}</div>
  <div class="axis"><div></div><div>${t.ticks.map(([s, l]) => `<span style="left:${x(s)}%">${l}</span>`).join('')}</div></div>
  <div class="foot" style="margin-top:auto"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}


const AX = ['2026-11-30', '2027-04-12'];
const C = {
  fr: { eyebrow: 'Achat chez Canadian Tire en décembre 2026', title: 'Jusqu’à quand peut-on retourner l’article?',
    ls: 'Délai court (14 ou 30 jours)', lr: 'Délai général (90 jours)', lb: '', lm: 'Noël',
    rows: [['Achat le 5 déc.', 'Électronique · 30 jours', '2026-12-05', '2027-01-04', '4 janv.'],
      ['Achat le 5 déc.', 'La plupart des articles · 90 jours', '2026-12-05', '2027-03-05', '5 mars'],
      ['Achat le 17 déc.', 'Électronique · 30 jours', '2026-12-17', '2027-01-16', '16 janv.'],
      ['Achat le 17 déc.', 'La plupart des articles · 90 jours', '2026-12-17', '2027-03-17', '17 mars'],
      ['Achat le 24 déc.', 'Électronique pour l’auto · 14 jours', '2026-12-24', '2027-01-07', '7 janv.'],
      ['Achat le 24 déc.', 'La plupart des articles · 90 jours', '2026-12-24', '2027-03-24', '24 mars']],
    axis: AX, marker: ['2026-12-25', '25 déc.'],
    ticks: [['2026-12-01', '1er déc.'], ['2027-01-01', '1er janv.'], ['2027-02-01', '1er févr.'], ['2027-03-01', '1er mars'], ['2027-04-01', '1er avr.']],
    src: 'Calcul ReFound : date d’achat + délai de la politique de Canadian Tire · aucune prolongation des Fêtes annoncée · vérifié le 5 décembre 2026 · à l’échelle' },
  en: { eyebrow: 'Bought at Canadian Tire in December 2026', title: 'How long do you have to return it?',
    ls: 'Short window (14 or 30 days)', lr: 'General window (90 days)', lb: '', lm: 'Christmas',
    rows: [['Bought Dec 5', 'Electronics · 30 days', '2026-12-05', '2027-01-04', 'Jan 4'],
      ['Bought Dec 5', 'Most items · 90 days', '2026-12-05', '2027-03-05', 'Mar 5'],
      ['Bought Dec 17', 'Electronics · 30 days', '2026-12-17', '2027-01-16', 'Jan 16'],
      ['Bought Dec 17', 'Most items · 90 days', '2026-12-17', '2027-03-17', 'Mar 17'],
      ['Bought Dec 24', 'Automotive electronics · 14 days', '2026-12-24', '2027-01-07', 'Jan 7'],
      ['Bought Dec 24', 'Most items · 90 days', '2026-12-24', '2027-03-24', 'Mar 24']],
    axis: AX, marker: ['2026-12-25', 'Dec 25'],
    ticks: [['2026-12-01', 'Dec 1'], ['2027-01-01', 'Jan 1'], ['2027-02-01', 'Feb 1'], ['2027-03-01', 'Mar 1'], ['2027-04-01', 'Apr 1']],
    src: 'ReFound calculation: purchase date + Canadian Tire policy window · no holiday extension announced · checked December 5, 2026 · to scale' }
};

// settle(): rows = [had, outcome, detail, color]
function settle(t) {
  const rows = t.rows.map(([a, o, d, c]) => `<div class="row"><div class="a">${a}</div><div class="ar">→</div>
    <div class="o" style="border-color:${c}"><b class="h" style="color:${c}">${o}</b><span>${d}</span></div></div>`).join('');
  return `<style>${CSS}
  h1{font-size:40px}
  .cols{display:grid;grid-template-columns:400px 40px 1fr;gap:14px;margin-top:20px;color:var(--muted);font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
  .rows{margin-top:10px;display:grid;gap:10px}
  .row{display:grid;grid-template-columns:400px 40px 1fr;gap:14px;align-items:center}
  .a{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:13px 18px;font-weight:700;font-size:19px}
  .ar{color:var(--green);font-size:28px;text-align:center}
  .o{border:2px solid;border-radius:12px;padding:8px 16px;display:flex;flex-direction:column;line-height:1.25}
  .o b{font-size:20px;font-weight:800}.o span{color:var(--muted);font-size:15px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="cols"><div>${t.c1}</div><div></div><div>${t.c2}</div></div>
  <div class="rows">${rows}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}
const G = 'var(--green)', Y = 'var(--gold)', R = '#F05F5F';
const T = {
  fr: { eyebrow: 'Retour chez Canadian Tire, avec le reçu', title: 'Au comptoir : ce qui revient, ce qui repart', c1: 'Reçu à l’achat', c2: 'Au retour',
    rows: [['Partie payée par carte ou comptant', 'Remboursée au mode de paiement d’origine', 'dans les 90 jours, avec le reçu (règle générale)', G],
      ['Partie payée en Argent CT électronique', 'Recréditée en Argent CT, pas en argent', 'le même montant revient dans le compte Triangle', G],
      ['Argent CT électronique gagné', 'Retiré du compte Récompenses Triangle', 'calculé sur le prix avant taxes', Y],
      ['« Argent » Canadian Tire en billets', 'À rapporter avec le reçu original', 'la politique demande les deux', Y],
      ['Carte promo d’une offre', 'À remettre, sinon déduite', 'sa valeur est retenue sur le remboursement', R]],
    src: 'Sources : politique de retour Canadian Tire et règles du programme Récompenses Triangle, consultées le 5 décembre 2026' },
  en: { eyebrow: 'Returning to Canadian Tire with your receipt', title: 'At the counter: what comes back, what goes back', c1: 'Received at purchase', c2: 'On return',
    rows: [['Part paid by card or cash', 'Refunded to the original payment method', 'within 90 days, unopened (general rule)', G],
      ['Part paid with electronic CT Money', 'Credited back as CT Money, not cash', 'the same amount returns to your Triangle account', G],
      ['Electronic CT Money earned', 'Deducted from your Triangle Rewards account', 'calculated on the pre-tax price', Y],
      ['Paper Canadian Tire “Money”', 'Bring it back with the original receipt', 'the policy asks for both', Y],
      ['Promo Card from an offer', 'Surrender it, or it is deducted', 'its value comes off the refund', R]],
    src: 'Sources: Canadian Tire return policy and Triangle Rewards program rules, checked December 5, 2026' }
};

// Couverture sans texte : reçu à ligne surlignée, flèche de retour, pièce dorée « − » et pièce émeraude « + »
function cover() {
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(700px 420px at 70% 40%, rgba(30,184,133,.16), transparent 70%), var(--bg)}
  .logo{position:absolute;left:72px;top:64px;height:34px}
  .r{position:absolute;left:150px;top:120px;width:330px;background:#F4F1E8;color:#2A2D33;border-radius:6px;padding:26px 24px 30px;transform:rotate(-5deg);font-family:ui-monospace,Menlo,monospace;font-size:18px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .r .l{display:grid;grid-template-columns:1fr auto;gap:10px;margin:9px 0}
  .r .hl{background:rgba(246,184,40,.45);margin:9px -10px;padding:4px 10px;border-radius:4px}
  .r s{display:inline-block;width:140px;height:12px;background:#CFCABE;border-radius:3px;vertical-align:middle}
  .r hr{border:0;border-top:2px dashed #B9B5AA;margin:16px 0}
  .arc{position:absolute;left:520px;top:200px;width:230px;height:160px;border:10px solid var(--green);border-bottom:0;border-left-color:transparent;border-radius:160px 160px 0 0}
  .tip{position:absolute;left:500px;top:240px;width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-top:36px solid var(--green);transform:rotate(-12deg)}
  .coin{position:absolute;width:170px;height:170px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Funnel Display';font-weight:800;font-size:110px;color:#14181F;box-shadow:inset 0 -10px 0 rgba(0,0,0,.18),0 24px 50px rgba(0,0,0,.45)}
  .c1{left:800px;top:120px;background:var(--gold)}
  .c2{left:900px;top:320px;background:var(--green)}
  .c3{left:760px;top:360px;width:110px;height:110px;font-size:70px;background:#2C323C;color:var(--muted)}
  </style><div class="c"><img class="logo" src="${LOGO}">
  <div class="r"><div class="l"><span>083-2214-2</span><span>59,99</span></div>
  <div class="l"><span><s></s></span><span>9,79</span></div>
  <div class="l hl"><span>083-5519-0</span><span>14,99</span></div>
  <div class="l"><span><s></s></span><span>11,99</span></div>
  <hr><div class="l"><span>03/05/26</span><span>★</span></div><hr>
  <div style="height:48px;background:#CFCABE;border-radius:4px"></div></div>
  <div class="arc"></div><div class="tip"></div>
  <div class="coin c1">−</div><div class="coin c2">+</div><div class="coin c3">¢</div></div>`;
}
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  let jobs = [['cover.png', cover(), 630]];
  for (const l of ['fr', 'en']) { jobs.push([`dates-decembre-${l}.png`, deadlines(C[l]), 675]); jobs.push([`au-comptoir-${l}.png`, settle(T[l]), 675]); }
  const b = await chromium.launch();
  for (const [name, html, h] of jobs) {
    const p = await b.newPage({ viewport: { width: 1200, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
