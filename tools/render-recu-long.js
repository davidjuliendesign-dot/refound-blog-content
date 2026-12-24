// Visuels de l'article scanner-long-recu. Usage: node render-recu-long.js <outDir>
// - cover() : couverture 1200×630 sans texte dépendant de la langue (un très long reçu dessiné avec de vraies lignes du kit,
//   découpé en trois cadres de photo qui se chevauchent, et une copie en trois parties sur un téléphone).
// - strips(lang) : les longs reçus du kit dessinés à l'échelle (une tranche par ligne d'article, lue dans kit/receipts.json) :
//   lignes avec garantie en émeraude, lignes repères en doré, moitié du bas encadrée avec ce qu'elle contient (montant, garanties).
//   Réutilisable pour tout constat « où se trouvent les lignes importantes sur un reçu » : changer RECEIPTS.
// - frames(lang) : méthode en plusieurs photos : un reçu schématique (zones grises pour ce que kit/README.md exclut),
//   trois cadres qui se chevauchent d'une ou deux lignes, et ce que chaque photo doit contenir.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = __dirname;
const b64 = p => fs.readFileSync(path.join(S, p)).toString('base64');
const fdir = pre => { const d = fs.readdirSync(path.join(S, 'fonts')).find(n => n.startsWith(pre) && !n.endsWith('.tgz')); return `fonts/${d}/files/`; };
const FD = fdir('fontsource-funnel-display') + 'funnel-display-latin-';
const DM = fdir('fontsource-dm-sans') + 'dm-sans-latin-';
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format('woff2')}`;
const CSS = [font('Funnel Display', FD + '700-normal.woff2', 700), font('Funnel Display', FD + '800-normal.woff2', 800),
  font('DM Sans', DM + '400-normal.woff2', 400), font('DM Sans', DM + '500-normal.woff2', 500), font('DM Sans', DM + '700-normal.woff2', 700)].join('') + `
:root{--bg:#14181F;--fg:#F0F2F5;--card:#1D222A;--line:#272C34;--muted:#8491A4;--green:#1EB885;--gold:#F6B828}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:'DM Sans',sans-serif}
.h{font-family:'Funnel Display',sans-serif}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;
const KIT = JSON.parse(fs.readFileSync(path.join(S, '../kit/receipts.json'), 'utf8')).receipts;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const hasW = x => x.warranty && x.warranty.duration && x.warranty.duration !== 'Aucune';
const money = (n, lang) => lang === 'fr' ? n.toFixed(2).replace('.', ',') + ' $' : '$' + n.toFixed(2);

function cover() {
  const r = KIT.find(x => x.store === 'Walmart');
  const lines = r.items.slice(0, 27).map((x, i) => `<div class="rl ${i === 2 ? 'hl' : ''}"><span>${esc(x.printed)}</span><span>${x.total.toFixed(2).replace('.', ',')}</span></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 75% 35%,#1c2a26 0,#14181F 58%)}
  .rc{position:absolute;left:150px;top:-40px;width:300px;height:720px;background:#F4F1E8;padding:26px 22px;transform:rotate(-4deg);box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .bar{height:12px;background:#d9d5ca;border-radius:3px;margin-bottom:8px}
  .rl{display:flex;justify-content:space-between;font-family:ui-monospace,Menlo,monospace;font-weight:700;font-size:14px;color:#2A2D33;padding:3px 6px;border-radius:4px}
  .rl.hl{background:#F6B828;color:#14181F}
  .fr{position:absolute;left:118px;width:370px;height:240px;border:4px solid #1EB885;border-radius:18px;transform:rotate(-4deg)}
  .fr i{position:absolute;width:28px;height:28px;border-color:#F0F2F5;border-style:solid}
  .ov{position:absolute;left:120px;width:368px;height:44px;background:repeating-linear-gradient(45deg,rgba(246,184,40,.55) 0 8px,rgba(246,184,40,.15) 8px 16px);transform:rotate(-4deg);border-radius:6px}
  .arrow{position:absolute;left:580px;top:250px;color:#1EB885;font-size:76px;font-weight:800}
  .ph{position:absolute;left:720px;top:70px;width:270px;height:500px;border-radius:40px;background:#0E1217;border:3px solid #272C34;padding:44px 22px;display:grid;gap:12px}
  .pp{background:#F4F1E8;border-radius:8px;position:relative;padding:12px}
  .pp b{display:block;height:8px;background:#b9b5aa;border-radius:4px;margin-bottom:7px}
  .pp .n{position:absolute;right:-14px;top:-14px;width:34px;height:34px;border-radius:50%;background:#1EB885;color:#0E1217;font:800 18px 'Funnel Display';display:flex;align-items:center;justify-content:center}
  .ok{position:absolute;left:1010px;top:250px;width:110px;height:110px;border-radius:50%;border:6px solid #1EB885;color:#1EB885;font:800 64px 'Funnel Display';display:flex;align-items:center;justify-content:center}
  .logo{position:absolute;right:46px;bottom:30px;height:26px}
  </style><div class="c"><div class="rc"><div class="bar" style="width:55%"></div><div class="bar" style="width:35%;margin-bottom:16px"></div>${lines}</div>
  <div class="fr" style="top:20px"></div><div class="fr" style="top:212px"></div><div class="fr" style="top:404px"></div>
  <div class="ov" style="top:212px"></div><div class="ov" style="top:404px"></div>
  <div class="arrow h">→</div>
  <div class="ph">${[1, 2, 3].map(n => `<div class="pp"><span class="n">${n}</span>${[90, 70, 80, 60, 85].map(w => `<b style="width:${w}%"></b>`).join('')}</div>`).join('')}</div>
  <div class="ok">✓</div><img class="logo" src="${LOGO}"></div>`;
}

// Longs reçus du kit et lignes repères (index 0) : vêtements sur le reçu Maxi.
const RECEIPTS = [
  { store: 'MAXI&CIE', label: 'Maxi & Cie', key: [39, 40] },
  { store: 'Walmart', label: 'Walmart', key: [] },
  { store: 'RONA+', label: 'RONA+', key: [] },
];

function strips(lang) {
  const fr = lang === 'fr';
  const t = fr ? {
    eyebrow: 'Ce que ReFound a appris · nos 3 plus longs reçus de test', title: 'Ce qui se trouve dans la moitié du bas',
    lines: n => `${n} lignes d’articles`, half: 'moitié du bas', amt: (a, s, p) => `${a} sur ${s} (${p} %)`,
    w: (a, b) => `${a} des ${b} lignes avec garantie`, w0: 'aucune garantie trouvée', key: 'les 2 vêtements (lignes 40-41)',
    lg: ['ligne avec garantie trouvée', 'ligne repère', 'autre ligne'],
    src: 'Calcul ReFound sur 3 reçus réels (Gatineau, 2026) de kit/receipts.json, 24 décembre 2026 · une tranche par ligne d’article, à l’échelle · montant = somme des lignes (sous-total avant taxes)'
  } : {
    eyebrow: 'What ReFound learned · our 3 longest test receipts', title: 'What’s in the bottom half',
    lines: n => `${n} item lines`, half: 'bottom half', amt: (a, s, p) => `${a} of ${s} (${p}%)`,
    w: (a, b) => `${a} of the ${b} lines with a warranty`, w0: 'no warranty found', key: 'the 2 clothing items (lines 40-41)',
    lg: ['line with a warranty found', 'key line', 'other line'],
    src: 'ReFound calculation on 3 real receipts (Gatineau, 2026) from kit/receipts.json, December 24, 2026 · one slice per item line, to scale · amount = sum of lines (subtotal before tax)'
  };
  const UNIT = 7.6; // px par ligne (tranche de UNIT-2 px + 2 px d’espace)
  const cols = RECEIPTS.map(R => {
    const r = KIT.find(x => x.store === R.store); const it = r.items; const n = it.length; const h = Math.floor(n / 2); const top = n - h;
    const sum = it.reduce((a, x) => a + x.total, 0); const bot = it.slice(top); const bsum = bot.reduce((a, x) => a + x.total, 0);
    const wAll = it.filter(hasW).length; const wBot = bot.filter(hasW).length;
    const sl = it.map((x, i) => `<div class="sl" style="background:${R.key.includes(i) ? 'var(--gold)' : hasW(x) ? 'var(--green)' : '#3A414C'}"></div>`).join('');
    const facts = [`<b>${t.amt(money(bsum, lang), money(sum, lang), Math.round(bsum / sum * 100))}</b>`,
      wAll ? t.w(wBot, wAll) : t.w0].concat(R.key.length ? [`<span style="color:var(--gold)">${t.key}</span>`] : []);
    return `<div class="col"><div class="nm h">${R.label}</div><div class="sub">${t.lines(n)}</div>
      <div class="paper" style="height:${n * UNIT + 24}px">${sl}<div class="cut" style="top:${12 + top * UNIT - 1}px"></div>
      <div class="bot" style="top:${12 + top * UNIT}px;height:${h * UNIT}px"></div></div>
      <div class="fx"><div class="ht">${t.half}</div>${facts.map(f => `<div>${f}</div>`).join('')}</div></div>`;
  }).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:40px 60px 30px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:38px;line-height:1.1;margin-top:8px;font-weight:800}
  .cols{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:22px;align-items:start}
  .col{display:grid;grid-template-columns:130px 1fr;column-gap:20px}
  .nm{grid-column:1/3;font-size:24px;font-weight:800}.sub{grid-column:1/3;color:var(--muted);font-size:15px;margin-bottom:10px}
  .paper{background:#F4F1E8;border-radius:4px;padding:12px 14px;position:relative;display:flex;flex-direction:column;gap:2px}
  .sl{height:5.6px;border-radius:2px}
  .cut{position:absolute;left:-8px;right:-8px;height:0;border-top:2px dashed #F6B828}
  .bot{position:absolute;left:-6px;right:-6px;border:2px solid rgba(246,184,40,.0)}
  .fx{align-self:end;font-size:15px;line-height:1.35;display:grid;gap:8px;color:#C9D0DA}
  .fx b{color:var(--fg);font-size:17px}.ht{color:var(--gold);font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:13px}
  .lg{display:flex;gap:26px;margin-top:auto;padding-bottom:10px;font-size:14px;color:var(--muted)}
  .lg span{display:flex;align-items:center;gap:8px}.lg i{width:22px;height:8px;border-radius:2px;display:block}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:10px}
  .foot p{color:var(--muted);font-size:12.5px;max-width:960px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1><div class="cols">${cols}</div>
  <div class="lg"><span><i style="background:var(--green)"></i>${t.lg[0]}</span><span><i style="background:var(--gold)"></i>${t.lg[1]}</span><span><i style="background:#3A414C"></i>${t.lg[2]}</span><span><i style="border-top:2px dashed #F6B828;height:0"></i>${fr ? 'milieu du reçu' : 'middle of the receipt'}</span></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function frames(lang) {
  const fr = lang === 'fr';
  const t = fr ? {
    eyebrow: 'Méthode', title: 'Un long reçu, trois photos qui se chevauchent',
    p: [['Photo 1', 'Le haut : nom du magasin, date et premières lignes'], ['Photo 2', 'Le milieu : reprend 1 ou 2 lignes de la photo 1'],
      ['Photo 3', 'Le bas : total, taxes, paiement et code-barres']],
    ov: 'chevauchement', gray: 'zone grise = élément masqué dans nos exemples (code-barres, chiffres de carte)',
    rule: 'Assez près pour que chaque ligne soit aussi lisible qu’à l’œil nu', src: 'Méthode ReFound · reçu schématique, sans vraies lignes'
  } : {
    eyebrow: 'Method', title: 'One long receipt, three overlapping photos',
    p: [['Photo 1', 'The top: store name, date and first lines'], ['Photo 2', 'The middle: repeats 1 or 2 lines from photo 1'],
      ['Photo 3', 'The bottom: total, taxes, payment and barcode']],
    ov: 'overlap', gray: 'grey area = item masked in our examples (barcode, card digits)',
    rule: 'Close enough that every line is as readable as with the naked eye', src: 'ReFound method · schematic receipt, no real lines'
  };
  const rows = n => Array.from({ length: n }, (_, i) => `<b style="width:${[88, 72, 80, 64, 92, 70, 84][i % 7]}%"></b>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:40px 60px 30px;display:flex;flex-direction:column}
  .eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:15px}
  h1{font-size:38px;line-height:1.1;margin-top:8px;font-weight:800}
  .main{display:grid;grid-template-columns:300px 1fr;gap:60px;margin-top:24px;position:relative}
  .rc{background:#F4F1E8;border-radius:4px;padding:16px 18px;position:relative;height:470px}
  .rc b{display:block;height:7px;background:#b9b5aa;border-radius:3px;margin:0 0 7.4px}
  .rc .hd{height:13px;background:#8a8f99;width:60%;margin-bottom:6px}.rc .dt{height:8px;width:38%;background:#8a8f99;margin-bottom:14px}
  .rc .tot{height:12px;background:#2A2D33;width:100%;margin-top:12px}
  .rc .gry{height:40px;background:#c8c8c8;border-radius:4px;margin-top:10px}
  .fr{position:absolute;left:-12px;right:-12px;border:4px solid #1EB885;border-radius:12px}
  .fr span{position:absolute;left:-46px;top:6px;width:32px;height:32px;border-radius:50%;background:#1EB885;color:#0E1217;font:800 18px 'Funnel Display';display:flex;align-items:center;justify-content:center}
  .ov{position:absolute;left:-12px;right:-12px;background:repeating-linear-gradient(45deg,rgba(246,184,40,.6) 0 7px,rgba(246,184,40,.18) 7px 14px)}
  .list{display:grid;gap:22px;align-content:start;margin-top:8px}
  .it{display:grid;grid-template-columns:44px 1fr;gap:16px;align-items:start}
  .it .n{width:40px;height:40px;border-radius:50%;background:#1EB885;color:#0E1217;font:800 20px 'Funnel Display';display:flex;align-items:center;justify-content:center}
  .it .a{font-weight:700;font-size:22px}.it .b{color:#C9D0DA;font-size:18px;margin-top:2px}
  .note{display:flex;gap:12px;align-items:center;color:var(--muted);font-size:16px}.note i{width:30px;height:16px;display:block}
  .rule{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:14px 18px;font-size:18px;color:var(--fg)}
  .foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:10px;margin-top:auto}
  .foot p{color:var(--muted);font-size:12.5px}.foot img{height:20px}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="main"><div class="rc" style="margin-left:46px"><b class="hd"></b><b class="dt"></b>${rows(22)}<b class="tot"></b><b style="width:50%;margin-top:6px"></b><div class="gry"></div>
    <div class="fr" style="top:-6px;height:184px"><span>1</span></div><div class="ov" style="top:150px;height:28px"></div>
    <div class="fr" style="top:150px;height:184px"><span>2</span></div><div class="ov" style="top:306px;height:28px"></div>
    <div class="fr" style="top:306px;height:172px"><span>3</span></div></div>
   <div class="list">${t.p.map(([a, b], i) => `<div class="it"><div class="n">${i + 1}</div><div><div class="a">${a}</div><div class="b">${b}</div></div></div>`).join('')}
    <div class="note"><i style="background:repeating-linear-gradient(45deg,rgba(246,184,40,.6) 0 7px,rgba(246,184,40,.18) 7px 14px)"></i>${t.ov}</div>
    <div class="note"><i style="background:#c8c8c8;border-radius:3px"></i>${t.gray}</div>
    <div class="rule">${t.rule}</div></div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (html, w, h, f) => { const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(out, f) }); await p.close(); };
  await shot(cover(), 1200, 630, 'cover.png');
  for (const l of ['fr', 'en']) { await shot(strips(l), 1200, 675, `moitie-du-bas-${l}.png`); await shot(frames(l), 1200, 675, `trois-photos-${l}.png`); }
  await b.close();
})();
