// Usage: node render-apple-pay-chiffres.js ../posts/apple-pay-4-derniers-chiffres-recu/images
// Gabarits : devices() (une colonne par carte, une pastille par façon de payer avec des 4 derniers chiffres masqués
// de couleurs différentes, total en bandeau ; utile pour « une carte, plusieurs numéros »), span() (fenêtres d'un même
// achat à l'échelle en jours sur un axe de vraies dates, avec repère « aujourd'hui » et date de fin à droite ou à
// l'intérieur de chaque barre ; ex. recherche de reçu de 90 jours vs garantie d'un an) et une couverture sans texte
// dépendant de la langue (carte reliée à un téléphone et à une montre, chacun avec ses 4 chiffres masqués, et un reçu
// dont la ligne de paiement est surlignée).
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
const FOOT = `.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
  .foot p{color:var(--muted);font-size:12.5px;max-width:960px}.foot img{height:20px}`;
const TONES = ['#1EB885', '#F6B828', '#5B9BF0', '#E36F8E', '#A77BE8', '#4FC7C7', '#E89A4F'];
const masked = (i, big) => `<span class="dig${big ? ' big' : ''}">•••• <i style="background:${TONES[i]}"></i></span>`;

// t: {eyebrow,title, cards:[{name, sub, ways:[label]}], total, note, src}
function devices(t) {
  let k = 0;
  const cols = t.cards.map(c => `<div class="col"><div class="ct"><b class="h">${c.name}</b><span>${c.sub}</span></div>` +
    c.ways.map(w => `<div class="way"><span class="wl">${w}</span>${masked(k++)}</div>`).join('') + `</div>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:36px 48px 26px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:34px;line-height:1.1;margin-top:8px;font-weight:800}
  .cols{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:26px}
  .col{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 18px 10px}
  .ct{display:flex;flex-direction:column;margin-bottom:12px}.ct b{font-size:22px;font-weight:800}.ct span{color:var(--muted);font-size:13.5px;margin-top:2px}
  .way{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding:12px 2px}
  .wl{font-size:17px;font-weight:500}
  .dig{font-family:'DM Sans';font-weight:700;font-size:18px;letter-spacing:.08em;color:var(--muted);display:flex;align-items:center;gap:6px}
  .dig i{display:inline-block;width:54px;height:20px;border-radius:5px}
  .tot{display:flex;align-items:center;gap:18px;margin-top:20px;background:rgba(246,184,40,.08);border:1px solid rgba(246,184,40,.35);border-radius:12px;padding:12px 18px}
  .tot b{font-size:44px;font-weight:800;color:var(--gold)}.tot span{font-size:17px;line-height:1.3}
  .note{color:var(--muted);font-size:13px;margin-top:10px}
  ${FOOT}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="cols">${cols}</div>
  <div class="tot"><b class="h">${t.total[0]}</b><span>${t.total[1]}</span></div>
  <p class="note">${t.note}</p>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

// t: {eyebrow,title, days, ticks:[[d,label]], today:[d,label], rows:[[label, sub, endDay, endLabel, color]], note, src}
function span(t) {
  const W = 700, X0 = 380;
  const x = d => X0 + (d / t.days) * W;
  const ticks = t.ticks.map(([d, l]) => `<div class="tk" style="left:${x(d)}px"><i></i><span>${l}</span></div>`).join('');
  const rows = t.rows.map(([l, sub, e, el, c], i) => {
    const w = (e / t.days) * W;
    const inside = e / t.days > 0.7;
    return `<div class="row" style="top:${i * 92}px"><div class="lab"><b>${l}</b><span>${sub}</span></div>
      <div class="bar" style="left:${X0}px;width:${w}px;background:${c}"></div>
      <div class="end${inside ? ' in' : ''}" style="left:${inside ? X0 + w - 14 : X0 + w + 12}px">${el}</div></div>`;
  }).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:36px 48px 26px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:34px;line-height:1.1;margin-top:8px;font-weight:800}
  .plot{position:relative;height:360px;margin-top:40px}
  .row{position:absolute;left:0;right:0;height:70px}
  .lab{position:absolute;left:0;width:350px;top:4px;display:flex;flex-direction:column}
  .lab b{font-size:19px;font-weight:700}.lab span{color:var(--muted);font-size:14px;margin-top:2px}
  .bar{position:absolute;top:12px;height:34px;border-radius:7px}
  .end{position:absolute;top:18px;font-size:16px;font-weight:700;white-space:nowrap}.end.in{transform:translateX(-100%);color:#0E1217}
  .axis{position:absolute;left:${X0}px;width:${W}px;top:286px;height:2px;background:var(--line)}
  .tk{position:absolute;top:280px}.tk i{position:absolute;left:-1px;width:2px;height:12px;background:#3a414d}
  .tk span{position:absolute;top:16px;left:-50px;width:100px;text-align:center;color:var(--muted);font-size:13px}
  .today{position:absolute;top:-22px;height:308px;border-left:2px dashed var(--fg);opacity:.75}
  .todayl{position:absolute;top:-30px;transform:translate(-50%,-100%);font-size:13px;font-weight:700;white-space:nowrap;background:var(--bg);padding:0 6px}
  .note{color:var(--muted);font-size:13.5px;line-height:1.4}
  ${FOOT}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="plot">${rows}<div class="axis"></div>${ticks}
    <div class="today" style="left:${x(t.today[0])}px"></div><div class="todayl" style="left:${x(t.today[0])}px;top:-6px">${t.today[1]}</div></div>
  <p class="note">${t.note}</p>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  const dev = (label, i, extra) => `<div class="dv ${extra}">${label}<div class="dd">${masked(i, true)}</div></div>`;
  return `<style>${CSS}
  .wrap{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 30% 40%,#1b2a27 0,var(--bg) 60%)}
  .card{position:absolute;left:90px;top:200px;width:330px;height:208px;border-radius:20px;background:linear-gradient(135deg,#1EB885,#127a59);box-shadow:0 20px 50px rgba(0,0,0,.45);padding:26px}
  .chip{width:52px;height:40px;border-radius:8px;background:linear-gradient(135deg,#f6d77a,#c99a2e)}
  .card .dig{position:absolute;left:26px;bottom:28px}
  .dig{font-weight:700;font-size:26px;letter-spacing:.1em;color:rgba(255,255,255,.85);display:flex;align-items:center;gap:8px}
  .dig i{display:inline-block;width:70px;height:26px;border-radius:6px}
  .dig.big i{width:74px;height:26px}
  .phone{position:absolute;left:560px;top:70px;width:170px;height:330px;border-radius:30px;background:#0E1217;border:3px solid #39404c;padding:18px 12px}
  .phone .scr{height:100%;border-radius:20px;background:var(--card);display:flex;flex-direction:column;justify-content:center;align-items:center;gap:16px}
  .mini{width:120px;height:76px;border-radius:10px;background:linear-gradient(135deg,#1EB885,#127a59)}
  .watch{position:absolute;left:600px;top:440px;width:120px;height:140px;border-radius:30px;background:#0E1217;border:3px solid #39404c;display:flex;align-items:center;justify-content:center}
  .watch .scr{width:96px;height:112px;border-radius:22px;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
  .watch .mini{width:66px;height:42px;border-radius:7px}
  .watch .dig{font-size:15px}.watch .dig i{width:34px;height:16px}
  .phone .dig{font-size:20px}.phone .dig i{width:52px;height:22px}
  .rc{position:absolute;right:80px;top:60px;width:270px;height:510px;background:#F4F1EA;border-radius:6px 6px 0 0;padding:28px 24px;clip-path:polygon(0 0,100% 0,100% 96%,92% 100%,84% 96%,76% 100%,68% 96%,60% 100%,52% 96%,44% 100%,36% 96%,28% 100%,20% 96%,12% 100%,4% 96%,0 100%)}
  .ln{height:12px;border-radius:3px;background:#cfc9bd;margin:12px 0}
  .pay{margin:22px -10px 0;padding:10px;border-radius:8px;background:rgba(246,184,40,.35);display:flex;align-items:center;gap:8px;font-weight:700;color:#3a3a3a;font-size:22px;letter-spacing:.1em}
  .pay i{display:inline-block;width:64px;height:22px;border-radius:5px;background:${TONES[1]}}
  .bar{height:46px;margin-top:26px;background:repeating-linear-gradient(90deg,#c8c2b6 0 3px,transparent 3px 7px);opacity:.8}
  svg{position:absolute;left:0;top:0}
  .logo{position:absolute;left:90px;bottom:40px;height:26px}
  </style><div class="wrap">
  <svg width="1200" height="630"><path d="M420 280 C 490 260, 500 230, 560 230" stroke="#F6B828" stroke-width="3" fill="none" stroke-dasharray="8 7"/>
  <path d="M420 340 C 500 380, 540 470, 600 505" stroke="#5B9BF0" stroke-width="3" fill="none" stroke-dasharray="8 7"/></svg>
  <div class="card"><div class="chip"></div>${masked(0, true)}</div>
  <div class="phone"><div class="scr"><div class="mini"></div>${masked(1)}</div></div>
  <div class="watch"><div class="scr"><div class="mini"></div>${masked(2)}</div></div>
  <div class="rc"><div class="ln" style="width:60%;margin:0 auto 18px;height:16px"></div>
   <div class="ln" style="width:90%"></div><div class="ln" style="width:75%"></div><div class="ln" style="width:85%"></div><div class="ln" style="width:65%"></div><div class="ln" style="width:80%"></div>
   <div class="ln" style="width:50%;margin-top:20px;height:16px;background:#b9b2a5"></div>
   <div class="pay">•••• <i></i></div>
   <div class="bar"></div></div>
  <img class="logo" src="${LOGO}">
  </div>`;
}

const SRC_DEV = {
  fr: 'Sources : support.apple.com (Apple Pay security and privacy overview ; Platform Security), support.google.com/wallet · vérifié le 22 décembre 2026 · cartes et appareils fictifs',
  en: 'Sources: support.apple.com (Apple Pay security and privacy overview; Platform Security), support.google.com/wallet · checked December 22, 2026 · cards and devices are made up' };
const DEV = {
  fr: { eyebrow: 'Apple Pay et Google Pay · exemple de foyer', title: 'Une carte, plusieurs numéros : un par façon de payer',
    cards: [
      { name: 'Carte de crédit 1', sub: 'ajoutée à l’iPhone et à l’Apple Watch', ways: ['Carte physique', 'iPhone (Apple Pay)', 'Apple Watch'] },
      { name: 'Carte de débit', sub: 'ajoutée à l’iPhone', ways: ['Carte physique', 'iPhone (Apple Pay)'] },
      { name: 'Carte de crédit 2', sub: 'conjoint, téléphone Android', ways: ['Carte physique', 'Android (Google Wallet)'] } ],
    total: ['7', 'séries de 4 derniers chiffres différentes peuvent apparaître sur les reçus de ce foyer, pour seulement 3 cartes.'],
    note: 'Apple : numéro propre à chaque appareil, l’Apple Watch a le sien. Google : un numéro généré aléatoirement remplace celui de la carte en magasin. Selon le système du magasin, un reçu peut aussi afficher les chiffres de la carte.',
    src: SRC_DEV.fr },
  en: { eyebrow: 'Apple Pay and Google Pay · household example', title: 'One card, several numbers: one per way to pay',
    cards: [
      { name: 'Credit card 1', sub: 'added to iPhone and Apple Watch', ways: ['Physical card', 'iPhone (Apple Pay)', 'Apple Watch'] },
      { name: 'Debit card', sub: 'added to iPhone', ways: ['Physical card', 'iPhone (Apple Pay)'] },
      { name: 'Credit card 2', sub: 'partner, Android phone', ways: ['Physical card', 'Android (Google Wallet)'] } ],
    total: ['7', 'different sets of last 4 digits can show up on this household’s receipts, from only 3 cards.'],
    note: 'Apple: a device-specific number, and Apple Watch has its own. Google: a randomly generated number replaces the card number in store. Depending on the store’s system, a receipt may also show the card’s digits.',
    src: SRC_DEV.en }
};

// Axe : 3 mai 2026 (jour 0) → 3 mai 2027 (jour 365). 1er août 2026 = jour 90 ; 22 déc. 2026 = jour 233.
const SP = {
  fr: { eyebrow: 'Un reçu réel de Canadian Tire · 3 mai 2026', title: 'La carte retrouve l’achat 90 jours. La garantie dure un an.',
    days: 365, ticks: [[0, '3 mai 2026'], [90, '1er août'], [184, '3 nov.'], [275, '2 févr. 2027'], [365, '3 mai 2027']],
    today: [233, 'Aujourd’hui : 22 déc. 2026'],
    rows: [
      ['Recherche de reçu par carte', 'dans les 90 jours suivant l’achat', 90, 'fin le 1er août 2026', '#F6B828'],
      ['Retour (politique générale)', '90 jours, date estimée du reçu', 90, 'fin le 1er août 2026', '#8491A4'],
      ['Garantie d’un an', '« EQ.H.R RW 4P 21 », équipement de gardien Road Warrior', 365, 'jusqu’au 3 mai 2027', '#1EB885'] ],
    note: 'Après le 1er août 2026, les 4 derniers chiffres de la carte ne permettent plus de retrouver l’achat : pendant 275 jours, c’est le reçu qui prouve l’achat pour la garantie.',
    src: 'Sources : canadiantire.ca (Returns), vérifié le 22 décembre 2026 · reçu réel du kit ReFound, garantie selon la fiche du produit · axe à l’échelle en jours' },
  en: { eyebrow: 'A real Canadian Tire receipt · May 3, 2026', title: 'The card finds the purchase for 90 days. The warranty lasts a year.',
    days: 365, ticks: [[0, 'May 3, 2026'], [90, 'Aug 1'], [184, 'Nov 3'], [275, 'Feb 2, 2027'], [365, 'May 3, 2027']],
    today: [233, 'Today: Dec 22, 2026'],
    rows: [
      ['Receipt look-up by card', 'within 90 days of purchase', 90, 'ends Aug 1, 2026', '#F6B828'],
      ['Return (general policy)', '90 days, estimated from the receipt', 90, 'ends Aug 1, 2026', '#8491A4'],
      ['One-year warranty', '"EQ.H.R RW 4P 21", Road Warrior goalie gear', 365, 'until May 3, 2027', '#1EB885'] ],
    note: 'After August 1, 2026, the card’s last 4 digits can no longer find the purchase: for 275 days, the receipt is what proves the purchase for the warranty.',
    src: 'Sources: canadiantire.ca (Returns), checked December 22, 2026 · real receipt from the ReFound kit, warranty from the product page · axis to scale in days' }
};

(async () => {
  const out = process.argv[2] || '.';
  const browser = await chromium.launch();
  const shot = async (html, file, w, h) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body>${html}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, file) });
    await page.close();
  };
  await shot(cover(), 'cover.png', 1200, 630);
  for (const l of ['fr', 'en']) {
    await shot(devices(DEV[l]), `une-carte-plusieurs-numeros-${l}.png`, 1200, 675);
    await shot(span(SP[l]), `recherche-vs-garantie-${l}.png`, 1200, 675);
  }
  await browser.close();
})();
