// Usage: node render-garantie-a-vie.js ../posts/garantie-a-vie/images [prefix]
// Gabarits : compare5() de render-article-ouvert.js réutilisé (garanties × « à vie de quoi / preuve / ce que vous obtenez »,
// vert = favorable, doré = sous condition, gris = non précisé) et une couverture sans texte dépendant de la langue
// (reçu dessiné avec une ligne surlignée, clé, symbole ∞ relié à une ligne du temps qui se prolonge).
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
  .g{display:grid;grid-template-columns:178px 1.15fr 1fr 1fr;gap:7px 9px;margin-top:18px}
  .ch{color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:0 4px}
  .k{display:flex;flex-direction:column;justify-content:center}.k b{font-size:19px;font-weight:800}.k span{color:var(--muted);font-size:12.5px}
  .c{background:var(--card);border:1px solid var(--line);border-left:5px solid;border-radius:10px;padding:7px 12px;font-size:14.5px;line-height:1.28;font-weight:500;display:flex;align-items:center;min-height:70px}
  .leg{display:flex;gap:22px;margin-top:12px;color:var(--muted);font-size:13px}.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
  .foot p{color:var(--muted);font-size:12.5px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="g">${head}${body}</div><div class="leg">${leg}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const C = {
  fr: { eyebrow: 'Garantie à vie · 4 garanties réelles + la loi', title: '« À vie »… de quoi, pour qui, et avec quelle preuve?',
    cols: ['À vie de quoi?', 'Preuve d’achat', 'Ce que vous obtenez'],
    rows: [
      ['Husky', 'outils à main · Home Depot', [['g', 'Outil manuel défaillant remplacé « à vie »'], ['m', 'Reçu non mentionné sur la page de la marque'], ['g', 'Remplacement gratuit']]],
      ['Milwaukee', 'à vie limitée · outils à main', [['o', 'La vie de l’outil, pour l’acheteur d’origine'], ['o', 'Une copie de facture « aidera » ; pas d’enregistrement'], ['o', 'Réparation ou remplacement ; exclut usure normale, abus, accidents']]],
      ['Milwaukee', 'à vie · douilles Shockwave', [['g', 'Toute la vie du produit'], ['m', 'Non précisé ; plafond : prix payé par l’acheteur d’origine'], ['o', 'Remplacement en cas de bris, sauf mauvais usage et abus']]],
      ['DAP', 'scellants', [['o', 'La vie de votre maison, si appliqué dans l’année de l’achat'], ['o', 'Reçu de vente exigé'], ['o', 'Produit de remplacement ou prix de vente, au choix de DAP']]],
      ['Garantie légale', 'Québec · tous les biens', [['o', 'Durée raisonnable selon le prix, le contrat et l’usage'], ['g', 'Automatique et gratuite'], ['g', 'Auprès du commerçant, du fabricant ou des deux']]],
    ],
    legend: [['g', 'favorable'], ['o', 'sous condition'], ['m', 'non précisé par la page']],
    src: 'Sources : homedepot.ca (Husky), milwaukeetool.com, dap.com, opc.gouv.qc.ca · pages officielles vérifiées le 2 décembre 2026 · résumé : le texte de la garantie de votre produit fait foi' },
  en: { eyebrow: 'Lifetime warranty · 4 real warranties + the law', title: '“Lifetime”… of what, for whom, and with what proof?',
    cols: ['Lifetime of what?', 'Proof of purchase', 'What you get'],
    rows: [
      ['Husky', 'hand tools · Home Depot', [['g', 'Failed hand tool replaced “for life”'], ['m', 'Receipt not mentioned on the brand page'], ['g', 'Free replacement']]],
      ['Milwaukee', 'limited lifetime · hand tools', [['o', 'The life of the tool, for the original purchaser'], ['o', 'A copy of the invoice “will assist”; no registration'], ['o', 'Repair or replacement; excludes normal wear, abuse, accidents']]],
      ['Milwaukee', 'lifetime · Shockwave sockets', [['g', 'The entire life of the product'], ['m', 'Not stated; cap: price paid by the original purchaser'], ['o', 'Replaced upon failure, except misuse and abuse']]],
      ['DAP', 'sealants', [['o', 'The life of your home, if applied within a year of purchase'], ['o', 'Sales receipt required'], ['o', 'Replacement product or sales price, at DAP’s discretion']]],
      ['Legal warranty', 'Quebec · all goods', [['o', 'Reasonable time based on price, contract and use'], ['g', 'Automatic and free'], ['g', 'From the merchant, the manufacturer or both']]],
    ],
    legend: [['g', 'favourable'], ['o', 'with conditions'], ['m', 'not stated on the page']],
    src: 'Sources: homedepot.ca (Husky), milwaukeetool.com, dap.com, opc.gouv.qc.ca · official pages checked December 2, 2026 · summary: your product’s warranty text applies' }
};

function cover() {
  const lines = [62, 40, 0, 84, 70, 78, 0, 55, 46].map((w, i) => `<div class="pl${i === 3 ? ' hl' : ''}" style="width:${w}%"></div>`).join('');
  const ticks = [0, 1, 2, 3, 4, 5, 6].map(i => `<i style="left:${i * 70}px"></i>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 45% 50%,#1c2a28 0,#14181F 62%)}
  .paper{position:absolute;left:140px;top:90px;width:250px;height:420px;background:#EDE8DA;border-radius:6px;padding:32px 26px;transform:rotate(-5deg);box-shadow:0 30px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:16px;
     clip-path:polygon(0 0,100% 0,100% 96%,92% 100%,84% 96%,76% 100%,68% 96%,60% 100%,52% 96%,44% 100%,36% 96%,28% 100%,20% 96%,12% 100%,4% 96%,0 100%)}
  .paper:after{content:'';position:absolute;left:0;right:0;bottom:0;height:45%;background:linear-gradient(180deg,rgba(237,232,218,0),rgba(237,232,218,.85))}
  .pl{height:11px;background:#6b6f78;border-radius:3px}.pl.hl{background:#F6B828;height:17px}
  .wr{position:absolute;left:330px;top:300px;width:330px;height:34px;background:linear-gradient(180deg,#C9CED6,#8E96A3);border-radius:17px;transform:rotate(-32deg);box-shadow:0 14px 30px rgba(0,0,0,.45)}
  .wr:before{content:'';position:absolute;right:-46px;top:-30px;width:94px;height:94px;border-radius:50%;background:linear-gradient(180deg,#D6DBE2,#9AA2AE)}
  .wr:after{content:'';position:absolute;right:-24px;top:-14px;width:44px;height:62px;background:#14181F;clip-path:polygon(40% 0,100% 0,100% 100%,40% 100%,0 50%)}
  .inf{position:absolute;left:700px;top:150px;width:170px;height:170px;border-radius:50%;background:#1EB885;display:flex;align-items:center;justify-content:center;box-shadow:0 16px 40px rgba(0,0,0,.45)}
  .inf span{font-family:'DM Sans',sans-serif;font-size:130px;line-height:1;color:#0E1217;font-weight:700;margin-top:-18px}
  .tl{position:absolute;left:640px;top:430px;width:520px;height:6px;border-radius:3px;background:linear-gradient(90deg,#F6B828 0,#F6B828 12%,#1EB885 12%,#1EB885 70%,rgba(30,184,133,0) 100%)}
  .tl i{position:absolute;top:-9px;width:3px;height:24px;background:#3a414d;border-radius:2px}
  .tl i:first-child{background:#F6B828}
  .lk{position:absolute;left:783px;top:322px;width:4px;height:106px;background:linear-gradient(180deg,#1EB885,rgba(30,184,133,.2))}
  .logo{position:absolute;left:60px;bottom:40px;height:30px}
  </style><div class="c"><div class="paper">${lines}</div><div class="wr"></div>
  <div class="lk"></div><div class="inf"><span>∞</span></div><div class="tl">${ticks}</div><img class="logo" src="${LOGO}"></div>`;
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
