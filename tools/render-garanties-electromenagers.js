// Usage: node render-garanties-electromenagers.js ../posts/suivre-garanties-electromenagers/images [prefix]
// Gabarits : household() (plusieurs appareils d'un même foyer sur un axe de vraies dates en années ; jusqu'à 3 sous-barres
// par appareil : pièces et main-d'œuvre en doré, une pièce seulement en émeraude hachuré, garantie légale en émeraude plein ;
// date de fin à droite de chaque barre, ou à l'intérieur au-delà de 82 % de l'axe ; note sous le nom de l'appareil ;
// repère vertical « aujourd'hui ») et une couverture sans texte dépendant de la langue (réfrigérateur, laveuse, cuisinière,
// chacun relié à des barres de durées différentes).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = __dirname;
const b64 = p => fs.readFileSync(path.join(S, p)).toString('base64');
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format('woff2')}`;
const dir = pre => 'fonts/' + fs.readdirSync(path.join(S, 'fonts')).find(d => d.startsWith(pre) && !d.endsWith('.tgz')) + '/files/';
const FD = dir('fontsource-funnel-display') + 'funnel-display-latin-';
const DM = dir('fontsource-dm-sans') + 'dm-sans-latin-';
const CSS = [font('Funnel Display', FD + '700-normal.woff2', 700), font('Funnel Display', FD + '800-normal.woff2', 800),
  font('DM Sans', DM + '400-normal.woff2', 400), font('DM Sans', DM + '500-normal.woff2', 500), font('DM Sans', DM + '700-normal.woff2', 700)].join('') + `
:root{--bg:#14181F;--fg:#F0F2F5;--card:#1D222A;--line:#272C34;--muted:#8491A4;--green:#1EB885;--gold:#F6B828}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:'DM Sans',sans-serif}
.h{font-family:'Funnel Display',sans-serif}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

const MFR = { fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juill.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'] };
const fmt = (d, l) => { const [y, m, dd] = d.split('-').map(Number); return l === 'fr' ? `${dd} ${MFR.fr[m - 1]} ${y}` : `${MFR.en[m - 1]} ${dd}, ${y}`; };
const addY = (d, n) => { const [y, m, dd] = d.split('-'); return `${+y + n}-${m}-${dd}`; };

// [nom, sous-titre, achat, livraison|null, note, segments[[type, début, années]]]
const HOME = [
  { fr: ['Réfrigérateur LG', 'acheté le 15 juin 2024', 'Acheté avant le 5 oct. 2026 : pas de garantie de bon fonctionnement'],
    en: ['LG refrigerator', 'bought June 15, 2024', 'Bought before Oct. 5, 2026: no good-working-order warranty'],
    seg: [['pl', '2024-06-15', 1, 'p&l'], ['part', '2024-06-15', 7, 'sealed'], ['part', '2024-06-15', 10, 'comp']] },
  { fr: ['Micro-ondes à hotte LG', 'acheté le 8 mars 2025', 'Pas dans la liste de la garantie de bon fonctionnement'],
    en: ['LG over-the-range microwave', 'bought March 8, 2025', 'Not on the good-working-order warranty list'],
    seg: [['pl', '2025-03-08', 1, 'p&l'], ['part', '2025-03-08', 5, 'mag']] },
  { fr: ['Lave-vaisselle LG', 'acheté le 20 oct. 2026, livré le 28 oct.', ''],
    en: ['LG dishwasher', 'bought Oct. 20, 2026, delivered Oct. 28', ''],
    seg: [['pl', '2026-10-20', 1, 'p&l'], ['part', '2026-10-20', 2, 'tub'], ['law', '2026-10-28', 5, 'gbf']] },
  { fr: ['Laveuse Samsung', 'achetée le 27 nov. 2026, livrée le 10 déc.', ''],
    en: ['Samsung washer', 'bought Nov. 27, 2026, delivered Dec. 10', ''],
    seg: [['pl', '2026-11-27', 1, 'p&l'], ['part', '2026-11-27', 10, 'motor'], ['law', '2026-12-10', 5, 'gbf']] },
  { fr: ['Cuisinière Samsung', 'achetée le 12 déc. 2026, livrée le 19 déc.', ''],
    en: ['Samsung range', 'bought Dec. 12, 2026, delivered Dec. 19', ''],
    seg: [['pl', '2026-12-12', 1, 'p&l'], ['law', '2026-12-19', 6, 'gbf']] },
];
const PART = { fr: { 'p&l': 'pièces et main-d’œuvre', sealed: 'système scellé', comp: 'compresseur', mag: 'magnétron', tub: 'cuve, panier, carte-mère', motor: 'moteur', gbf: 'bon fonctionnement' },
  en: { 'p&l': 'parts & labour', sealed: 'sealed system', comp: 'compressor', mag: 'magnetron', tub: 'tub, rack, main board', motor: 'motor', gbf: 'good working order' } };

function household(l) {
  const T = l === 'fr' ? {
    eyebrow: 'Exemple calculé · un foyer au Québec', title: 'Cinq électroménagers, 13 dates de fin de garantie',
    today: 'Aujourd’hui · 12 déc. 2026', leg: ['Fabricant : pièces et main-d’œuvre', 'Fabricant : une pièce seulement', 'Québec : garantie de bon fonctionnement'],
    src: 'Achats et livraisons hypothétiques. Durées : LG Canada et Samsung Canada (garanties publiées), gouvernement du Québec (garantie de bon fonctionnement, à compter de la livraison) · vérifié le 12 décembre 2026. Les conditions du document de garantie de votre appareil font foi.'
  } : {
    eyebrow: 'Calculated example · one Quebec household', title: 'Five appliances, 13 warranty end dates',
    today: 'Today · Dec. 12, 2026', leg: ['Manufacturer: parts & labour', 'Manufacturer: one part only', 'Quebec: good-working-order warranty'],
    src: 'Hypothetical purchase and delivery dates. Lengths: LG Canada and Samsung Canada (published warranties), Government of Quebec (good-working-order warranty, from delivery) · checked December 12, 2026. The terms in your appliance’s warranty document prevail.'
  };
  const A0 = Date.UTC(2024, 0, 1), A1 = Date.UTC(2037, 0, 1), W = 760;
  const x = d => { const [y, m, dd] = d.split('-').map(Number); return (Date.UTC(y, m - 1, dd) - A0) / (A1 - A0) * W; };
  const ticks = Array.from({ length: 14 }, (_, i) => 2024 + i).map(y => `<div class="tk" style="left:${x(y + '-01-01')}px"><span>${y}</span></div>`).join('');
  const rows = HOME.map(r => {
    const [name, sub, note] = r[l];
    const bars = r.seg.map(([t, s, n, k]) => {
      const e = addY(s, n), left = x(s), w = x(e) - left, inside = x(e) > W * 0.82;
      const lab = `${PART[l][k]} · ${fmt(e, l)}`;
      return `<div class="sb"><div class="bar ${t}" style="left:${left}px;width:${w}px">${inside ? `<em class="in">${lab}</em>` : ''}</div>${inside ? '' : `<em style="left:${left + w + 8}px">${lab}</em>`}</div>`;
    }).join('');
    return `<div class="row"><div class="lab"><b class="h">${name}</b><span>${sub}</span>${note ? `<i>${note}</i>` : ''}</div><div class="track">${bars}</div></div>`;
  }).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:30px 44px 22px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:14px}
  h1{font-size:32px;line-height:1.1;margin-top:6px;font-weight:800}
  .leg{display:flex;gap:22px;margin-top:10px;color:var(--muted);font-size:13px}.leg i{display:inline-block;width:22px;height:11px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  .plot{position:relative;margin-top:14px;flex:1}
  .axis{position:absolute;left:330px;top:0;bottom:0;width:${W}px}
  .tk{position:absolute;top:0;bottom:0;border-left:1px solid var(--line)}.tk span{position:absolute;bottom:-2px;left:-15px;color:var(--muted);font-size:11.5px}
  .now{position:absolute;top:-6px;bottom:16px;left:${x('2026-12-12')}px;border-left:2px dashed #E8EEF5}
  .now span{position:absolute;top:-4px;left:-178px;width:170px;text-align:right;font-size:12px;font-weight:700;color:#E8EEF5}
  .row{position:relative;display:flex;height:86px;border-bottom:1px solid var(--line)}
  .row:first-of-type{margin-top:14px}
  .lab{width:330px;padding-right:16px;display:flex;flex-direction:column;justify-content:center}
  .lab b{font-size:18px;font-weight:800}.lab span{color:var(--muted);font-size:12.5px}.lab i{color:var(--gold);font-size:11.5px;font-style:normal;line-height:1.25;margin-top:2px}
  .track{position:relative;width:${W}px;display:flex;flex-direction:column;justify-content:center;gap:5px}
  .sb{position:relative;height:17px}
  .bar{position:absolute;top:0;height:17px;border-radius:4px}
  .bar.pl{background:var(--gold)}
  .bar.part{background:repeating-linear-gradient(135deg,rgba(30,184,133,.55) 0 5px,rgba(30,184,133,.18) 5px 10px);border:1.5px solid var(--green)}
  .bar.law{background:var(--green)}
  em{position:absolute;top:0;z-index:2;background:#14181F;padding:0 4px;font-style:normal;font-size:12px;white-space:nowrap;line-height:17px;color:var(--fg)}
  em.in{right:8px;left:auto;background:none;color:#0d1a15;font-weight:700}
  .bar.part em.in{color:var(--fg)}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:10px;margin-top:22px;gap:20px}
  .foot p{color:var(--muted);font-size:11.5px;max-width:980px;line-height:1.35}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${T.eyebrow}</div><h1 class="h">${T.title}</h1>
  <div class="leg"><span><i style="background:var(--gold)"></i>${T.leg[0]}</span><span><i style="background:repeating-linear-gradient(135deg,rgba(30,184,133,.6) 0 4px,rgba(30,184,133,.2) 4px 8px);border:1.5px solid var(--green)"></i>${T.leg[1]}</span><span><i style="background:var(--green)"></i>${T.leg[2]}</span></div>
  <div class="plot"><div class="axis">${ticks}<div class="now"><span>${T.today}</span></div></div>${rows}</div>
  <div class="foot"><p>${T.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  const bars = (ws) => ws.map(([w, c]) => `<div class="b" style="width:${w}px;background:${c}"></div>`).join('');
  const hatch = 'repeating-linear-gradient(135deg,rgba(30,184,133,.6) 0 6px,rgba(30,184,133,.2) 6px 12px)';
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 45%,#1c2a28 0,#14181F 64%)}
  .ap{position:absolute;bottom:170px;background:#E6E9EE;border-radius:14px;box-shadow:0 26px 50px rgba(0,0,0,.5)}
  .fr{left:150px;width:210px;height:360px}.fr:before{content:'';position:absolute;left:0;right:0;top:130px;border-top:4px solid #9aa3b0}
  .fr:after{content:'';position:absolute;right:22px;top:40px;width:9px;height:60px;border-radius:5px;background:#9aa3b0;box-shadow:0 135px 0 #9aa3b0}
  .wa{left:480px;width:230px;height:250px}.wa:before{content:'';position:absolute;left:50%;top:58%;width:150px;height:150px;margin:-75px;border-radius:50%;border:12px solid #9aa3b0;background:#2b3442}
  .wa:after{content:'';position:absolute;left:18px;top:16px;width:80px;height:14px;border-radius:7px;background:#9aa3b0}
  .st{left:830px;width:230px;height:260px}.st:before{content:'';position:absolute;left:24px;right:24px;top:80px;bottom:24px;border-radius:10px;background:#2b3442}
  .st:after{content:'';position:absolute;left:30px;top:22px;width:22px;height:22px;border-radius:50%;background:#9aa3b0;box-shadow:42px 0 0 #9aa3b0,84px 0 0 #9aa3b0,126px 0 0 #9aa3b0}
  .bs{position:absolute;top:478px;display:flex;flex-direction:column;gap:9px}
  .b{height:14px;border-radius:4px}
  .base{position:absolute;left:90px;right:90px;top:460px;border-top:3px solid #272C34}
  .logo{position:absolute;left:60px;bottom:24px;height:28px}
  </style><div class="c"><div class="ap fr"></div><div class="ap wa"></div><div class="ap st"></div><div class="base"></div>
  <div class="bs" style="left:150px">${bars([[60, '#F6B828'], [230, hatch], [300, hatch]])}</div>
  <div class="bs" style="left:480px">${bars([[60, '#F6B828'], [300, hatch], [160, '#1EB885']])}</div>
  <div class="bs" style="left:830px">${bars([[60, '#F6B828'], [190, '#1EB885']])}</div>
  <img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  let jobs = [['cover.png', cover(), 1200, 630], ['foyer-garanties-fr.png', household('fr'), 1200, 675], ['foyer-garanties-en.png', household('en'), 1200, 675]];
  if (process.argv[3]) jobs = jobs.filter(j => j[0].startsWith(process.argv[3]));
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
