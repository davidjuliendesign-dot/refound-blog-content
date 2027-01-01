// Visuels de l'article garantie-cadeau-sans-recu. Usage: node render-garantie-cadeau.js <outDir>
// - cover() : couverture 1200×630 sans texte dépendant de la langue (boîte-cadeau reliée par un ruban à un reçu
//   resté de l'autre côté, bouclier de garantie au centre ; reçu dessiné, sans donnée).
// - proofs(lang) : 1200×675, « qui a quelle preuve » : deux colonnes (la personne qui a reçu / la personne qui a acheté)
//   et, en bas, ce que demande chaque garantie, avec une pastille de couleur selon la colonne qui détient la preuve.
//   Réutilisable pour tout article où la preuve et le produit ne sont pas chez la même personne.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = __dirname;
const b64 = p => fs.readFileSync(path.join(S, p)).toString('base64');
const find = pre => fs.readdirSync(path.join(S, 'fonts')).find(d => d.startsWith(pre) && !d.endsWith('.tgz'));
const FD = `fonts/${find('fontsource-funnel-display')}/files/funnel-display-latin-`;
const DM = `fonts/${find('fontsource-dm-sans')}/files/dm-sans-latin-`;
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format('woff2')}`;
const CSS = [font('Funnel Display', FD + '700-normal.woff2', 700), font('Funnel Display', FD + '800-normal.woff2', 800),
  font('DM Sans', DM + '400-normal.woff2', 400), font('DM Sans', DM + '500-normal.woff2', 500), font('DM Sans', DM + '700-normal.woff2', 700)].join('') + `
:root{--bg:#14181F;--fg:#F0F2F5;--card:#1D222A;--line:#272C34;--muted:#8491A4;--green:#1EB885;--gold:#F6B828}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:'DM Sans',sans-serif}
.h{font-family:'Funnel Display',sans-serif}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

function cover() {
  const bars = Array.from({ length: 11 }, (_, i) => `<div class="bar" style="width:${[72, 50, 64, 38, 58, 68, 44, 60, 30, 66, 52][i]}%"></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 45%,#1c2a26 0,#14181F 65%)}
  .box{position:absolute;left:150px;top:190px;width:280px;height:250px;background:#1EB885;border-radius:18px;box-shadow:0 24px 50px rgba(0,0,0,.45)}
  .lid{position:absolute;left:130px;top:150px;width:320px;height:70px;background:#22cf96;border-radius:14px;box-shadow:0 10px 20px rgba(0,0,0,.3)}
  .rv{position:absolute;left:276px;top:150px;width:28px;height:290px;background:#F6B828}
  .bow1,.bow2{position:absolute;top:96px;width:90px;height:64px;border:14px solid #F6B828;border-radius:50% 50% 50% 50%}
  .bow1{left:200px;transform:rotate(-18deg)}.bow2{left:290px;transform:rotate(18deg)}
  .rib{position:absolute;left:430px;top:300px;width:360px;height:0;border-top:8px dashed #F6B828;opacity:.85}
  .rc{position:absolute;left:800px;top:110px;width:230px;height:410px;background:#F4F1E8;border-radius:6px;padding:28px 22px;transform:rotate(5deg);box-shadow:0 20px 40px rgba(0,0,0,.45)}
  .bar{height:12px;background:#d9d5ca;border-radius:3px;margin-bottom:16px}
  .sh{position:absolute;left:545px;top:225px;width:130px;height:150px}
  .logo{position:absolute;right:46px;bottom:28px;height:26px}
  </style><div class="c">
  <div class="box"></div><div class="lid"></div><div class="rv"></div><div class="bow1"></div><div class="bow2"></div>
  <div class="rib"></div>
  <svg class="sh" viewBox="0 0 130 150"><path d="M65 6 L120 26 V70 C120 108 96 132 65 144 C34 132 10 108 10 70 V26 Z" fill="#1D222A" stroke="#1EB885" stroke-width="8"/>
  <path d="M40 76 L58 94 L92 58" fill="none" stroke="#F6B828" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <div class="rc">${bars}</div>
  <img class="logo" src="${LOGO}"></div>`;
}

// Données : fiche de faits de l'article (pages officielles consultées le 1er janvier 2027).
// who : 'r' = la personne qui a reçu le cadeau possède cette preuve ; 'b' = la personne qui a acheté.
const P = {
  fr: {
    title: 'Qui a quelle preuve quand un cadeau brise?',
    left: { h: 'La personne qui a reçu le cadeau', c: '#1EB885', items: ['Le produit et son numéro de série', 'La boîte et le guide', 'Un reçu-cadeau (sans prix)'] },
    right: { h: 'La personne qui a acheté', c: '#F6B828', items: ['Le reçu original : date, prix, numéro', 'La carte de paiement (recherche de reçu)', 'Le courriel de commande ou de livraison'] },
    askH: 'Ce que demande la garantie',
    ask: [
      ['Apple', 'date d\'achat, prix, n° de facture, n° de série', ['b', 'r']],
      ['Samsung', 'modèle, n° de série, date d\'achat', ['r', 'b']],
      ['Nintendo', 'date d\'achat (12 mois)', ['b']],
      ['Québec : bon fonctionnement', 'date de livraison ; la garantie suit le bien', ['b']],
    ],
    src: 'Sources : Apple (preuve d\'achat), Samsung Canada, Nintendo, Office de la protection du consommateur · consultées le 1er janvier 2027',
  },
  en: {
    title: 'Who holds which proof when a gift breaks?',
    left: { h: 'The person who received the gift', c: '#1EB885', items: ['The product and its serial number', 'The box and the user guide', 'A gift receipt (no price)'] },
    right: { h: 'The person who bought it', c: '#F6B828', items: ['The original receipt: date, price, number', 'The payment card (receipt look-up)', 'The order or delivery email'] },
    askH: 'What the warranty asks for',
    ask: [
      ['Apple', 'purchase date, price, invoice no., serial no.', ['b', 'r']],
      ['Samsung', 'model, serial no., purchase date', ['r', 'b']],
      ['Nintendo', 'purchase date (12 months)', ['b']],
      ['Quebec: good working order', 'delivery date; the warranty follows the good', ['b']],
    ],
    src: 'Sources: Apple (proof of purchase), Samsung Canada, Nintendo, Office de la protection du consommateur · read January 1, 2027',
  },
};

function proofs(lang) {
  const t = P[lang];
  const col = c => `<div class="col" style="border-top-color:${c.c}"><div class="ch" style="color:${c.c}">${c.h}</div>${c.items.map(i => `<div class="it"><span class="dot" style="background:${c.c}"></span>${i}</div>`).join('')}</div>`;
  const dots = w => w.map(x => `<span class="pd" style="background:${x === 'r' ? '#1EB885' : '#F6B828'}"></span>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:675px;position:relative;overflow:hidden;padding:38px 50px}
  .t{font-size:34px;font-weight:800}
  .cols{position:absolute;left:50px;right:50px;top:98px;display:flex;gap:24px}
  .col{flex:1;background:#1D222A;border:1px solid #272C34;border-top:5px solid;border-radius:16px;padding:16px 22px;height:196px}
  .ch{font-size:21px;font-weight:700;margin-bottom:8px}
  .it{font-size:18px;padding:6px 0;display:flex;align-items:center;gap:10px}
  .dot{width:10px;height:10px;border-radius:50%;flex:none}
  .ah{position:absolute;left:50px;top:318px;font-size:20px;font-weight:700;color:#8491A4}
  .ask{position:absolute;left:50px;right:50px;top:352px}
  .row{display:flex;align-items:center;background:#1D222A;border:1px solid #272C34;border-radius:12px;padding:11px 18px;margin-bottom:10px}
  .rn{width:310px;font-weight:700;font-size:18px}.rt{flex:1;font-size:17px;color:#F0F2F5}
  .pd{width:16px;height:16px;border-radius:50%;margin-left:8px;display:inline-block}
  .src{position:absolute;left:50px;bottom:22px;font-size:13px;color:#8491A4;width:920px}
  .logo{position:absolute;right:50px;bottom:22px;height:22px}
  </style><div class="c"><div class="t h">${t.title}</div>
  <div class="cols">${col(t.left)}${col(t.right)}</div>
  <div class="ah">${t.askH}</div>
  <div class="ask">${t.ask.map(([n, d, w]) => `<div class="row"><div class="rn">${n}</div><div class="rt">${d}</div><div>${dots(w)}</div></div>`).join('')}</div>
  <div class="src">${t.src}</div><img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(); const pg = await br.newPage();
  const shot = async (html, w, h, f) => { await pg.setViewportSize({ width: w, height: h }); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.screenshot({ path: path.join(out, f) }); };
  await shot(cover(), 1200, 630, 'cover.png');
  await shot(proofs('fr'), 1200, 675, 'preuves-fr.png');
  await shot(proofs('en'), 1200, 675, 'preuves-en.png');
  await br.close(); console.log('done');
})();
