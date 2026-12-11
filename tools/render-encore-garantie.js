// Usage: node render-encore-garantie.js ../posts/article-encore-sous-garantie/images [prefix]
// Gabarits : compare4() de render-remboursement.js réutilisé pour comparer le point de départ d'une garantie entre marques
// et la loi (colonnes : point de départ / ce qu'il faut fournir / sans preuve d'achat) et une couverture sans texte
// dépendant de la langue (reçu dessiné avec une ligne surlignée, calendrier, bouclier avec point d'interrogation).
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
  .g{display:grid;grid-template-columns:200px 1fr 1fr 1fr;gap:8px 10px;margin-top:20px}
  .ch{color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:0 4px}
  .k{display:flex;flex-direction:column;justify-content:center}.k b{font-size:21px;font-weight:800}.k span{color:var(--muted);font-size:12.5px}
  .c{background:var(--card);border:1px solid var(--line);border-left:5px solid;border-radius:10px;padding:8px 13px;font-size:15.5px;line-height:1.28;font-weight:500;display:flex;align-items:center;min-height:82px}
  .leg{display:flex;gap:22px;margin-top:14px;color:var(--muted);font-size:13px}.leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  ${FOOT}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="g">${head}${body}</div><div class="leg">${leg}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const C = {
  fr: { eyebrow: 'Point de départ d’une garantie · 4 exemples', title: 'La garantie part de quelle date, et que faut-il prouver?',
    cols: ['Point de départ', 'Ce qu’il faut fournir', 'Sans preuve d’achat'],
    legend: [['g', 'Règle publiée'], ['o', 'À prouver, ou risque de refus'], ['m', 'Rien de précisé']],
    rows: [['Apple', 'garantie limitée d’un an', [['g', 'Date de l’achat au détail : 1 an'], ['o', 'Apple peut exiger les détails de la preuve d’achat'], ['m', 'Rien de précisé dans la garantie']]],
      ['LG', 'électroménagers, téléviseurs', [['g', 'Date d’achat inscrite sur la facture de vente'], ['o', 'La facture de vente, à montrer au réparateur'], ['o', 'Le réparateur peut refuser de réparer']]],
      ['Dyson', 'page consultée en anglais', [['g', 'Date d’achat ou de livraison, la plus tardive des deux'], ['o', 'Preuve d’achat ou de livraison, modèle, numéro de série'], ['o', 'Garantie comptée à partir de 90 jours après la fabrication']]],
      ['Québec', 'bon fonctionnement, biens neufs depuis le 5 oct. 2026', [['g', 'Date de livraison : 3 à 6 ans selon le bien'], ['o', 'Un document qui montre la date : facture, courriel ou bon de livraison, reçu'], ['m', 'Rien de précisé']]]],
    src: 'Sources : garantie limitée Apple (Canada) ; LG Canada, renseignements sur la garantie ; Dyson Canada, warranty terms ; Gouvernement du Québec, 13 octobre 2026 · vérifié le 11 décembre 2026' },
  en: { eyebrow: 'When a warranty starts · 4 examples', title: 'When does the warranty start, and what must you prove?',
    cols: ['Start date', 'What you must provide', 'Without proof of purchase'],
    legend: [['g', 'Published rule'], ['o', 'Must be proven, or service may be refused'], ['m', 'Not specified']],
    rows: [['Apple', 'one-year limited warranty', [['g', 'Date of original retail purchase: 1 year'], ['o', 'Apple may require proof of purchase details'], ['m', 'Not specified in the warranty']]],
      ['LG', 'appliances, TVs', [['g', 'Purchase date listed on the bill of sale'], ['o', 'The bill of sale, shown to the servicer'], ['o', 'The servicer may refuse the repair']]],
      ['Dyson', 'Canadian terms', [['g', 'Date of purchase or delivery, whichever is later'], ['o', 'Proof of purchase or delivery, model, serial number'], ['o', 'Warranty counted from 90 days after manufacture']]],
      ['Quebec', 'good working order, new goods bought since Oct. 5, 2026', [['g', 'Delivery date: 3 to 6 years depending on the item'], ['o', 'A document showing the date: invoice, delivery email or slip, receipt'], ['m', 'Not specified']]]],
    src: 'Sources: Apple One-Year Limited Warranty (Canada); LG Canada warranty information; Dyson Canada warranty terms; Government of Quebec, October 13, 2026 · checked December 11, 2026' }
};

function cover() {
  const lines = [62, 40, 'hl', 78, 70, 0, 84, 50].map(w => w === 'hl' ? '<div class="hl"><b></b><u></u></div>' : `<div class="pl" style="width:${w}%"></div>`).join('');
  const days = Array.from({ length: 28 }, (_, i) => `<i class="${i === 17 ? 'on' : ''}"></i>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 50%,#1c2a28 0,#14181F 62%)}
  .paper{position:absolute;left:130px;top:80px;width:270px;height:450px;background:#EDE8DA;border-radius:6px;padding:32px 26px;transform:rotate(-5deg);box-shadow:0 30px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:16px;
     clip-path:polygon(0 0,100% 0,100% 96%,92% 100%,84% 96%,76% 100%,68% 96%,60% 100%,52% 96%,44% 100%,36% 96%,28% 100%,20% 96%,12% 100%,4% 96%,0 100%)}
  .pl{height:11px;background:#6b6f78;border-radius:3px}
  .hl{border:3px solid #F6B828;border-radius:8px;padding:9px;display:flex;gap:10px;align-items:center}
  .hl b{flex:1;height:13px;border-radius:3px;background:#2A2D33}.hl u{width:44px;height:13px;border-radius:3px;background:#F6B828}
  .cal{position:absolute;left:520px;top:150px;width:300px;height:290px;border-radius:18px;background:#1D222A;border:2px solid #272C34;box-shadow:0 24px 50px rgba(0,0,0,.5);transform:rotate(3deg);overflow:hidden}
  .cal .top{height:58px;background:linear-gradient(135deg,#1EB885,#127a59)}
  .cal .g{display:grid;grid-template-columns:repeat(7,1fr);gap:9px;padding:20px}
  .cal .g i{height:28px;border-radius:6px;background:#272C34}.cal .g i.on{background:#F6B828}
  .shield{position:absolute;left:830px;top:200px;width:220px;height:260px;background:linear-gradient(160deg,#1EB885,#0f6e4f);clip-path:polygon(50% 0,100% 16%,100% 52%,50% 100%,0 52%,0 16%);box-shadow:0 24px 50px rgba(0,0,0,.5)}
  .shield:after{content:'?';position:absolute;left:0;right:0;top:46px;text-align:center;font-family:'Funnel Display';font-weight:800;font-size:130px;color:#14181F}
  .dash{position:absolute;left:410px;top:315px;width:110px;border-top:5px dashed #F6B828;transform:rotate(-8deg)}
  .dash2{position:absolute;left:815px;top:330px;width:40px;border-top:5px dashed #F6B828}
  .logo{position:absolute;left:60px;bottom:30px;height:30px}
  </style><div class="c"><div class="paper">${lines}</div><div class="dash"></div>
  <div class="cal"><div class="top"></div><div class="g">${days}</div></div><div class="dash2"></div><div class="shield"></div>
  <img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  let jobs = [['cover.png', cover(), 1200, 630],
    ['point-de-depart-fr.png', compare4(C.fr), 1200, 675], ['point-de-depart-en.png', compare4(C.en), 1200, 675]];
  if (process.argv[3]) jobs = jobs.filter(j => j[0].startsWith(process.argv[3]));
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
