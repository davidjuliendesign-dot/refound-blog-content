// Visuels de l'article recus-reclamation-assurance-habitation. Usage: node render-assurance-habitation.js <outDir>
// dates() : dates() de render-achat-en-ligne.js, adapté pour un exemple calculé de sinistre (vol le 2 janvier 2027),
//           avec une colonne « date » qui accepte aussi un délai sans date fixe (ex. « dossier complet + 60 j »).
// cover() : couverture sans texte dépendant de la langue (maison, reçu qui brûle à l'intérieur, copie nette hors de la maison).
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
.eyebrow{color:var(--green);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:16px}
.foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:auto}
.foot p{color:var(--muted);font-size:14px;max-width:940px}.foot img{height:22px}`;
const LOGO = `data:image/png;base64,${b64('assets/logo-refound-light.png')}`;

function dates(lang) {
  const t = lang === 'fr' ? {
    eyebrow: 'Exemple calculé · vol dans un cabanon le 2 janvier 2027', title: 'Après le sinistre : les délais à surveiller',
    items: [['2 janv. 2027', 'Jour 0', 'Avisez l’assureur le plus rapidement possible, même si vous n’êtes pas certain d’être couvert', 'var(--gold)'],
      ['≈ 30 jours', 'Habituellement', 'Preuve de sinistre (liste des biens et leur valeur) à remplir et retourner ; votre police précise le délai et son point de départ', 'var(--gold)'],
      ['+ 60 jours', 'Au Québec', 'L’assureur doit payer dans les 60 jours après avoir été informé du sinistre ou avoir obtenu les renseignements et documents demandés', '#5FD3AE'],
      ['2 avr. 2027', '90 jours', 'Délai le plus court pour présenter une réclamation, selon l’ACFC (de 90 jours à 12 mois selon la police)', 'var(--green)'],
      ['2 janv. 2028', '12 mois', 'Délai le plus long cité par l’ACFC. Votre police fixe le vrai délai : vérifiez-le', 'var(--green)']],
    src: 'Exemple calculé · Sources : ACFC (Gouvernement du Canada), Bureau d’assurance du Canada (page en anglais), Éducaloi · vérifié le 4 décembre 2026'
  } : {
    eyebrow: 'Calculated example · shed break-in on January 2, 2027', title: 'After the loss: the time limits to watch',
    items: [['Jan 2, 2027', 'Day 0', 'Notify your insurer as soon as possible, even if you are not sure you are covered', 'var(--gold)'],
      ['≈ 30 days', 'Typically', 'Proof of loss (list of items and their value) to complete and return; your policy sets the time limit and when it starts', 'var(--gold)'],
      ['+ 60 days', 'In Quebec', 'The insurer must pay within 60 days of being notified of the loss or of getting the information and documents it asked for', '#5FD3AE'],
      ['Apr 2, 2027', '90 days', 'Shortest time limit to submit a claim, per the FCAC (90 days to 12 months depending on the policy)', 'var(--green)'],
      ['Jan 2, 2028', '12 months', 'Longest time limit cited by the FCAC. Your policy sets the real limit: check it', 'var(--green)']],
    src: 'Calculated example · Sources: FCAC (Government of Canada), Insurance Bureau of Canada, Éducaloi · checked December 4, 2026'
  };
  const items = t.items.map(([d, k, x, c]) => `<div class="it"><div class="dot" style="background:${c}"></div>
    <div class="date h" style="color:${c}">${d}</div><div class="k">${k}</div><div class="x">${x}</div></div>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:675px;padding:44px 64px 34px;display:flex;flex-direction:column}
  h1{font-size:40px;line-height:1.1;margin-top:10px;font-weight:800}
  .list{margin-top:30px;position:relative;display:grid;gap:20px}
  .list:before{content:'';position:absolute;left:9px;top:14px;bottom:14px;width:2px;background:var(--line)}
  .it{display:grid;grid-template-columns:20px 230px 130px 1fr;gap:20px;align-items:center;position:relative}
  .dot{width:20px;height:20px;border-radius:50%;border:4px solid var(--bg);box-shadow:0 0 0 2px var(--line);position:relative;z-index:1}
  .date{font-size:26px;font-weight:800;white-space:nowrap}.k{font-weight:700;font-size:18px}.x{color:var(--muted);font-size:17px;line-height:1.35}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="list">${items}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

function cover() {
  const lines = (x, y, n, c) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * 22}" width="${[120, 90, 140, 70, 110, 100][i % 6]}" height="9" rx="4" fill="${c}"/>`).join('');
  return `<style>${CSS}
  .wrap{width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(700px 420px at 72% 50%, rgba(30,184,133,.16), transparent 70%), var(--bg)}
  .logo{position:absolute;left:72px;top:60px;height:34px}
  svg{position:absolute;left:0;top:0}
  </style><div class="wrap"><img class="logo" src="${LOGO}">
  <svg width="1200" height="630" viewBox="0 0 1200 630">
    <!-- maison -->
    <path d="M150 300 360 150 570 300" fill="none" stroke="#3A414C" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="190" y="290" width="340" height="250" rx="10" fill="#1D222A" stroke="#3A414C" stroke-width="4"/>
    <rect x="235" y="330" width="250" height="180" rx="8" fill="#232932"/>
    <!-- reçu papier à l'intérieur, bord brûlé -->
    <g transform="rotate(-6 360 420)">
      <path d="M290 345 h140 v150 l-14 -10 -12 12 -16 -14 -14 12 -18 -12 -14 14 -16 -12 -14 12 -22 -16Z" fill="#E9E3D3" opacity=".55"/>
      ${lines(305, 365, 5, '#B9B5AA')}
      <path d="M290 455 q30 -30 60 -6 q24 -26 52 -4 q16 -14 28 -2 v52 h-140Z" fill="#14181F" opacity=".9"/>
    </g>
    <!-- flammes -->
    <path d="M300 510 q-6 -40 22 -64 q-4 26 14 34 q2 -34 26 -52 q-2 30 18 46 q8 -22 26 -26 q-12 30 4 62Z" fill="var(--gold)" opacity=".9"/>
    <path d="M330 510 q0 -24 14 -36 q2 16 12 20 q4 -18 16 -24 q-4 22 8 40Z" fill="#FF8A3D" opacity=".9"/>
    <!-- flèche vers la copie -->
    <path d="M600 400 C 680 400 700 320 780 320" fill="none" stroke="var(--green)" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>
    <path d="M770 302 800 320 770 338Z" fill="var(--green)"/>
    <!-- téléphone avec copie nette -->
    <rect x="830" y="150" width="230" height="400" rx="34" fill="#1D222A" stroke="#3A414C" stroke-width="5"/>
    <rect x="852" y="190" width="186" height="320" rx="14" fill="#232932"/>
    <rect x="874" y="214" width="142" height="200" rx="6" fill="#F4F1E8"/>
    ${lines(890, 236, 6, '#8E8A80')}
    <rect x="890" y="370" width="110" height="12" rx="3" fill="#2A2D33"/>
    <circle cx="945" cy="460" r="30" fill="var(--green)"/>
    <path d="M931 460 l10 10 20 -22" fill="none" stroke="#0E1217" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </svg></div>`;
}

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const jobs = [['cover.png', cover(), 1200, 630], ['delais-sinistre-fr.png', dates('fr'), 1200, 675], ['delais-sinistre-en.png', dates('en'), 1200, 675]];
  for (const [name, html, w, h] of jobs) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, name) }); await p.close();
  }
  await b.close();
})();
