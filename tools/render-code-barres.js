// Visuels de l'article code-barres-recu-retour. Usage: node render-code-barres.js <outDir>
// - cover() : couverture 1200×630 sans texte dépendant de la langue (reçu dessiné avec un code-barres générique fictif,
//   flèche vers une « base de données » du magasin dont une ligne est trouvée ✓ ; une autre carte pointillée ✕).
// - lookup(lang) : schéma « clé de recherche » 1200×675 : code-barres scanné → caisse → système du magasin → deux issues
//   (trouvée = retour vérifié en émeraude ; pas trouvée = retour non vérifié en doré), avec une note « illisible → saisie
//   manuelle ». Réutilisable pour tout processus à deux issues en changeant T.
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

// Code-barres générique fictif (motif fixe, aucun chiffre) : ce n'est pas un vrai code-barres de reçu.
function bars(h, color) {
  const w = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 4, 1, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 1, 1, 3, 2, 2, 1, 4, 1, 2, 1];
  return `<div style="display:flex;gap:0;height:${h}px">${w.map((x, i) => `<i style="width:${x * 3}px;background:${i % 2 ? 'transparent' : color}"></i>`).join('')}</div>`;
}

function cover() {
  const rl = [65, 48, 72, 55, 60, 42].map(w => `<div class="bar" style="width:${w}%"></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 72% 40%,#1c2a26 0,#14181F 60%)}
  .rc{position:absolute;left:110px;top:56px;width:380px;height:520px;background:#F4F1E8;border-radius:6px;padding:34px 32px;transform:rotate(-3deg);box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .rc:after{content:'';position:absolute;left:0;right:0;bottom:-14px;height:14px;background:linear-gradient(135deg,#F4F1E8 50%,transparent 50%) 0 0/20px 14px,linear-gradient(225deg,#F4F1E8 50%,transparent 50%) 10px 0/20px 14px}
  .bar{height:15px;background:#d9d5ca;border-radius:3px;margin-bottom:14px}
  .bc{position:absolute;left:30px;right:30px;bottom:34px;padding:16px 14px;border-radius:8px;background:rgba(246,184,40,.28);outline:3px dashed #C98F0A;display:flex;justify-content:center}
  .arrow{position:absolute;left:500px;top:420px;width:190px;height:6px;background:#F6B828;border-radius:3px;transform:rotate(-16deg);transform-origin:left center}
  .arrow:after{content:'';position:absolute;right:-6px;top:-11px;border-left:22px solid #F6B828;border-top:14px solid transparent;border-bottom:14px solid transparent}
  .db{position:absolute;left:700px;top:120px;width:400px;display:grid;gap:14px}
  .row{height:62px;border-radius:14px;background:#1D222A;border:2px solid #272C34;display:flex;align-items:center;padding:0 22px;gap:16px}
  .row b{height:12px;border-radius:6px;background:#2f3540}
  .row.hit{border-color:#1EB885;background:#183129}
  .row.hit b{background:#1EB885;opacity:.55}
  .ok{margin-left:auto;width:44px;height:44px;border-radius:50%;background:#1EB885;color:#14181F;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800}
  .cyl{position:absolute;left:700px;top:60px;width:400px;height:40px;border-radius:50%;background:#272C34}
  .logo{position:absolute;right:46px;bottom:34px;height:26px}
  </style><div class="c">
  <div class="rc"><div class="bar" style="width:50%;height:20px"></div><div class="bar" style="width:32%;margin-bottom:30px"></div>${rl}
  <div class="bar" style="width:100%;margin-top:26px;height:20px"></div>
  <div class="bc">${bars(84, '#2A2D33')}</div></div>
  <div class="arrow"></div>
  <div class="cyl"></div>
  <div class="db">
   <div class="row"><b style="width:120px"></b><b style="width:70px"></b></div>
   <div class="row"><b style="width:150px"></b><b style="width:50px"></b></div>
   <div class="row hit"><b style="width:140px"></b><b style="width:80px"></b><div class="ok">✓</div></div>
   <div class="row"><b style="width:110px"></b><b style="width:60px"></b></div>
   <div class="row"><b style="width:160px"></b><b style="width:40px"></b></div>
  </div>
  <img class="logo" src="${LOGO}"></div>`;
}

const T = {
  fr: { title: "Le code-barres du reçu est une clé, pas une copie de l'achat",
    a: ['Le reçu', 'Code-barres imprimé au bas'], b: ['La caisse', 'Reconnaît un reçu, pas un produit'],
    c: ['Le système du magasin', 'Cherche la transaction d’origine'],
    ok: ['Transaction trouvée', 'Retour vérifié : l’achat d’origine s’affiche, le caissier choisit les articles'],
    no: ['Pas trouvée', 'Retour non vérifié : la politique du magasin décide (pièce d’identité, refus possible)'],
    note: 'Code-barres illisible : le caissier peut entrer le numéro de reçu à la main',
    src: 'Sources : guides Oracle Retail Xstore, SAP et Shopify POS · consultés le 27 décembre 2026' },
  en: { title: "A receipt barcode is a key, not a copy of the purchase",
    a: ['The receipt', 'Barcode printed at the bottom'], b: ['The till', 'Recognizes a receipt, not a product'],
    c: ["The store's system", 'Looks up the original transaction'],
    ok: ['Transaction found', 'Verified return: the original purchase appears, the cashier picks the items'],
    no: ['Not found', "Unverified return: the store's policy decides (ID, may be refused)"],
    note: 'Barcode unreadable: the cashier can type in the receipt number',
    src: 'Sources: Oracle Retail Xstore, SAP and Shopify POS guides · accessed December 27, 2026' },
};

function lookup(lang) {
  const t = T[lang];
  const box = (x, [h, s], extra = '') => `<div class="box" style="left:${x}px">${extra}<div class="bt h">${h}</div><div class="bs">${s}</div></div>`;
  return `<style>${CSS}
  .c{width:1200px;height:675px;position:relative;overflow:hidden;padding:48px 60px}
  .t{font-size:34px;font-weight:800;line-height:1.15}
  .box{position:absolute;top:140px;width:300px;height:160px;background:#1D222A;border:2px solid #272C34;border-radius:18px;padding:20px 24px}
  .bt{font-size:24px;font-weight:700;margin-bottom:8px}.bs{font-size:19px;color:#8491A4;line-height:1.3}
  .mini{margin-bottom:10px}
  .ar{position:absolute;top:218px;width:64px;height:5px;background:#8491A4;border-radius:3px}
  .ar:after{content:'';position:absolute;right:-4px;top:-9px;border-left:16px solid #8491A4;border-top:11px solid transparent;border-bottom:11px solid transparent}
  .out{position:absolute;top:372px;width:330px;height:170px;border-radius:16px;padding:18px 22px}
  .out .bt{font-size:23px}.out .bs{font-size:18px;color:#F0F2F5;opacity:.85;line-height:1.35}
  .o1{left:450px;background:#183129;border:2px solid #1EB885}.o1 .bt{color:#1EB885}
  .o2{left:810px;background:#2c2615;border:2px solid #F6B828}.o2 .bt{color:#F6B828}
  .br{position:absolute;left:988px;top:300px;width:4px;height:36px;background:#8491A4}
  .bh{position:absolute;left:613px;top:334px;width:379px;height:4px;background:#8491A4}
  .bl{position:absolute;left:613px;top:334px;width:4px;height:38px;background:#8491A4}
  .bl2{position:absolute;left:973px;top:334px;width:4px;height:38px;background:#8491A4}
  .note{position:absolute;left:60px;top:372px;width:350px;height:170px;border:2px dashed #3a414c;border-radius:16px;padding:18px 22px;font-size:19px;color:#8491A4;line-height:1.35}
  .note .bcm{opacity:.5;margin-bottom:12px}
  .src{position:absolute;left:60px;bottom:40px;font-size:16px;color:#8491A4}
  .logo{position:absolute;right:60px;bottom:36px;height:24px}
  </style><div class="c"><div class="t h">${t.title}</div>
  ${box(60, t.a, `<div class="mini">${bars(34, '#F6B828')}</div>`)}<div class="ar" style="left:372px"></div>
  ${box(450, t.b)}<div class="ar" style="left:762px"></div>
  ${box(840, t.c)}
  <div class="br"></div><div class="bh"></div><div class="bl"></div><div class="bl2"></div>
  <div class="out o1"><div class="bt h">✓ ${t.ok[0]}</div><div class="bs">${t.ok[1]}</div></div>
  <div class="out o2"><div class="bt h">✕ ${t.no[0]}</div><div class="bs">${t.no[1]}</div></div>
  <div class="note"><div class="bcm">${bars(30, '#8491A4')}</div><div>${t.note}</div></div>
  <div class="src">${t.src}</div><img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(); const pg = await br.newPage();
  const shot = async (html, w, h, f) => { await pg.setViewportSize({ width: w, height: h }); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.screenshot({ path: path.join(out, f) }); };
  await shot(cover(), 1200, 630, 'cover.png');
  await shot(lookup('fr'), 1200, 675, 'recherche-fr.png');
  await shot(lookup('en'), 1200, 675, 'recherche-en.png');
  await br.close(); console.log('done');
})();
