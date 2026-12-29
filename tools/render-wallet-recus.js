// Visuels de l'article recus-google-wallet. Usage: node render-wallet-recus.js <outDir>
// - cover() : couverture 1200×630 sans texte dépendant de la langue (téléphone avec des cartes génériques empilées,
//   reçu papier à côté dont une ligne est surlignée, et un bouclier « garantie » relié à cette ligne).
// - timeline(lang) : 1200×675, lignes de reçus réels sur un axe de vraies dates : barre dorée = délai de retour estimé
//   (achat → date limite), barre émeraude = garantie restante (date limite → fin), flèche quand la fin dépasse l'axe,
//   ligne pointillée « aujourd'hui ». Réutilisable pour toute comparaison « retour fini, garantie en cours ».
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
  const lines = [62, 45, 70, 52, 66, 40, 58].map((w, i) => `<div class="bar${i === 3 ? ' hl' : ''}" style="width:${w}%"></div>`).join('');
  const cards = [['#2b3340', 0], ['#23463b', 46], ['#3a3322', 92]].map(([c, t]) =>
    `<div class="cd" style="top:${120 + t}px;background:${c}"><i></i><s></s></div>`).join('');
  return `<style>${CSS}
  .c{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(circle at 30% 45%,#1c2a26 0,#14181F 62%)}
  .ph{position:absolute;left:150px;top:50px;width:290px;height:560px;border-radius:44px;background:#0f1217;border:8px solid #2a3039;box-shadow:0 30px 60px rgba(0,0,0,.5)}
  .ph:before{content:'';position:absolute;left:50%;top:14px;width:90px;height:22px;margin-left:-45px;border-radius:11px;background:#1b1f26}
  .cd{position:absolute;left:22px;right:22px;height:150px;border-radius:18px;border:2px solid rgba(255,255,255,.08);box-shadow:0 -6px 18px rgba(0,0,0,.35)}
  .cd i{position:absolute;left:20px;top:20px;width:44px;height:32px;border-radius:7px;background:rgba(255,255,255,.18)}
  .cd s{position:absolute;left:20px;bottom:22px;width:120px;height:12px;border-radius:6px;background:rgba(255,255,255,.14)}
  .slot{position:absolute;left:22px;right:22px;top:420px;height:96px;border-radius:16px;border:3px dashed #3a414c}
  .rc{position:absolute;left:560px;top:70px;width:330px;height:470px;background:#F4F1E8;border-radius:6px;padding:34px 30px;transform:rotate(4deg);box-shadow:0 30px 60px rgba(0,0,0,.45)}
  .rc:after{content:'';position:absolute;left:0;right:0;bottom:-14px;height:14px;background:linear-gradient(135deg,#F4F1E8 50%,transparent 50%) 0 0/20px 14px,linear-gradient(225deg,#F4F1E8 50%,transparent 50%) 10px 0/20px 14px}
  .bar{height:15px;background:#d9d5ca;border-radius:3px;margin-bottom:16px}
  .bar.hl{background:#F6B828;outline:6px solid rgba(246,184,40,.35)}
  .gr{position:absolute;left:0;right:0;bottom:34px;margin:0 30px;height:60px;border-radius:6px;background:#cfcabd}
  .ln{position:absolute;left:880px;top:268px;width:110px;height:6px;background:#1EB885;border-radius:3px;transform:rotate(-8deg);transform-origin:left center}
  .sh{position:absolute;left:985px;top:170px;width:150px;height:176px;background:#1EB885;clip-path:path('M75 0 L150 28 L150 90 C150 140 112 166 75 176 C38 166 0 140 0 90 L0 28 Z')}
  .ck{position:absolute;left:1028px;top:222px;width:64px;height:34px;border-left:14px solid #14181F;border-bottom:14px solid #14181F;transform:rotate(-45deg)}
  .logo{position:absolute;right:46px;bottom:34px;height:26px}
  </style><div class="c">
  <div class="ph">${cards}<div class="slot"></div></div>
  <div class="rc"><div class="bar" style="width:50%;height:20px"></div><div class="bar" style="width:32%;margin-bottom:30px"></div>${lines}
  <div class="bar" style="width:100%;margin-top:26px;height:20px"></div><div class="gr"></div></div>
  <div class="ln"></div><div class="sh"></div><div class="ck"></div>
  <img class="logo" src="${LOGO}"></div>`;
}

// Données : kit/receipts.json (date d'achat, returnDeadline, garantie associée). Fin null = « à vie ».
const ROWS = [
  { p: 'BALAI FEUILLES ACIER 65"', fr: 'Râteau à feuilles · BMR', en: 'Leaf rake · BMR', buy: '2026-04-18', ret: '2026-05-18', end: '2027-04-18' },
  { p: 'VERNIS FINI SAT.BASE EAU 472ML', fr: 'Vernis à bois · RONA+', en: 'Wood varnish · RONA+', buy: '2026-04-19', ret: '2026-07-18', end: '2041-04-19', far: { fr: '15 ans → avril 2041', en: '15 years → April 2041' } },
  { p: 'PANNEAU PR BASE PAVE NR 24X36', fr: 'Panneau pour pavé · RONA+', en: 'Paver base panel · RONA+', buy: '2026-04-19', ret: '2026-07-18', end: null, far: { fr: 'À vie (limitée)', en: 'Lifetime (limited)' } },
  { p: 'EQ.H.R RW 4P 21', fr: 'Gardien de but · Canadian Tire', en: 'Goalie set · Canadian Tire', buy: '2026-05-03', ret: '2026-08-01', end: '2027-05-03' },
  { p: 'CER ES 5QT', fr: 'Faitout T-fal 5 pintes · Walmart', en: 'T-fal 5-qt Dutch oven · Walmart', buy: '2026-05-26', ret: '2026-08-24', end: '2027-05-26' },
  { p: 'POT 14 VERT BOREAL GAVIN', fr: 'Pot à fleurs 14 po · RONA', en: '14-in planter · RONA', buy: '2026-05-31', ret: '2026-08-29', end: '2027-05-31' },
];
const T = {
  fr: { title: 'Des mois plus tard, le retour est fini, la garantie continue',
    lg: ['Délai de retour estimé', 'Garantie restante'], today: '29 déc. 2026',
    months: ['avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.', 'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin'],
    fmt: d => { const m = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']; const x = new Date(d + 'T12:00'); return `${x.getDate()} ${m[x.getMonth()]} ${x.getFullYear()}`; },
    src: 'Lignes de reçus réels (kit ReFound) · délais selon la politique générale de chaque magasin · garanties associées par ReFound · calculé le 29 décembre 2026' },
  en: { title: 'Months later, the return is over, the warranty is not',
    lg: ['Estimated return window', 'Warranty left'], today: 'Dec. 29, 2026',
    months: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    fmt: d => { const m = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.']; const x = new Date(d + 'T12:00'); return `${m[x.getMonth()]} ${x.getDate()}, ${x.getFullYear()}`; },
    src: 'Real receipt lines (ReFound kit) · windows per each store\'s general policy · warranties matched by ReFound · calculated December 29, 2026' },
};

function timeline(lang) {
  const t = T[lang];
  const A = Date.parse('2026-04-01'), B = Date.parse('2027-07-01');
  const X0 = 330, W = 820; // zone du graphique
  const x = d => X0 + (Date.parse(d) - A) / (B - A) * W;
  const ticks = t.months.map((m, i) => { const d = new Date(Date.UTC(2026, 3 + i, 1)).toISOString().slice(0, 10); return `<div class="tk" style="left:${x(d)}px"><span>${m}</span></div>`; }).join('')
    + `<div class="yr" style="left:${x('2027-01-01')}px">2027</div>`;
  const rows = ROWS.map((r, i) => {
    const top = 150 + i * 70;
    const endX = r.end && Date.parse(r.end) < B ? x(r.end) : X0 + W;
    const lab = r.far ? r.far[lang] : t.fmt(r.end);
    return `<div class="rl" style="top:${top}px"><div class="nm">${r[lang]}</div><div class="pr">${r.p.replace(/"/g, '&quot;')}</div></div>
    <div class="g" style="top:${top + 10}px;left:${x(r.buy)}px;width:${x(r.ret) - x(r.buy)}px"></div>
    <div class="e${r.far ? ' far' : ''}" style="top:${top + 10}px;left:${x(r.ret)}px;width:${endX - x(r.ret)}px"><span>${lab}</span></div>`;
  }).join('');
  return `<style>${CSS}
  .c{width:1200px;height:675px;position:relative;overflow:hidden;padding:44px 50px}
  .t{font-size:33px;font-weight:800;line-height:1.15}
  .lg{position:absolute;left:50px;top:100px;display:flex;gap:28px;font-size:18px;color:#8491A4}
  .lg b{display:inline-block;width:26px;height:14px;border-radius:4px;margin-right:9px;vertical-align:-1px}
  .rl{position:absolute;left:50px;width:270px}
  .nm{font-size:18px;font-weight:700;white-space:nowrap}.pr{font-size:13px;color:#8491A4;font-family:monospace;margin-top:3px;white-space:nowrap}
  .g,.e{position:absolute;height:30px;border-radius:6px}
  .g{background:#F6B828}
  .e{background:#1EB885;opacity:.92}
  .e span{position:absolute;right:10px;top:5px;font-size:15px;font-weight:700;color:#14181F;white-space:nowrap}
  .e.far{border-radius:6px 0 0 6px}
  .e.far:after{content:'';position:absolute;right:-16px;top:-5px;border-left:16px solid #1EB885;border-top:20px solid transparent;border-bottom:20px solid transparent}
  .tk{position:absolute;top:572px;height:10px;border-left:1px solid #3a414c}
  .tk span{position:absolute;left:3px;top:10px;font-size:13px;color:#8491A4}
  .yr{position:absolute;top:600px;font-size:13px;color:#8491A4;font-weight:700}
  .ax{position:absolute;left:${X0}px;top:572px;width:${W}px;height:1px;background:#3a414c}
  .td{position:absolute;left:${x('2026-12-29')}px;top:136px;height:436px;border-left:3px dashed #F0F2F5;opacity:.8}
  .tdl{position:absolute;left:${x('2026-12-29') - 60}px;top:118px;width:120px;text-align:center;font-size:15px;font-weight:700}
  .src{position:absolute;left:50px;bottom:22px;font-size:13px;color:#8491A4;width:860px}
  .logo{position:absolute;right:50px;bottom:22px;height:22px}
  </style><div class="c"><div class="t h">${t.title}</div>
  <div class="lg"><span><b style="background:#F6B828"></b>${t.lg[0]}</span><span><b style="background:#1EB885"></b>${t.lg[1]}</span></div>
  ${rows}<div class="ax"></div>${ticks}
  <div class="td"></div><div class="tdl">${t.today}</div>
  <div class="src">${t.src}</div><img class="logo" src="${LOGO}"></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(); const pg = await br.newPage();
  const shot = async (html, w, h, f) => { await pg.setViewportSize({ width: w, height: h }); await pg.setContent(html); await pg.evaluate(() => document.fonts.ready); await pg.screenshot({ path: path.join(out, f) }); };
  await shot(cover(), 1200, 630, 'cover.png');
  await shot(timeline('fr'), 1200, 675, 'garantie-fr.png');
  await shot(timeline('en'), 1200, 675, 'garantie-en.png');
  await br.close(); console.log('done');
})();
