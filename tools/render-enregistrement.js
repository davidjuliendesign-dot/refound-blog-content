// Usage: node render-enregistrement.js <outDir>
// Gabarits : giftline() = garantie d'un cadeau sur un axe de vraies dates (barre achat → fin, barre déballage → fin,
//            repères verticaux pointillés, ex. Noël), à l'échelle en jours
//            cover() = couverture sans texte dépendant de la langue (boîte de produit, carte d'enregistrement barrée, reçu coché)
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
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:14px;margin-top:auto}
.foot p{color:var(--muted);font-size:14px;max-width:940px}.foot img{height:22px}
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:17px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

const D = s => new Date(s + 'T12:00:00Z').getTime();
function giftline(lang) {
  const A0 = D('2026-11-01'), A1 = D('2028-01-31');
  const x = s => ((D(s) - A0) / (A1 - A0) * 100).toFixed(2) + '%';
  const w = (a, b) => ((D(b) - D(a)) / (A1 - A0) * 100).toFixed(2) + '%';
  const fr = lang === 'fr';
  const t = fr ? {
    eyebrow: 'Cadeau acheté le Vendredi fou', title: 'La garantie part de l’achat, pas du déballage',
    r1: 'Garantie d’un an du fabricant', r1s: 'du 27 nov. 2026 au 27 nov. 2027',
    r2: 'Couverture après le déballage', r2s: '337 jours, environ 11 mois',
    m1: 'Achat · 27 nov. 2026', m2: 'Noël 2026', m3: 'Noël 2027 · hors garantie',
    months: ['déc.', 'févr.', 'avr.', 'juin', 'août', 'oct.', 'déc.'],
    src: 'Exemple calculé · la garantie part de la date d’achat chez Breville et LG (pages consultées le 8 décembre 2026) · durée selon le produit et le fabricant'
  } : {
    eyebrow: 'Gift bought on Black Friday', title: 'The warranty starts at purchase, not unwrapping',
    r1: 'Manufacturer’s 1-year warranty', r1s: 'Nov. 27, 2026 to Nov. 27, 2027',
    r2: 'Coverage after unwrapping', r2s: '337 days, about 11 months',
    m1: 'Purchase · Nov. 27, 2026', m2: 'Christmas 2026', m3: 'Christmas 2027 · not covered',
    months: ['Dec.', 'Feb.', 'Apr.', 'June', 'Aug.', 'Oct.', 'Dec.'],
    src: 'Worked example · the warranty starts on the purchase date at Breville and LG (pages checked December 8, 2026) · length depends on the product and manufacturer'
  };
  const mdates = ['2026-12-01', '2027-02-01', '2027-04-01', '2027-06-01', '2027-08-01', '2027-10-01', '2027-12-01'];
  const ticks = mdates.map((d, i) => `<span style="left:${x(d)}">${t.months[i]}${i === 0 || i === 6 ? ' ' + d.slice(0, 4) : ''}</span>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:46px 64px 34px;display:flex;flex-direction:column}
  h1{font-size:42px;line-height:1.1;margin-top:10px;font-weight:800}
  .chart{position:relative;margin-top:90px;height:330px}
  .lane{position:absolute;left:0;right:0;height:58px}
  .bar{position:absolute;height:58px;border-radius:10px;display:flex;flex-direction:column;justify-content:center;padding:0 16px;white-space:nowrap}
  .bar b{font-size:19px;font-weight:800}.bar span{font-size:15px;opacity:.85}
  .mk{position:absolute;top:-40px;bottom:40px;border-left:2px dashed var(--muted)}
  .mk em{position:absolute;top:-6px;left:8px;font-style:normal;font-size:15px;font-weight:700;color:var(--fg);white-space:nowrap}
  .mk.r em{left:auto;right:8px}
  .axis{position:absolute;left:0;right:0;bottom:0;height:30px;border-top:1px solid var(--line)}
  .axis span{position:absolute;top:8px;transform:translateX(-50%);color:var(--muted);font-size:14px;white-space:nowrap}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="chart">
    <div class="mk" style="left:${x('2026-11-27')}"><em>${t.m1}</em></div>
    <div class="mk" style="left:${x('2026-12-25')};top:10px"><em style="top:-2px">${t.m2}</em></div>
    <div class="mk r" style="left:${x('2027-12-25')};border-color:var(--gold)"><em style="color:var(--gold)">${t.m3}</em></div>
    <div class="lane" style="top:40px"><div class="bar" style="left:${x('2026-11-27')};width:${w('2026-11-27', '2027-11-27')};background:var(--green);color:#0E1217"><b class="h">${t.r1}</b><span>${t.r1s}</span></div></div>
    <div class="lane" style="top:130px"><div class="bar" style="left:${x('2026-12-25')};width:${w('2026-12-25', '2027-11-27')};background:transparent;border:2px solid var(--gold);color:var(--gold)"><b class="h">${t.r2}</b><span style="color:var(--fg)">${t.r2s}</span></div></div>
    <div class="axis">${ticks}</div>
  </div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 75% 30%,#1c2a2a 0,var(--bg) 60%)}
  .box{position:absolute;left:120px;top:150px;width:330px;height:300px;background:#232a33;border:2px solid #34404d;border-radius:18px}
  .box:before{content:'';position:absolute;left:0;right:0;top:0;height:70px;background:#2b3440;border-radius:16px 16px 0 0;border-bottom:2px solid #34404d}
  .box i{position:absolute;left:150px;top:0;width:30px;height:70px;background:#3a4654}
  .lbl{position:absolute;left:40px;bottom:40px;width:170px;height:76px;background:#F4F1E8;border-radius:8px;padding:12px}
  .lbl div{height:8px;background:#9aa0a8;border-radius:4px;margin-bottom:9px}.lbl .bc{height:22px;background:repeating-linear-gradient(90deg,#2A2D33 0 3px,transparent 3px 6px)}
  .card{position:absolute;left:400px;top:330px;width:300px;height:180px;background:#2a313b;border:2px dashed #55616f;border-radius:14px;transform:rotate(-8deg);padding:22px;opacity:.75}
  .card div{height:10px;background:#55616f;border-radius:5px;margin-bottom:16px}
  .card:after{content:'';position:absolute;left:-20px;right:-20px;top:50%;height:6px;background:var(--muted);transform:rotate(-14deg);border-radius:3px}
  .rc{position:absolute;right:170px;top:70px;width:290px;height:470px;background:#F4F1E8;border-radius:10px 10px 0 0;padding:30px 26px;transform:rotate(4deg);box-shadow:0 20px 60px rgba(0,0,0,.45)}
  .rc:after{content:'';position:absolute;left:0;right:0;bottom:-14px;height:14px;background:linear-gradient(-45deg,transparent 7px,#F4F1E8 0) 0 0/14px 14px repeat-x,linear-gradient(45deg,transparent 7px,#F4F1E8 0) 0 0/14px 14px repeat-x}
  .ln{display:flex;justify-content:space-between;margin-bottom:16px}.ln b{height:10px;border-radius:5px;background:#b9bcc2}
  .ln.hl{background:rgba(30,184,133,.18);margin:0 -10px 16px;padding:8px 10px;border-radius:6px}.ln.hl b{background:#1EB885}
  .ok{position:absolute;right:120px;top:380px;width:120px;height:120px;border-radius:50%;background:var(--green);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 40px rgba(30,184,133,.4)}
  .ok svg{width:64px;height:64px}
  .logo{position:absolute;left:60px;top:50px;height:30px}
  </style><div class="c"><img class="logo" src="${LOGO}">
  <div class="box"><i></i><div class="lbl"><div style="width:70%"></div><div class="bc"></div></div></div>
  <div class="card"><div style="width:60%"></div><div></div><div style="width:80%"></div><div style="width:45%"></div></div>
  <div class="rc">
    <div class="ln"><b style="width:120px"></b><b style="width:50px"></b></div>
    <div class="ln"><b style="width:80px"></b></div>
    <div class="ln" style="margin-top:28px"><b style="width:140px"></b><b style="width:46px"></b></div>
    <div class="ln hl"><b style="width:120px"></b><b style="width:46px"></b></div>
    <div class="ln"><b style="width:150px"></b><b style="width:46px"></b></div>
    <div class="ln"><b style="width:100px"></b><b style="width:46px"></b></div>
    <div class="ln" style="margin-top:28px"><b style="width:70px"></b><b style="width:60px"></b></div>
    <div class="ln"><b style="width:90px"></b><b style="width:60px"></b></div>
  </div>
  <div class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="#0E1217" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
  </div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (html, w, h, file) => { const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(out, file) }); await p.close(); };
  await shot(cover(), 1200, 630, 'cover.png');
  for (const l of ['fr', 'en']) await shot(giftline(l), 1200, 675, `cadeau-garantie-${l}.png`);
  await b.close();
})();
