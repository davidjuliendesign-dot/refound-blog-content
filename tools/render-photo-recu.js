// Visuels de posts/photo-recu-preuve-achat. Usage: node render-photo-recu.js <outDir>
// Gabarits : zones() (reçu schématique dessiné, zones numérotées surlignées + liste « à quoi sert chaque zone ») et
// cover() (sans texte dépendant de la langue : reçu papier qui pâlit à gauche, téléphone avec la copie nette à droite).
// Le reçu est schématique : aucune vraie donnée, les éléments exclus par kit/README.md sont des zones grises.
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
.wrap{width:1200px;height:675px;padding:44px 60px 34px;display:flex;flex-direction:column}
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
h1{font-size:36px;line-height:1.12;margin-top:8px;font-weight:800}
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
.foot p{color:var(--muted);font-size:13px;max-width:930px}.foot img{height:20px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

// Reçu schématique : lignes [type, texte, zone] ; type 'g' = barre grise (élément masqué), 't' = texte, 'sp' = espace.
function receipt(lines) {
  return `<div class="rc">${lines.map(([k, txt, z]) => {
    if (k === 'sp') return '<div class="sp"></div>';
    const zone = z ? `<i class="n">${z}</i>` : '<i class="n0"></i>';
    if (k === 'g') return `<div class="ln${z ? ' hl' : ''}"><span class="gb" style="width:${txt}%"></span><span style="flex:1"></span>${zone}</div>`;
    return `<div class="ln${z ? ' hl' : ''}"><span>${txt}</span>${zone}</div>`;
  }).join('')}</div>`;
}

// t: {eyebrow, title, lines, items:[[n, title, sub]], src}
function zones(t) {
  return `<style>${CSS}
  .body{display:grid;grid-template-columns:440px 1fr;gap:40px;margin-top:20px;align-items:start}
  .rc{background:#F4F1E8;color:#2A2D33;border-radius:6px;padding:16px 18px 18px;font-family:ui-monospace,Menlo,monospace;font-size:16px;font-weight:700;
      clip-path:polygon(0 0,100% 0,100% 97%,95% 100%,90% 97%,85% 100%,80% 97%,75% 100%,70% 97%,65% 100%,60% 97%,55% 100%,50% 97%,45% 100%,40% 97%,35% 100%,30% 97%,25% 100%,20% 97%,15% 100%,10% 97%,5% 100%,0 97%)}
  .ln{display:flex;align-items:center;min-height:30px;padding:2px 8px;border-radius:5px;position:relative}
  .ln span{white-space:pre;flex:1}.n0{flex:none;width:38px}
  .ln.hl{background:rgba(30,184,133,.22);outline:2px solid #1EB885}
  .gb{display:inline-block;flex:none;height:12px;background:#B9BCC2;border-radius:3px}
  .sp{height:10px}
  .n{font-style:normal;flex:none;margin-left:12px;width:26px;height:26px;border-radius:50%;background:var(--green);color:#0E1217;
     font-family:'Funnel Display',sans-serif;font-size:15px;display:flex;align-items:center;justify-content:center}
  .list{display:grid;gap:10px;padding-left:8px}
  .it{display:grid;grid-template-columns:34px 1fr;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 16px;align-items:center}
  .it .n2{width:30px;height:30px;border-radius:50%;background:var(--green);color:#0E1217;font-family:'Funnel Display',sans-serif;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:16px}
  .it b{font-size:18px}.it p{color:var(--muted);font-size:14px;line-height:1.3;margin-top:2px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="body">${receipt(t.lines)}<div class="list">${t.items.map(([n, a, b]) => `<div class="it"><div class="n2">${n}</div><div><b>${a}</b><p>${b}</p></div></div>`).join('')}</div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  const paper = Array.from({ length: 11 }, (_, i) => `<div class="pl" style="width:${[70, 45, 0, 88, 76, 82, 60, 0, 52, 66, 40][i]}%;opacity:${Math.max(0.06, 0.55 - i * 0.05)}"></div>`).join('');
  const sharp = Array.from({ length: 11 }, (_, i) => `<div class="sl${[0, 3, 9].includes(i) ? ' g' : ''}" style="width:${[70, 45, 0, 88, 76, 82, 60, 0, 52, 66, 40][i]}%"></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 75% 40%,#1c2a28 0,#14181F 55%)}
  .paper{position:absolute;left:170px;top:90px;width:300px;height:450px;background:#EDE8DA;border-radius:6px;padding:34px 30px;transform:rotate(-7deg);
     box-shadow:0 30px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:16px;
     clip-path:polygon(0 0,100% 0,100% 96%,94% 100%,88% 96%,82% 100%,76% 96%,70% 100%,64% 96%,58% 100%,52% 96%,46% 100%,40% 96%,34% 100%,28% 96%,22% 100%,16% 96%,10% 100%,4% 96%,0 100%)}
  .pl{height:12px;background:#6b6f78;border-radius:3px}
  .arrow{position:absolute;left:520px;top:280px;width:150px;height:6px;background:linear-gradient(90deg,rgba(30,184,133,.2),#1EB885);border-radius:3px}
  .arrow:after{content:'';position:absolute;right:-6px;top:-11px;border-left:22px solid #1EB885;border-top:14px solid transparent;border-bottom:14px solid transparent}
  .phone{position:absolute;left:720px;top:60px;width:290px;height:520px;background:#0E1217;border:3px solid #2f3540;border-radius:42px;padding:22px 18px;box-shadow:0 30px 70px rgba(0,0,0,.5)}
  .notch{width:90px;height:20px;background:#1D222A;border-radius:12px;margin:0 auto 18px}
  .scr{background:#F7F5EE;border-radius:10px;padding:24px 22px;display:flex;flex-direction:column;gap:16px;height:400px;position:relative}
  .sl{height:12px;background:#2A2D33;border-radius:3px}.sl.g{background:#1EB885;height:14px}
  .ok{position:absolute;right:-26px;bottom:-26px;width:72px;height:72px;border-radius:50%;background:#1EB885;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.4)}
  .ok:after{content:'';width:26px;height:14px;border-left:7px solid #0E1217;border-bottom:7px solid #0E1217;transform:rotate(-45deg) translate(2px,-3px)}
  .logo{position:absolute;left:60px;bottom:40px;height:30px}
  </style><div class="c"><div class="paper">${paper}</div><div class="arrow"></div>
  <div class="phone"><div class="notch"></div><div class="scr">${sharp}<div class="ok"></div></div></div><img class="logo" src="${LOGO}"></div>`;
}

const G = (w, z) => ['g', w, z];
const T = (s, z) => ['t', s, z];
const L = {
  fr: {
    eyebrow: 'Reçu schématique · ce que la photo doit montrer', title: 'Une photo utile montre ces 5 éléments, nets et complets',
    lines: [T('       NOM DU MAGASIN', 1), G(55), G(40), ['sp'], T('2026-05-03', 2), ['sp'],
      T('BAT VIC FUS HR      14,99', 3), T('PILE ALC AA ENR     24,99', 3), T('TL PRT LRD BN 1     22,99', 3), ['sp'],
      T('TOTAL               72,40', 4), T('VISA   **** ****  ••••', 5), G(70), G(85), ['sp'], G(90)],
    items: [['1', 'Le magasin', 'Où faire le retour, et à qui demander une recherche de reçu.'],
      ['2', 'La date d’achat', 'Le point de départ du délai de retour et des garanties.'],
      ['3', 'Les lignes d’articles', 'Ce que vous avez acheté, même si la description est abrégée.'],
      ['4', 'Le total exact', 'Un des renseignements qu’IKEA demande pour retrouver un reçu.'],
      ['5', 'Le mode de paiement', 'Le remboursement retourne souvent sur la carte d’origine.']],
    src: 'Reçu schématique : 3 lignes et leurs prix tirés d’un reçu réel Canadian Tire (3 mai 2026), total recalculé avec TPS et TVQ pour ces 3 articles, zones grises = code-barres, n° de transaction, adresse · renseignements de recherche d’IKEA Canada (vérifié le 30 novembre 2026)'
  },
  en: {
    eyebrow: 'Schematic receipt · what the photo must show', title: 'A useful photo shows these 5 things, sharp and complete',
    lines: [T('          STORE NAME', 1), G(55), G(40), ['sp'], T('2026-05-03', 2), ['sp'],
      T('BAT VIC FUS HR      14.99', 3), T('PILE ALC AA ENR     24.99', 3), T('TL PRT LRD BN 1     22.99', 3), ['sp'],
      T('TOTAL               72.40', 4), T('VISA   **** ****  ••••', 5), G(70), G(85), ['sp'], G(90)],
    items: [['1', 'The store', 'Where to return it, and where to ask for a receipt look-up.'],
      ['2', 'The purchase date', 'Where the return window and warranties start.'],
      ['3', 'The item lines', 'What you bought, even when the description is abbreviated.'],
      ['4', 'The exact total', 'One of the details IKEA asks for to look up a receipt.'],
      ['5', 'The payment method', 'Refunds often go back to the original card.']],
    src: 'Schematic receipt: 3 lines and their prices from a real Canadian Tire receipt (May 3, 2026), total recalculated with GST and QST for these 3 items; grey areas = barcode, transaction number, address · IKEA Canada receipt look-up details (checked November 30, 2026)'
  }
};

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(cover()); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(out, 'cover.png') }); await p.close();
  for (const l of ['fr', 'en']) {
    p = await b.newPage({ viewport: { width: 1200, height: 675 } });
    await p.setContent(zones(L[l])); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `photo-utile-${l}.png`) }); await p.close();
  }
  await b.close();
})();
