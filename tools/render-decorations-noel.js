// Visuels de posts/retour-decorations-noel. Usage: node render-decorations-noel.js <outDir>
// Gabarit : afterSale() — un même achat (ex. lumières achetées en solde après Noël) sur un axe de vraies dates :
// une barre par protection (retour en doré, garantie en émeraude), une ligne sans barre quand la règle n'est pas publiée
// (texte en pointillé), une ligne verticale repère (ex. le jour où l'on ressort les décorations). Étiquette placée
// à l'intérieur de la barre quand elle finit à plus de 80 % de l'axe.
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
.wrap{width:1200px;height:675px;padding:46px 64px 36px;display:flex;flex-direction:column}
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:18px}
h1{font-size:38px;line-height:1.1;margin-top:10px;font-weight:800}
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:14px;margin-top:auto}
.foot p{color:var(--muted);font-size:14px;max-width:960px}.foot img{height:22px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

const day = s => Date.parse(s + 'T12:00:00Z') / 864e5;
// rows = [label, sub, fromISO, toISO|null, endLabel, kind('ret'|'war'|'none')]; marker = [ISO, label]
function afterSale(t) {
  const [a0, a1] = t.axis.map(day); const span = a1 - a0; const x = s => (day(s) - a0) / span * 100;
  const rows = t.rows.map(([lab, sub, f, to, el, kind]) => {
    let inner;
    if (kind === 'none') inner = `<div class="none">${el}</div>`;
    else {
      const inside = x(to) > 80;
      inner = `<div class="bar ${kind}" style="left:${x(f)}%;width:${x(to) - x(f)}%"></div>
      <span class="h val ${inside ? 'in' : ''}" style="${inside ? `right:calc(${100 - x(to)}% + 8px)` : `left:calc(${x(to)}% + 10px)`}">${el}</span>`;
    }
    return `<div class="row"><div><div class="a">${lab}</div><div class="b">${sub}</div></div><div class="track">${inner}</div></div>`;
  }).join('');
  return `<style>${CSS}
  .legend{display:flex;gap:26px;margin-top:12px;font-size:15px;color:var(--muted);flex-wrap:wrap}.legend i{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:8px;vertical-align:-2px}
  .rows{margin-top:30px;display:grid;gap:9px;position:relative}
  .row{display:grid;grid-template-columns:290px 1fr;gap:20px;align-items:center;position:relative;z-index:1}
  .a{font-weight:700;font-size:18px}.b{color:var(--muted);font-size:14px;margin-top:2px}
  .track{height:40px;background:rgba(29,34,42,.55);border:1px solid var(--line);border-radius:10px;position:relative}
  .bar{position:absolute;top:6px;bottom:6px;border-radius:6px}.bar.ret{background:var(--gold)}.bar.war{background:var(--green)}
  .val{position:absolute;top:50%;transform:translateY(-50%);font-weight:800;font-size:15px;white-space:nowrap;background:#0E1217;padding:2px 8px;border-radius:6px;z-index:2}
  .val.in{background:rgba(14,18,23,.85)}
  .none{position:absolute;inset:5px 6px;border:2px dashed var(--muted);border-radius:6px;display:flex;align-items:center;padding-left:14px;color:var(--fg);font-weight:700;font-size:15px}
  .grid{display:grid;grid-template-columns:290px 1fr;gap:20px;position:absolute;inset:-10px 0;pointer-events:none;z-index:0}
  .mk{position:absolute;top:0;bottom:0;border-left:2px dashed #F05F5F}
  .mk span{position:absolute;top:-24px;right:6px;color:#F05F5F;font-weight:700;font-size:14px;white-space:nowrap}
  .axis{display:grid;grid-template-columns:290px 1fr;gap:20px;color:var(--muted);font-size:14px;margin-top:12px}
  .axis div:last-child{position:relative;height:18px}.axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
  .dash{border-left:2px dashed #F05F5F;border-radius:0;width:2px!important}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="legend"><span><i style="background:var(--gold)"></i>${t.lr}</span><span><i style="background:var(--green)"></i>${t.lw}</span><span><i class="dash"></i>${t.lm}</span></div>
  <div class="rows"><div class="grid"><div></div><div style="position:relative"><div class="mk" style="left:${x(t.marker[0])}%"><span>${t.marker[1]}</span></div></div></div>${rows}</div>
  <div class="axis"><div></div><div>${t.ticks.map(([s, l]) => `<span style="left:${x(s)}%">${l}</span>`).join('')}</div></div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const AX = ['2026-12-10', '2028-01-15'], B = '2026-12-26';
const C = {
  fr: { eyebrow: 'Lumières achetées en solde le 26 décembre 2026', title: 'Quand vous les ressortirez, que restera-t-il?',
    lr: 'Retour possible', lw: 'Garantie (si la fiche du produit l’indique)', lm: 'Novembre 2027 : on ressort les lumières',
    rows: [['Home Depot', 'Décorations de fêtes · 30 jours', B, '2027-01-25', '25 janv.', 'ret'],
      ['Walmart', 'Délai général · 90 jours', B, '2027-03-26', '26 mars', 'ret'],
      ['RONA', 'Articles des Fêtes', B, null, 'Aucun retour : vente finale après Noël', 'none'],
      ['IKEA', 'Article ouvert · 90 jours', B, '2027-03-26', '26 mars', 'ret'],
      ['IKEA', 'Neuf et non ouvert · 365 jours', B, '2027-12-26', '26 déc. 2027', 'ret'],
      ['Canadian Tire', 'Articles de Noël', B, null, 'Aucun retour à partir du 18 décembre', 'none'],
      ['Garantie d’un an', 'Ex. Canadian Tire, selon la fiche', B, '2027-12-26', '26 déc. 2027', 'war']],
    axis: AX, marker: ['2027-11-15', 'Nov. 2027'],
    ticks: [['2027-01-01', 'janv. 2027'], ['2027-04-01', 'avr.'], ['2027-07-01', 'juill.'], ['2027-10-01', 'oct.'], ['2028-01-01', 'janv. 2028']],
    src: 'Calcul ReFound d’après les politiques officielles de Home Depot, Walmart, RONA, IKEA et Canadian Tire · vérifié le 26 décembre 2026 · à l’échelle' },
  en: { eyebrow: 'Lights bought on sale December 26, 2026', title: 'When you unpack them, what will be left?',
    lr: 'Return accepted', lw: 'Warranty (if the product page lists one)', lm: 'November 2027: lights come out',
    rows: [['Home Depot', 'Holiday décor · 30 days', B, '2027-01-25', 'Jan 25', 'ret'],
      ['Walmart', 'General window · 90 days', B, '2027-03-26', 'Mar 26', 'ret'],
      ['RONA', 'Holiday items', B, null, 'No returns: final sale after Christmas', 'none'],
      ['IKEA', 'Opened · 90 days', B, '2027-03-26', 'Mar 26', 'ret'],
      ['IKEA', 'New and unopened · 365 days', B, '2027-12-26', 'Dec 26, 2027', 'ret'],
      ['Canadian Tire', 'Christmas items', B, null, 'No returns from December 18', 'none'],
      ['One-year warranty', 'E.g. Canadian Tire, per product page', B, '2027-12-26', 'Dec 26, 2027', 'war']],
    axis: AX, marker: ['2027-11-15', 'Nov 2027'],
    ticks: [['2027-01-01', 'Jan 2027'], ['2027-04-01', 'Apr'], ['2027-07-01', 'Jul'], ['2027-10-01', 'Oct'], ['2028-01-01', 'Jan 2028']],
    src: 'ReFound calculation based on Home Depot, Walmart, RONA, IKEA and Canadian Tire official policies · checked December 26, 2026 · to scale' }
};

// Couverture sans texte dépendant de la langue : guirlande lumineuse + reçu dont la moitié inférieure (la règle) est surlignée
function cover() {
  const bulbs = Array.from({ length: 9 }, (_, i) => {
    const xx = 70 + i * 62, yy = 92 + Math.sin(i / 8 * Math.PI) * 70; const c = ['#F6B828', '#1EB885', '#F05F5F', '#7FA8FF'][i % 4];
    return `<div class="bulb" style="left:${xx}px;top:${yy}px;background:${c};box-shadow:0 0 34px 8px ${c}55"></div>`;
  }).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(700px 420px at 30% 30%, rgba(246,184,40,.12), transparent 70%), var(--bg)}
  .wire{position:absolute;left:40px;top:30px;width:620px;height:220px}
  .bulb{position:absolute;width:30px;height:44px;border-radius:50% 50% 45% 45%;transform:translate(-50%,0)}
  .bulb:before{content:'';position:absolute;left:8px;top:-12px;width:14px;height:14px;background:#3A414C;border-radius:3px}
  .logo{position:absolute;left:72px;bottom:70px;height:34px}
  .chips{position:absolute;left:72px;bottom:140px;display:flex;gap:12px}
  .chip{border:2px solid var(--line);background:var(--card);border-radius:999px;padding:8px 20px;font-weight:800;font-size:28px}
  .r{position:absolute;right:110px;top:56px;width:330px;background:#F4F1E8;color:#2A2D33;border-radius:6px;padding:24px 24px 26px;transform:rotate(5deg);font-family:ui-monospace,Menlo,monospace;font-size:17px;box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .r .l{display:grid;grid-template-columns:1fr auto;gap:10px;margin:8px 0}
  .r s{display:block;height:12px;background:#D9D4C7;border-radius:3px;text-decoration:none}
  .r hr{border:0;border-top:2px dashed #B9B5AA;margin:14px 0}
  .r .pol{border:3px solid var(--gold);background:rgba(246,184,40,.16);border-radius:6px;padding:10px 12px;display:grid;gap:7px;margin-top:6px}
  .r .pol s{background:#B9AE8F;height:9px}
  .tag{position:absolute;right:58px;top:430px;width:64px;height:64px;border-radius:50%;background:var(--gold);color:#14181F;font-family:'Funnel Display';font-weight:800;font-size:36px;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px rgba(0,0,0,.4)}
  </style><div class="c">
  <svg class="wire" viewBox="0 0 620 220"><path d="M10 60 Q 310 240 610 60" fill="none" stroke="#3A414C" stroke-width="4"/></svg>${bulbs}
  <div class="chips"><div class="chip h" style="color:var(--gold)">30</div><div class="chip h" style="color:var(--green)">90</div><div class="chip h">365</div></div>
  <img class="logo" src="${LOGO}">
  <div class="r">
  <div class="l"><s style="width:150px"></s><s style="width:50px"></s></div>
  <div class="l"><s style="width:120px"></s><s style="width:50px"></s></div>
  <div class="l"><s style="width:170px"></s><s style="width:50px"></s></div>
  <hr><div class="l"><span>26/12/26</span><span>★</span></div><hr>
  <div class="pol"><s style="width:92%"></s><s style="width:80%"></s><s style="width:88%"></s><s style="width:60%"></s></div></div>
  <div class="tag">?</div></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const jobs = [['cover.png', cover(), 630]];
  for (const l of ['fr', 'en']) jobs.push([`apres-les-fetes-${l}.png`, afterSale(C[l]), 675]);
  const b = await chromium.launch();
  for (const [name, html, h] of jobs) {
    const p = await b.newPage({ viewport: { width: 1200, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
