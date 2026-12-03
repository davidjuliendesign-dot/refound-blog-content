// Usage: node render-remboursement.js ../posts/remboursement-retour-carte/images [prefix]
// Gabarits : compare4() (compare5() de render-article-ouvert.js réduit à 4 magasins × 3 critères, une couleur par cellule),
// refund() (délais de remboursement à l'échelle sur un axe de vraies dates, à partir d'un jour de retour, avec jour férié
// hachuré et date de fin à droite de chaque barre ; utile pour tout « quand l'argent arrive ») et une couverture sans texte
// dépendant de la langue (reçu dessiné avec la zone du paiement surlignée, carte + téléphone, flèche de retour).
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
const FOOT = `.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
  .foot p{color:var(--muted);font-size:12.5px;max-width:960px}.foot img{height:20px}`;

function compare4(t) {
  const head = `<div></div>` + t.cols.map(c => `<div class="ch">${c}</div>`).join('');
  const body = t.rows.map(([k, sub, v]) => `<div class="k"><b class="h">${k}</b><span>${sub}</span></div>` +
    v.map(([tone, x]) => `<div class="c" style="border-left-color:${COL[tone]}"><span>${x}</span></div>`).join('')).join('');
  const leg = t.legend.map(([tone, l]) => `<span><i style="background:${COL[tone]}"></i>${l}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:36px 48px 26px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:34px;line-height:1.1;margin-top:8px;font-weight:800}
  .g{display:grid;grid-template-columns:170px 1fr 1fr 1fr;gap:8px 10px;margin-top:20px}
  .ch{color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:0 4px}
  .k{display:flex;flex-direction:column;justify-content:center}.k b{font-size:21px;font-weight:800}.k span{color:var(--muted);font-size:12.5px}
  .c{background:var(--card);border:1px solid var(--line);border-left:5px solid;border-radius:10px;padding:8px 13px;font-size:15.5px;line-height:1.28;font-weight:500;display:flex;align-items:center;min-height:82px}
  .leg{display:flex;gap:22px;margin-top:14px;color:var(--muted);font-size:13px}.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  ${FOOT}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="g">${head}${body}</div><div class="leg">${leg}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

// t: {eyebrow,title, start:'YYYY-MM-DD', days:axis length, ticks:[[offset,label]], holiday:[offset,label],
//     rows:[[label, sub, endOffset, endLabel, tone]], note, src}
function refund(t) {
  const W = 760, X0 = 330;
  const x = d => X0 + (d / t.days) * W;
  const ticks = t.ticks.map(([d, l]) => `<div class="tk" style="left:${x(d)}px"><i></i><span>${l}</span></div>`).join('');
  const hol = `<div class="hol" style="left:${x(t.holiday[0])}px;width:${(W / t.days)}px"></div><div class="holl" style="left:${x(t.holiday[0]) - 60}px">${t.holiday[1]}</div>`;
  const rows = t.rows.map(([l, sub, e, el, tone], i) => {
    const w = Math.max((e / t.days) * W, 6);
    return `<div class="row" style="top:${i * 74}px"><div class="lab"><b>${l}</b><span>${sub}</span></div>
      <div class="bar" style="left:${X0}px;width:${w}px;background:${COL[tone]}"></div>
      ${e / t.days > 0.75 ? `<div class="end in" style="left:${X0 + w - 14}px">${el}</div>` : `<div class="end" style="left:${X0 + w + 12}px">${el}</div>`}</div>`;
  }).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:36px 48px 26px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:34px;line-height:1.1;margin-top:8px;font-weight:800}
  .plot{position:relative;height:370px;margin-top:34px}
  .rows{position:absolute;left:0;top:10px;right:0;height:300px}
  .row{position:absolute;left:0;right:0;height:60px}
  .lab{position:absolute;left:0;width:300px;top:6px;display:flex;flex-direction:column}
  .lab b{font-size:19px;font-weight:700}.lab span{color:var(--muted);font-size:13.5px}
  .bar{position:absolute;top:14px;height:30px;border-radius:6px}
  .end{position:absolute;top:17px;font-size:16px;font-weight:700;white-space:nowrap}.end.in{transform:translateX(-100%);color:#0E1217}
  .axis{position:absolute;left:${X0}px;width:${W}px;top:312px;height:2px;background:var(--line)}
  .tk{position:absolute;top:306px}.tk i{position:absolute;left:-1px;width:2px;height:12px;background:#3a414d}
  .tk span{position:absolute;top:16px;left:-40px;width:80px;text-align:center;color:var(--muted);font-size:13px}
  .hol{position:absolute;top:0;height:312px;background:repeating-linear-gradient(45deg,rgba(132,145,164,.25) 0 4px,transparent 4px 9px)}
  .holl{position:absolute;top:-24px;width:120px;text-align:center;color:var(--muted);font-size:12px}
  .start{position:absolute;left:${X0 - 1}px;top:0;height:312px;border-left:2px dashed var(--gold)}
  .note{color:var(--muted);font-size:13.5px;margin-top:6px}
  ${FOOT}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="plot">${hol}<div class="start"></div><div class="rows">${rows}</div><div class="axis"></div>${ticks}</div>
  <p class="note">${t.note}</p>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const C = {
  fr: { eyebrow: 'Remboursement d’un retour · 4 politiques', title: 'Où va l’argent quand vous rapportez un article?',
    cols: ['Où va l’argent', 'Carte d’origine absente', 'Sans reçu'],
    rows: [
      ['Walmart', 'retour en magasin', [['g', 'Même carte de crédit ou de débit, jusqu’à 10 jours ouvrables'], ['o', 'Sans la carte de débit d’origine : carte-cadeau Walmart'], ['m', 'Non précisé sur les pages consultées']]],
      ['Canadian Tire', 'retour en magasin', [['g', 'Mode de paiement d’origine'], ['m', 'Non précisé par la politique'], ['o', 'Recherche de reçu : achat par carte, dans les 90 jours']]],
      ['IKEA', 'retour en magasin', [['g', 'Mode de paiement d’origine, ou carte de remboursement au choix'], ['o', 'Carte remplacée : même type de carte, même nom'], ['o', 'Recherche : date, magasin, montant exact, 4 derniers chiffres']]],
      ['Best Buy', 'retour en magasin', [['o', 'Apportez le reçu, une pièce d’identité et le paiement d’origine'], ['m', 'Non précisé sur la page consultée'], ['m', 'Non précisé sur la page consultée']]],
    ],
    legend: [['g', 'remboursé sur la carte'], ['o', 'sous condition ou crédit en magasin'], ['m', 'non précisé par la page']],
    src: 'Sources : walmart.ca, canadiantire.ca, ikea.com/ca, bestbuy.ca · pages officielles vérifiées le 3 décembre 2026 · résumé : la politique du magasin fait foi' },
  en: { eyebrow: 'Return refunds · 4 policies', title: 'Where does the money go when you return an item?',
    cols: ['Where the money goes', 'Original card missing', 'Without a receipt'],
    rows: [
      ['Walmart', 'in-store return', [['g', 'Same credit or debit card, up to 10 business days'], ['o', 'Without the original debit card: Walmart gift card'], ['m', 'Not stated on the pages we read']]],
      ['Canadian Tire', 'in-store return', [['g', 'Original method of payment'], ['m', 'Not stated in the policy'], ['o', 'Receipt look-up: card purchases within 90 days']]],
      ['IKEA', 'in-store return', [['g', 'Original method of payment, or a refund card if you prefer'], ['o', 'Replaced card: same card type, same name'], ['o', 'Look-up: date, store, exact amount, last 4 digits']]],
      ['Best Buy', 'in-store return', [['o', 'Bring your receipt, ID and original payment method'], ['m', 'Not stated on the page we read'], ['m', 'Not stated on the page we read']]],
    ],
    legend: [['g', 'refunded to the card'], ['o', 'with conditions or store credit'], ['m', 'not stated on the page']],
    src: 'Sources: walmart.ca, canadiantire.ca, ikea.com/ca, bestbuy.ca · official pages checked December 3, 2026 · summary: the store’s policy applies' }
};

// Axe : 28 déc. 2026 (jour 0) → 15 févr. 2027 (jour 49). 12 janv. = jour 15 ; 9 févr. = jour 43 ; 1er janv. = jour 4.
const R = {
  fr: { eyebrow: 'Délais de remboursement Walmart · exemple calculé', title: 'Retour le lundi 28 décembre : quand l’argent arrive-t-il?',
    days: 49, ticks: [[0, '28 déc.'], [7, '4 janv.'], [14, '11 janv.'], [21, '18 janv.'], [28, '25 janv.'], [35, '1er févr.'], [42, '8 févr.'], [49, '15 févr.']],
    holiday: [4, '1er janvier (exclu)'],
    rows: [
      ['Carte-cadeau Walmart', 'jusqu’à 3 heures', 0, 'le 28 décembre', 'g'],
      ['Carte de crédit ou de débit', 'jusqu’à 10 jours ouvrables', 15, 'au plus tard le 12 janvier', 'o'],
      ['Carte prépayée', 'jusqu’à 10 jours ouvrables', 15, 'au plus tard le 12 janvier', 'o'],
      ['PayPal', 'jusqu’à 30 jours ouvrables', 43, 'au plus tard le 9 février', 'm'],
    ],
    note: 'Jours ouvrables comptés du lundi au vendredi, sans le 1er janvier ; votre institution financière peut compter autrement. Retour en ligne : le délai part de la réception de l’article par Walmart.',
    src: 'Source : walmart.ca (Refund timelines), vérifié le 3 décembre 2026 · axe à l’échelle en jours de calendrier' },
  en: { eyebrow: 'Walmart refund timelines · worked example', title: 'Returned on Monday, December 28: when does the money arrive?',
    days: 49, ticks: [[0, 'Dec 28'], [7, 'Jan 4'], [14, 'Jan 11'], [21, 'Jan 18'], [28, 'Jan 25'], [35, 'Feb 1'], [42, 'Feb 8'], [49, 'Feb 15']],
    holiday: [4, 'January 1 (excluded)'],
    rows: [
      ['Walmart gift card', 'up to 3 hours', 0, 'December 28', 'g'],
      ['Credit or debit card', 'up to 10 business days', 15, 'by January 12', 'o'],
      ['Prepaid card', 'up to 10 business days', 15, 'by January 12', 'o'],
      ['PayPal', 'up to 30 business days', 43, 'by February 9', 'm'],
    ],
    note: 'Business days counted Monday to Friday, excluding January 1; your financial institution may count differently. Online returns: the timeline starts when Walmart receives the item.',
    src: 'Source: walmart.ca (Refund timelines), checked December 3, 2026 · axis to scale in calendar days' }
};

function cover() {
  const lines = [62, 40, 0, 78, 70, 84, 0, 50].map(w => `<div class="pl" style="width:${w}%"></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 50%,#1c2a28 0,#14181F 62%)}
  .paper{position:absolute;left:150px;top:80px;width:260px;height:440px;background:#EDE8DA;border-radius:6px;padding:32px 26px;transform:rotate(-5deg);box-shadow:0 30px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:16px;
     clip-path:polygon(0 0,100% 0,100% 96%,92% 100%,84% 96%,76% 100%,68% 96%,60% 100%,52% 96%,44% 100%,36% 96%,28% 100%,20% 96%,12% 100%,4% 96%,0 100%)}
  .pl{height:11px;background:#6b6f78;border-radius:3px}
  .pay{margin-top:8px;border:3px solid #F6B828;border-radius:8px;padding:10px;display:flex;gap:8px;align-items:center}
  .pay i{width:34px;height:22px;border-radius:4px;background:#8E96A3}
  .pay b{flex:1;height:14px;border-radius:3px;background:repeating-linear-gradient(90deg,#6b6f78 0 10px,transparent 10px 16px)}
  .pay u{width:40px;height:14px;border-radius:3px;background:#F6B828}
  .card{position:absolute;left:640px;top:120px;width:330px;height:205px;border-radius:18px;background:linear-gradient(135deg,#1EB885,#127a59);box-shadow:0 24px 50px rgba(0,0,0,.5);transform:rotate(6deg)}
  .card:before{content:'';position:absolute;left:30px;top:62px;width:52px;height:40px;border-radius:7px;background:linear-gradient(135deg,#F6D06A,#C99A1C)}
  .card:after{content:'';position:absolute;left:30px;bottom:34px;width:230px;height:16px;border-radius:4px;background:repeating-linear-gradient(90deg,rgba(14,18,23,.55) 0 36px,transparent 36px 50px)}
  .phone{position:absolute;left:860px;top:250px;width:160px;height:300px;border-radius:28px;background:#0E1217;border:3px solid #3a414d;box-shadow:0 24px 50px rgba(0,0,0,.5)}
  .phone .scr{position:absolute;left:12px;right:12px;top:40px;height:78px;border-radius:10px;background:linear-gradient(135deg,#1EB885,#127a59)}
  .phone .wave{position:absolute;left:44px;top:160px;width:70px;height:70px;border-radius:50%;border:4px solid #F6B828;border-left-color:transparent;border-bottom-color:transparent;transform:rotate(45deg)}
  .phone .wave2{position:absolute;left:58px;top:174px;width:42px;height:42px;border-radius:50%;border:4px solid #F6B828;border-left-color:transparent;border-bottom-color:transparent;transform:rotate(45deg)}
  .arrow{position:absolute;left:440px;top:300px;width:170px;height:6px;border-radius:3px;background:#F6B828;transform:rotate(-14deg)}
  .arrow:after{content:'';position:absolute;right:-26px;top:-14px;border:17px solid transparent;border-left:28px solid #F6B828;border-right:none}
  .logo{position:absolute;left:60px;bottom:36px;height:30px}
  </style><div class="c"><div class="paper">${lines}<div class="pay"><i></i><b></b><u></u></div></div>
  <div class="arrow"></div><div class="card"></div><div class="phone"><div class="scr"></div><div class="wave"></div><div class="wave2"></div></div>
  <img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  let jobs = [['cover.png', cover(), 1200, 630],
    ['comparatif-fr.png', compare4(C.fr), 1200, 675], ['comparatif-en.png', compare4(C.en), 1200, 675],
    ['delais-remboursement-fr.png', refund(R.fr), 1200, 675], ['delais-remboursement-en.png', refund(R.en), 1200, 675]];
  if (process.argv[3]) jobs = jobs.filter(j => j[0].startsWith(process.argv[3]));
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
