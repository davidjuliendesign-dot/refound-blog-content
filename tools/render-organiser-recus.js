// Visuels de l'article organiser-ses-recus. Usage: node render-organiser-recus.js <outDir>
// - cover() : couverture 1200×630 sans texte dépendant de la langue (trois bacs à reçus : doré = retour possible,
//   émeraude = garantie en cours, gris = aucune date connue ; reçus dessinés, sans donnée).
// - piles(lang) : 1200×675, trois colonnes (une par pile) avec le nombre de reçus et, pour chaque reçu, la date qui
//   décide de son classement. Réutilisable pour tout tri « par prochaine échéance » en changeant les données.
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
  const receipt = (left, top, rot, h, n) => {
    const bars = Array.from({ length: n }, (_, i) => `<div class="bar" style="width:${[70, 48, 62, 40, 56, 66, 44][i % 7]}%"></div>`).join('');
    return `<div class="rc" style="left:${left}px;top:${top}px;height:${h}px;transform:rotate(${rot}deg)">${bars}</div>`;
  };
  const tray = (left, color, recs) => `<div class="tr" style="left:${left}px">${recs}<div class="fr" style="border-color:${color}"><div class="tab" style="background:${color}"></div></div></div>`;
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 40%,#1c2a26 0,#14181F 65%)}
  .tr{position:absolute;top:70px;width:300px;height:480px}
  .rc{position:absolute;width:190px;background:#F4F1E8;border-radius:5px;padding:22px 18px;box-shadow:0 18px 36px rgba(0,0,0,.45)}
  .bar{height:11px;background:#d9d5ca;border-radius:3px;margin-bottom:13px}
  .fr{position:absolute;left:0;right:0;bottom:0;height:200px;border-radius:22px;background:#1D222A;border:5px solid;box-shadow:0 -10px 30px rgba(0,0,0,.35)}
  .tab{position:absolute;left:50%;top:-24px;width:120px;height:24px;margin-left:-60px;border-radius:10px 10px 0 0}
  .logo{position:absolute;right:46px;bottom:28px;height:26px}
  </style><div class="c">
  ${tray(90, '#F6B828', receipt(40, 40, -6, 300, 9) + receipt(80, 70, 5, 260, 8))}
  ${tray(450, '#1EB885', receipt(30, 10, -4, 330, 10) + receipt(90, 50, 7, 290, 9) + receipt(60, 95, -1, 250, 8))}
  ${tray(810, '#8491A4', receipt(55, 85, 3, 240, 7))}
  <img class="logo" src="${LOGO}"></div>`;
}

// Données : kit/receipts.json, au 1er janvier 2027. Pile 1 : délai de retour (politique officielle vérifiée le
// 31 décembre 2026). Pile 2 : délai passé, garantie associée par ReFound encore en cours (fin = achat + durée).
// Pile 3 : délai passé, aucune garantie connue.
const P = {
  fr: {
    title: 'Nos 17 reçus de test, triés au 1er janvier 2027',
    cols: [
      { c: '#F6B828', h: 'Retour encore possible', n: 4, rows: [['Tigre Géant', 'aucune date limite'], ['Costco', 'aucun délai publié pour ces articles'], ['IKEA', '6 sept. 2027 (non ouvert)'], ['Decathlon', '14 juin 2027 (membres)']] },
      { c: '#1EB885', h: 'Retour fini, garantie en cours', n: 6, rows: [['BMR', 'garantie → 18 avr. 2027'], ['Canadian Tire', 'garantie → 3 mai 2027'], ['Walmart', 'garantie → 26 mai 2027'], ['RONA', 'garantie → 31 mai 2027'], ['Bureau en Gros (juin 2025)', 'à vie ; 2 ans → juin 2027'], ['RONA+', '15 ans ; à vie']] },
      { c: '#8491A4', h: 'Aucune date connue', n: 7, rows: [['Dollarama', ''], ['Home Depot', ''], ['Maxi & Cie', ''], ['Metro', ''], ['Princess Auto', ''], ['Reitmans', ''], ['Sports Experts', '']] },
    ],
    unit: 'reçus', unit1: 'reçus',
    note: 'Pile grise : à ne pas jeter sans vérifier. Au Québec, la garantie légale protège un bien durable pendant une durée raisonnable, et le reçu en est la preuve.',
    src: 'Reçus réels (kit ReFound) · délais : politiques officielles vérifiées le 31 décembre 2026 · garanties associées par ReFound, fin = achat + durée',
  },
  en: {
    title: 'Our 17 test receipts, sorted on January 1, 2027',
    cols: [
      { c: '#F6B828', h: 'Return still possible', n: 4, rows: [['Giant Tiger', 'no time limit'], ['Costco', 'no published limit for these items'], ['IKEA', 'Sep. 6, 2027 (unopened)'], ['Decathlon', 'Jun. 14, 2027 (members)']] },
      { c: '#1EB885', h: 'Return over, warranty running', n: 6, rows: [['BMR', 'warranty → Apr. 18, 2027'], ['Canadian Tire', 'warranty → May 3, 2027'], ['Walmart', 'warranty → May 26, 2027'], ['RONA', 'warranty → May 31, 2027'], ['Staples (June 2025)', 'lifetime; 2 yrs → June 2027'], ['RONA+', '15 years; lifetime']] },
      { c: '#8491A4', h: 'No known date', n: 7, rows: [['Dollarama', ''], ['Home Depot', ''], ['Maxi & Cie', ''], ['Metro', ''], ['Princess Auto', ''], ['Reitmans', ''], ['Sports Experts', '']] },
    ],
    unit: 'receipts', unit1: 'receipts',
    note: 'Grey pile: don\'t throw out without checking. In Quebec, the legal warranty covers a durable good for a reasonable length of time, and the receipt proves the purchase.',
    src: 'Real receipts (ReFound kit) · windows: official policies checked December 31, 2026 · warranties matched by ReFound, end = purchase + length',
  },
};

function piles(lang) {
  const t = P[lang];
  const cols = t.cols.map(c => `<div class="col"><div class="hd" style="border-color:${c.c}"><span class="n h" style="color:${c.c}">${c.n}</span><span class="u">${t.unit}</span><div class="ht">${c.h}</div></div>
    ${c.rows.map(([s, d]) => `<div class="row"><b>${s}</b>${d ? `<span>${d}</span>` : ''}</div>`).join('')}</div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:675px;position:relative;overflow:hidden;padding:40px 50px}
  .t{font-size:33px;font-weight:800;line-height:1.15}
  .cs{position:absolute;left:50px;right:50px;top:100px;display:flex;gap:24px}
  .col{flex:1;background:#1D222A;border:1px solid #272C34;border-radius:16px;padding:16px 20px;height:438px}
  .hd{border-bottom:3px solid;padding-bottom:8px;margin-bottom:6px}
  .n{font-size:46px;font-weight:800;line-height:1}.u{font-size:17px;color:#8491A4;margin-left:8px}
  .ht{font-size:20px;font-weight:700;margin-top:4px}
  .row{padding:4px 0;border-bottom:1px solid #272C34;font-size:16px;display:flex;flex-direction:column}
  .row:last-child{border-bottom:0}
  .row b{font-weight:700}.row span{color:#8491A4;font-size:14px;margin-top:1px}
  .note{position:absolute;left:50px;right:50px;top:556px;font-size:16px;line-height:1.35;color:#F0F2F5}
  .src{position:absolute;left:50px;bottom:22px;font-size:13px;color:#8491A4;width:900px}
  .logo{position:absolute;right:50px;bottom:22px;height:22px}
  </style><div class="c"><div class="t h">${t.title}</div><div class="cs">${cols}</div>
  <div class="note">${t.note}</div><div class="src">${t.src}</div><img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(); const pg = await br.newPage();
  const shot = async (html, w, h, f) => { await pg.setViewportSize({ width: w, height: h }); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.screenshot({ path: path.join(out, f) }); };
  await shot(cover(), 1200, 630, 'cover.png');
  await shot(piles('fr'), 1200, 675, 'piles-fr.png');
  await shot(piles('en'), 1200, 675, 'piles-en.png');
  await br.close(); console.log('done');
})();
