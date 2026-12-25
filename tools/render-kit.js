// Visuels tirés de kit/receipts.json (vrais reçus nettoyés). Usage: node render-kit.js <slug-article> <outDir>
// Gabarit réutilisable : flow() — « ligne imprimée → produit identifié (avec sa photo) → garantie ou date limite ».
//  - Les lignes et produits viennent tels quels de kit/receipts.json (index d'articles choisis dans JOBS).
//  - Photo produit : champ `imageFile` (nom exact du fichier dans kit/images/) ; sans imageFile, pas de photo.
//    Les URL distantes ne sont jamais chargées (l'hôte des images n'est pas joignable depuis la routine).
//  - Règles de kit/README.md : jamais de code-barres, numéro de transaction, chiffres de carte, adresse de rue.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = __dirname; const ROOT = path.join(S, '..');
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
const KIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'kit/receipts.json'), 'utf8')).receipts;
const esc = s => String(s).replace(/\\u0026/g, '&').replace(/&#039;/g, '’').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/ /g, ' ');

function photo(it) {
  if (!it.imageFile) return null; // nom exact du fichier dans kit/images/
  const f = path.join(ROOT, 'kit/images', it.imageFile);
  if (!fs.existsSync(f)) return null;
  const ext = path.extname(f).slice(1).replace('jpg', 'jpeg');
  return `data:image/${ext};base64,${fs.readFileSync(f).toString('base64')}`;
}

// t: {eyebrow, title, head:[left, right], rows:[{printed, name, badge, sub, color}], src}
function flow(t) {
  const withPhotos = t.rows.some(r => r.photo);
  const cols = withPhotos ? '340px 28px 64px 1fr 28px 240px' : '330px 34px 1fr 34px 260px';
  const rows = t.rows.map(r => `<div class="row" style="grid-template-columns:${cols}">
    <div class="pr">${esc(r.printed)}</div><div class="ar">→</div>
    ${withPhotos ? `<div class="ph">${r.photo ? `<img src="${r.photo}">` : ''}</div>` : ''}
    <div class="nm">${esc(r.name)}</div><div class="ar">→</div>
    <div class="bd" style="border-color:${r.color};color:${r.color}"><b class="h">${esc(r.badge)}</b><span>${esc(r.sub)}</span></div></div>`).join('');
  return `<style>${CSS}
  .head{display:flex;justify-content:space-between;margin-top:16px;color:var(--muted);font-size:15px}
  .head b{color:var(--fg)}.head .g b{color:var(--gold)}
  .rows{margin-top:12px;display:grid;gap:8px}
  .row{display:grid;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 16px;min-height:58px}
  .pr{font-family:ui-monospace,Menlo,monospace;font-weight:700;font-size:15px;background:#F4F1E8;color:#2A2D33;border-radius:6px;padding:8px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ar{color:var(--green);font-size:24px;text-align:center}
  .ph{width:64px;height:48px;background:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden}.ph img{max-width:100%;max-height:100%}.ph:empty{background:transparent;border:1px dashed var(--line)}
  .nm{font-weight:700;font-size:17px;line-height:1.25}
  .bd{border:2px solid;border-radius:10px;padding:6px 12px;display:flex;flex-direction:column;line-height:1.2}
  .bd b{font-size:19px;font-weight:800}.bd span{font-size:13px;color:var(--muted)}
  </style><div class="wrap"><div class="eyebrow">${t.eyebrow}</div><h1 class="h">${t.title}</h1>
  <div class="head"><span>${t.head[0]}</span><span>${t.head[1]}</span></div>
  <div class="rows">${rows}</div>
  <div class="foot"><p>${t.src}</p><img src="${LOGO}"></div></div>`;
}

const item = (slug, i) => { const r = KIT.find(x => x.slug === slug); return r.items[i]; };
const row = (slug, i, badge, sub, color) => { const it = item(slug, i); return { printed: it.printed, name: it.name, badge, sub, color, photo: photo(it) }; };

const nf = (r, name) => Object.assign(r, { name }); // ligne non enrichie : on l'affiche comme telle
const JOBS = {
  // Argent CT retiré au retour : badge = Argent CT gagné sur la ligne (calculé avant taxes), au taux de base 0,4 % et à 4 % (Mastercard Triangle).
  'argent-canadian-tire-retour': {
    file: 'recu-reel', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Un reçu réel Canadian Tire · acheté le 3 mai 2026 · 17 lignes', title: 'L’Argent CT retiré si vous retournez chaque article',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>Argent CT retiré au retour</b>', 'Taux de base 0,4 % · Mastercard Triangle 4 %'],
      rows: [row('canadian-tire', 15, '0,24 $ · 2,40 $', '59,99 $ avant taxes', 'var(--gold)'),
        row('canadian-tire', 14, '0,04 $ · 0,39 $', '9,79 $ avant taxes', 'var(--gold)'),
        row('canadian-tire', 0, '0,06 $ · 0,60 $', '14,99 $ avant taxes', 'var(--gold)'),
        row('canadian-tire', 13, '0,05 $ · 0,48 $', '11,99 $ avant taxes', 'var(--gold)'),
        Object.assign(row('canadian-tire', 0, 'Retour', 'jusqu’au 1er août 2026', 'var(--green)'), { printed: 'Tout le reçu', name: '90 jours après l’achat, estimation de l’app', photo: null })],
      src: 'Calcul ReFound : prix avant taxes × taux, arrondi au cent, sans prime · reçu réel numérisé avec ReFound · règles Triangle consultées le 5 déc. 2026' }),
    en: () => ({ eyebrow: 'A real Canadian Tire receipt · bought May 3, 2026 · 17 lines', title: 'The CT Money taken back if you return each item',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>CT Money removed on return</b>', 'Base rate 0.4% · Triangle Mastercard 4%'],
      rows: [Object.assign(row('canadian-tire', 15, '$0.24 · $2.40', '$59.99 before tax', 'var(--gold)'), { name: 'Road Warrior street hockey goalie pads, glove and blocker, youth, right-handed, 21 in.' }),
        Object.assign(row('canadian-tire', 14, '$0.04 · $0.39', '$9.79 before tax', 'var(--gold)'), { name: 'Urnex liquid coffee maker descaler, 414 mL' }),
        Object.assign(row('canadian-tire', 0, '$0.06 · $0.60', '$14.99 before tax', 'var(--gold)'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' }),
        Object.assign(row('canadian-tire', 13, '$0.05 · $0.48', '$11.99 before tax', 'var(--gold)'), { name: 'Mastercraft mini wire wheel brushes, 3-pack' }),
        Object.assign(row('canadian-tire', 0, 'Return', 'until August 1, 2026', 'var(--green)'), { printed: 'Whole receipt', name: '90 days after purchase, the app’s estimate', photo: null })],
      src: 'ReFound calculation: pre-tax price × rate, rounded to the cent, no bonus · real receipt scanned with ReFound (names translated) · Triangle terms checked Dec. 5, 2026' }) },
  'politique-retour-joe-fresh': {
    file: 'recu-reel', slug: 'maxi',
    fr: () => ({ eyebrow: 'Un reçu réel Maxi & Cie · acheté le 2 octobre 2026 · 44 lignes', title: 'Deux vêtements perdus dans une facture d’épicerie',
      head: ['<b>Ligne imprimée</b> → <b>ce que ReFound en a tiré</b> → <b>à retenir</b>', 'Retour estimé : <span class="g"><b>1er novembre 2026</b></span>'],
      rows: [nf(row('maxi', 39, '29,00 $', 'ni marque, ni taille, ni couleur', 'var(--gold)'), 'Non identifié : la ligne reste telle quelle'),
        nf(row('maxi', 40, '16,94 $', 'ni marque, ni taille, ni couleur', 'var(--gold)'), 'Non identifié : la ligne reste telle quelle'),
        row('maxi', 28, 'Épicerie', 'identifié, avec sa photo', 'var(--muted)'),
        Object.assign(row('maxi', 0, 'Retour', 'jusqu’au 1er novembre 2026', 'var(--green)'), { printed: 'Tout le reçu', name: '30 jours après l’achat, estimation de l’app', photo: null })],
      src: 'Données : reçu réel Maxi & Cie (Gatineau) numérisé avec ReFound · l’app estime la date limite selon la politique générale du marchand ; elle ne tient pas compte de la prolongation des Fêtes de Joe Fresh' }),
    en: () => ({ eyebrow: 'A real Maxi & Cie receipt · bought October 2, 2026 · 44 lines', title: 'Two pieces of clothing lost in a grocery receipt',
      head: ['<b>Printed line</b> → <b>what ReFound got from it</b> → <b>what to note</b>', 'Estimated return deadline: <span class="g"><b>November 1, 2026</b></span>'],
      rows: [nf(row('maxi', 39, '$29.00', 'no brand, size or colour', 'var(--gold)'), 'Not identified: the line stays as printed'),
        nf(row('maxi', 40, '$16.94', 'no brand, size or colour', 'var(--gold)'), 'Not identified: the line stays as printed'),
        row('maxi', 28, 'Grocery', 'identified, with its photo', 'var(--muted)'),
        Object.assign(row('maxi', 0, 'Return', 'until November 1, 2026', 'var(--green)'), { printed: 'Whole receipt', name: '30 days after purchase, the app’s estimate', photo: null })],
      src: 'Data: real Maxi & Cie receipt (Gatineau) scanned with ReFound · the app estimates the deadline from the merchant’s general policy; it does not include Joe Fresh’s holiday extension' }) },
  'politique-retour-bmr': {
    file: 'recu-reel', slug: 'bmr',
    fr: () => ({ eyebrow: 'Un reçu réel BMR · acheté le 18 avril 2026', title: 'Le reçu dit « BALAI FEUILLES ». L’app a trouvé une garantie d’un an.',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie</b>', 'Retour estimé : <span class="g"><b>18 mai 2026</b></span>'],
      rows: [row('bmr', 0, '1 an', 'fabricant · fin 18 avril 2027', 'var(--green)'), row('bmr', 4, 'Aucune', 'garantie indiquée', 'var(--muted)'),
        nf(row('bmr', 2, 'Aucune', 'garantie indiquée', 'var(--muted)'), 'Non identifié : la ligne reste telle quelle'), row('bmr', 0, 'Retour', 'jusqu’au 18 mai 2026', 'var(--gold)')].map((r, i) => i === 3 ? Object.assign(r, { printed: 'Tout le reçu', name: '30 jours après l’achat, estimation de l’app', photo: null }) : r),
      src: 'Données : reçu réel BMR (Laval) numérisé avec ReFound · garantie quand l’information est disponible, conditions du fabricant · la date limite réelle dépend du magasin BMR' }),
    en: () => ({ eyebrow: 'A real BMR receipt · bought April 18, 2026', title: 'The receipt says “BALAI FEUILLES”. The app found a 1-year warranty.',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty</b>', 'Estimated return deadline: <span class="g"><b>May 18, 2026</b></span>'],
      rows: [row('bmr', 0, '1 year', 'manufacturer · ends Apr. 18, 2027', 'var(--green)'), row('bmr', 4, 'None', 'no warranty listed', 'var(--muted)'),
        nf(row('bmr', 2, 'None', 'no warranty listed', 'var(--muted)'), 'Not identified: the line stays as printed'), row('bmr', 0, 'Return', 'until May 18, 2026', 'var(--gold)')].map((r, i) => i === 3 ? Object.assign(r, { printed: 'Whole receipt', name: '30 days after purchase, the app’s estimate', photo: null }) : r),
      src: 'Data: real BMR receipt (Laval) scanned with ReFound · warranty when the information is available, manufacturer terms apply · the actual deadline depends on the BMR store' }) },
  'politique-retour-rona': {
    file: 'recu-reel', slug: 'rona-plus',
    fr: () => ({ eyebrow: 'Un reçu réel RONA+ · acheté le 19 avril 2026', title: 'Retour : 90 jours. Garantie : jusqu’à « à vie ».',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie affichée</b>', 'Retour estimé : <span class="g"><b>18 juillet 2026</b></span>'],
      rows: [row('rona-plus', 7, 'À vie', 'garantie du fabricant', 'var(--green)'), row('rona-plus', 3, '15 ans', 'limitée · fin 19 avril 2041', 'var(--green)'),
        row('rona-plus', 9, '5 ans', 'fabricant · fin 19 avril 2031', '#5FD3AE'), row('rona-plus', 5, '1 an', 'limitée · fin 19 avril 2027', '#7FA8FF'), row('rona-plus', 0, 'Aucune', 'garantie indiquée', 'var(--muted)')],
      src: 'Données : reçu réel RONA+ numérisé avec ReFound (garanties quand l’information est disponible ; conditions du fabricant) · dates de fin calculées à partir de l’achat' }),
    en: () => ({ eyebrow: 'A real RONA+ receipt · bought April 19, 2026', title: 'Return: 90 days. Warranty: up to “lifetime”.',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty shown</b>', 'Estimated return deadline: <span class="g"><b>July 18, 2026</b></span>'],
      rows: [row('rona-plus', 7, 'Lifetime', 'manufacturer warranty', 'var(--green)'), row('rona-plus', 3, '15 years', 'limited · ends Apr. 19, 2041', 'var(--green)'),
        row('rona-plus', 9, '5 years', 'manufacturer · ends Apr. 19, 2031', '#5FD3AE'), row('rona-plus', 5, '1 year', 'limited · ends Apr. 19, 2027', '#7FA8FF'), row('rona-plus', 0, 'None', 'no warranty listed', 'var(--muted)')],
      src: 'Data: real RONA+ receipt scanned with ReFound (warranties when the information is available; manufacturer terms apply) · end dates calculated from the purchase' }) },
  'politique-retour-dollarama': {
    file: 'recu-reel', slug: 'dollarama',
    fr: () => ({ eyebrow: 'Un reçu réel Dollarama · acheté le 18 août 2026', title: 'Le reçu dit « JEU A PECHE ». Il ne dit rien d’autre.',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie</b>', 'Défaut à signaler avant le : <span class="g"><b>17 septembre 2026</b></span>'],
      rows: [row('dollarama', 12, 'Aucune', 'garantie indiquée', 'var(--muted)'), row('dollarama', 5, 'Aucune', 'garantie indiquée', 'var(--muted)'),
        row('dollarama', 8, 'Aucune', 'garantie indiquée', 'var(--muted)'), row('dollarama', 13, 'Aucune', 'garantie indiquée', 'var(--muted)'), row('dollarama', 6, 'Aucune', 'garantie indiquée', 'var(--muted)')],
      src: 'Données : reçu réel Dollarama numérisé avec ReFound · 17 septembre = 30 jours après l’achat, délai de Dollarama pour signaler un produit défectueux ou endommagé (dollarama.com, vérifié le 19 novembre 2026)' }),
    en: () => ({ eyebrow: 'A real Dollarama receipt · bought August 18, 2026', title: 'The receipt says “JEU A PECHE”. Nothing more.',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty</b>', 'Report a defect by: <span class="g"><b>September 17, 2026</b></span>'],
      rows: [row('dollarama', 12, 'None', 'no warranty listed', 'var(--muted)'), row('dollarama', 5, 'None', 'no warranty listed', 'var(--muted)'),
        row('dollarama', 8, 'None', 'no warranty listed', 'var(--muted)'), row('dollarama', 13, 'None', 'no warranty listed', 'var(--muted)'), row('dollarama', 6, 'None', 'no warranty listed', 'var(--muted)')],
      src: 'Data: real Dollarama receipt scanned with ReFound · September 17 = 30 days after purchase, Dollarama’s window to report a defective or damaged product (dollarama.com, checked November 19, 2026)' }) },
  'politique-retour-reitmans': {
    file: 'recu-reel', slug: 'reitmans',
    fr: () => ({ eyebrow: 'Un reçu réel Reitmans · acheté le 16 septembre 2026 · 4 vêtements', title: 'Deux lignes « T-Shirts ». Une seule peut être rapportée.',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>retour</b>', 'Retour estimé : <span class="g"><b>16 octobre 2026</b></span>'],
      rows: [row('reitmans', 0, 'Vente finale', '14,97 $ : prix en ,97', 'var(--gold)'), row('reitmans', 1, '30 jours', '14,99 $ · retournable', 'var(--green)'),
        row('reitmans', 2, '30 jours', '14,99 $ · retournable', 'var(--green)'), row('reitmans', 3, '30 jours', '34,99 $ · retournable', 'var(--green)')],
      src: 'Données : reçu réel Reitmans (Gatineau) numérisé avec ReFound · vente finale selon la politique Reitmans (achat en magasin, prix se terminant par ,97 $), vérifiée le 23 novembre 2026 · l’app estime 30 jours et ne connaît pas cette règle' }),
    en: () => ({ eyebrow: 'A real Reitmans receipt · bought September 16, 2026 · 4 items', title: 'Two “T-Shirts” lines. Only one can go back.',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>return</b>', 'Estimated return deadline: <span class="g"><b>October 16, 2026</b></span>'],
      rows: [row('reitmans', 0, 'Final sale', '$14.97: price ends in .97', 'var(--gold)'), row('reitmans', 1, '30 days', '$14.99 · returnable', 'var(--green)'),
        row('reitmans', 2, '30 days', '$14.99 · returnable', 'var(--green)'), row('reitmans', 3, '30 days', '$34.99 · returnable', 'var(--green)')],
      src: 'Data: real Reitmans receipt (Gatineau) scanned with ReFound; product names as listed in French by the merchant · final sale under Reitmans’ policy (in-store purchase, price ending in $.97), checked November 23, 2026 · the app estimates 30 days and does not know this rule' }) },
  'politique-retour-walmart': {
    file: 'recu-reel', slug: 'walmart',
    fr: () => ({ eyebrow: 'Un reçu réel Walmart · acheté le 26 mai 2026', title: 'Le retour finit en août. La garantie, l’an prochain.',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie affichée</b>', 'Retour estimé : <span class="g"><b>24 août 2026</b></span>'],
      rows: [row('walmart', 1, '1 an', 'fabricant · fin 26 mai 2027', 'var(--green)'), row('walmart', 2, '1 an', 'fabricant · fin 26 mai 2027', 'var(--green)'),
        row('walmart', 4, '1 an', 'fabricant · fin 26 mai 2027', 'var(--green)'), row('walmart', 6, 'Retour', 'jusqu’au 24 août 2026', 'var(--gold)')],
      src: 'Données : reçu réel Walmart numérisé avec ReFound (garanties quand l’information est disponible ; conditions du fabricant) · date limite selon la politique générale de 90 jours' }),
    en: () => ({ eyebrow: 'A real Walmart receipt · bought May 26, 2026', title: 'The return ends in August. The warranty, next year.',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty shown</b>', 'Estimated return deadline: <span class="g"><b>August 24, 2026</b></span>'],
      rows: [row('walmart', 1, '1 year', 'manufacturer · ends May 26, 2027', 'var(--green)'), row('walmart', 2, '1 year', 'manufacturer · ends May 26, 2027', 'var(--green)'),
        row('walmart', 4, '1 year', 'manufacturer · ends May 26, 2027', 'var(--green)'), row('walmart', 6, 'Return', 'until August 24, 2026', 'var(--gold)')],
      src: 'Data: real Walmart receipt scanned with ReFound (warranties when the information is available; manufacturer terms apply) · deadline from the general 90-day policy' }) },
  // Épicerie : quelles lignes d'un reçu Maxi la garantie fraîcheur couvrirait (catégories publiées le 15 oct. 2026).
  'retour-epicerie-quebec': {
    file: 'recu-reel', slug: 'maxi',
    fr: () => ({ eyebrow: 'Un reçu réel Maxi & Cie · 44 lignes · acheté le 2 octobre 2026', title: 'Sur la même facture, des règles différentes selon la ligne',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie fraîcheur Maxi</b>', 'Retour estimé par l’app : <span class="g"><b>1er novembre 2026</b></span>'],
      rows: [row('maxi', 20, '7 jours', 'légume frais : visé', 'var(--green)'),
        row('maxi', 28, 'Exclu', 'si surgelée (« SURG »)', 'var(--gold)'),
        row('maxi', 11, 'Non visé', 'produit laitier', 'var(--muted)'),
        row('maxi', 8, 'Non visé', 'épicerie', 'var(--muted)'),
        Object.assign(row('maxi', 0, '30 jours', 'jusqu’au 1er novembre 2026', 'var(--muted)'), { printed: 'Tout le reçu', name: 'Estimation générale de l’app, pas la garantie fraîcheur', photo: null })],
      src: 'Données : reçu réel Maxi & Cie (Gatineau) numérisé avec ReFound · catégories de la garantie fraîcheur Maxi, en vigueur depuis le 15 octobre 2026, soit après cet achat (Narcity, Les Maisons, Canadian Grocer, vérifié le 27 novembre 2026)' }),
    en: () => ({ eyebrow: 'A real Maxi & Cie receipt · 44 lines · bought October 2, 2026', title: 'One receipt, different rules for each line',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>Maxi freshness guarantee</b>', 'App’s estimated return deadline: <span class="g"><b>November 1, 2026</b></span>'],
      rows: [Object.assign(row('maxi', 20, '7 days', 'fresh vegetable: covered', 'var(--green)'), { name: 'Cucumber - Farmer’s Market' }),
        row('maxi', 28, 'Excluded', 'if frozen (“SURG”)', 'var(--gold)'),
        Object.assign(row('maxi', 11, 'Not covered', 'dairy product', 'var(--muted)'), { name: 'Laiterie de l’Outaouais (2% milk)' }),
        row('maxi', 8, 'Not covered', 'pantry item', 'var(--muted)'),
        Object.assign(row('maxi', 0, '30 days', 'until November 1, 2026', 'var(--muted)'), { printed: 'Whole receipt', name: 'The app’s general estimate, not the freshness guarantee', photo: null })],
      src: 'Data: real Maxi & Cie receipt (Gatineau) scanned with ReFound · categories of Maxi’s freshness guarantee, in effect since October 15, 2026, i.e. after this purchase (Narcity, Les Maisons, Canadian Grocer, checked November 27, 2026)' }) },
  // Princess Auto : pas de garantie dans le kit ; badge = prix payé (sert à juger la « durée raisonnable » de la garantie légale).
  'retour-article-en-solde': {
    file: 'recu-reel', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Un reçu réel Canadian Tire · acheté le 3 mai 2026 · 17 lignes', title: 'Le reçu prouve la date et le prix. Pas le produit ni la garantie.',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie</b>', 'Retour estimé : <span class="g"><b>1er août 2026</b></span>'],
      rows: [row('canadian-tire', 11, '1 an', 'fabricant · 24,99 $', 'var(--green)'), row('canadian-tire', 15, '1 an', 'fabricant · 59,99 $', 'var(--green)'),
        row('canadian-tire', 0, 'Fabricant', 'voir les détails · 14,99 $', 'var(--green)'),
        Object.assign(row('canadian-tire', 0, 'Retour', 'jusqu’au 1er août 2026', 'var(--gold)'), { printed: 'Tout le reçu', name: '90 jours après l’achat, estimation de l’app', photo: null })],
      src: 'Données : reçu réel Canadian Tire numérisé avec ReFound · garantie quand l’information est disponible, conditions du fabricant · délai de retour général de 90 jours (canadiantire.ca, vérifié le 25 novembre 2026)' }),
    en: () => ({ eyebrow: 'A real Canadian Tire receipt · bought May 3, 2026 · 17 lines', title: 'The receipt proves the date and price. Not the product or the warranty.',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty</b>', 'Estimated return deadline: <span class="g"><b>August 1, 2026</b></span>'],
      rows: [Object.assign(row('canadian-tire', 11, '1 year', 'manufacturer · $24.99', 'var(--green)'), { name: 'Energizer MAX AA alkaline batteries, 24-pack' }),
        Object.assign(row('canadian-tire', 15, '1 year', 'manufacturer · $59.99', 'var(--green)'), { name: 'Road Warrior street hockey goalie pads, glove and blocker, youth, right-handed, 21 in.' }),
        Object.assign(row('canadian-tire', 0, 'Manufacturer', 'see details · $14.99', 'var(--green)'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' }),
        Object.assign(row('canadian-tire', 0, 'Return', 'until August 1, 2026', 'var(--gold)'), { printed: 'Whole receipt', name: '90 days after purchase, the app’s estimate', photo: null })],
      src: 'Data: real Canadian Tire receipt scanned with ReFound; product names translated from the merchant’s French pages · warranty when the information is available, manufacturer terms apply · general 90-day return window (canadiantire.ca, checked November 25, 2026)' }) },
  'photo-recu-preuve-achat': {
    file: 'ligne-vs-produit', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Un reçu réel Canadian Tire · acheté le 3 mai 2026 · 17 lignes', title: 'La photo garde la ligne imprimée. Elle ne dit ni le produit ni la garantie.',
      head: ['<b>Ce que montre la photo</b> → <b>produit identifié par ReFound</b> → <b>garantie</b>', 'Retour estimé : <span class="g"><b>1er août 2026</b></span>'],
      rows: [row('canadian-tire', 11, '1 an', 'fabricant · 24,99 $', 'var(--green)'),
        row('canadian-tire', 0, 'Fabricant', 'garantie spéciale, voir le magasin', 'var(--green)'),
        row('canadian-tire', 6, 'Aucune', 'pas de garantie du fabricant', 'var(--muted)'),
        Object.assign(row('canadian-tire', 0, 'Retour', 'jusqu’au 1er août 2026', 'var(--gold)'), { printed: 'Tout le reçu', name: '90 jours après l’achat, estimation de l’app', photo: null })],
      src: 'Données : reçu réel Canadian Tire numérisé avec ReFound · garantie quand l’information est disponible, conditions du fabricant et du magasin · délai de retour général de 90 jours (canadiantire.ca, vérifié le 30 novembre 2026)' }),
    en: () => ({ eyebrow: 'A real Canadian Tire receipt · bought May 3, 2026 · 17 lines', title: 'The photo keeps the printed line. It doesn’t say the product or the warranty.',
      head: ['<b>What the photo shows</b> → <b>product identified by ReFound</b> → <b>warranty</b>', 'Estimated return deadline: <span class="g"><b>August 1, 2026</b></span>'],
      rows: [Object.assign(row('canadian-tire', 11, '1 year', 'manufacturer · $24.99', 'var(--green)'), { name: 'Energizer MAX AA alkaline batteries, 24-pack' }),
        Object.assign(row('canadian-tire', 0, 'Manufacturer', 'special warranty, ask the store', 'var(--green)'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' }),
        Object.assign(row('canadian-tire', 6, 'None', 'no manufacturer warranty', 'var(--muted)'), { name: 'Bennett heavy-duty plastic drop cloth, 10 x 25 ft, white' }),
        Object.assign(row('canadian-tire', 0, 'Return', 'until August 1, 2026', 'var(--gold)'), { printed: 'Whole receipt', name: '90 days after purchase, the app’s estimate', photo: null })],
      src: 'Data: real Canadian Tire receipt scanned with ReFound; product names translated from the merchant’s French pages · warranty when the information is available, manufacturer and store terms apply · general 90-day return window (canadiantire.ca, checked November 30, 2026)' }) },
  'politique-retour-princess-auto': {
    file: 'recu-reel', slug: 'princess-auto',
    fr: () => ({ eyebrow: 'Un reçu réel Princess Auto · acheté le 14 septembre 2025 · 9 lignes', title: '« BOX AMMO » : ce n’est pas une boîte de munitions',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>prix payé</b>', 'Magasin de Kanata (Ontario)'],
      rows: [row('princess-auto', 0, '17,99 $', 'caisse, pas des munitions', 'var(--gold)'), row('princess-auto', 5, '4,49 $', 'Powerfist', 'var(--green)'),
        row('princess-auto', 6, '19,99 $', 'Pro.Point', 'var(--green)'), row('princess-auto', 3, '9,99 $', 'identifié', 'var(--green)'),
        nf(row('princess-auto', 1, '4,44 $', 'ligne non identifiée', 'var(--muted)'), 'Non identifiée : la ligne reste la seule description')],
      src: 'Données : reçu réel Princess Auto numérisé avec ReFound, noms des fiches françaises du marchand · ventes de munitions définitives selon la FAQ Princess Auto, vérifiée le 24 novembre 2026 · le prix payé compte pour la garantie légale (OPC)' }),
    en: () => ({ eyebrow: 'A real Princess Auto receipt · bought September 14, 2025 · 9 lines', title: '“BOX AMMO”: it’s not a box of ammunition',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>price paid</b>', 'Store in Kanata, Ontario'],
      rows: [Object.assign(row('princess-auto', 0, '$17.99', 'a crate, not ammo', 'var(--gold)'), { name: 'Large poly ammo/utility storage crate' }),
        Object.assign(row('princess-auto', 5, '$4.49', 'Powerfist', 'var(--green)'), { name: 'Hand-held salt/seed spreader' }),
        Object.assign(row('princess-auto', 6, '$19.99', 'Pro.Point', 'var(--green)'), { name: 'Dripless caulking gun' }),
        Object.assign(row('princess-auto', 3, '$9.99', 'identified', 'var(--green)'), { name: 'Stretch wrap, 5 in x 1,000 ft' }),
        nf(row('princess-auto', 1, '$4.44', 'line not identified', 'var(--muted)'), 'Not identified: the line is the only description')],
      src: 'Data: real Princess Auto receipt scanned with ReFound; product names translated from the merchant’s French pages · ammunition sales are final per the Princess Auto FAQ, checked November 24, 2026 · price paid matters for Quebec’s legal warranty (OPC)' }) }
  ,
  'retourner-article-ouvert': {
    file: 'recu-reel', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Un reçu réel Canadian Tire · acheté le 3 mai 2026 · 17 lignes', title: 'Boîte ouverte et article défectueux : la garantie prend le relais',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie trouvée</b>', 'Ce que le reçu ne dit pas'],
      rows: [row('canadian-tire', 15, '1 an', 'fabricant · 59,99 $', 'var(--green)'),
        row('canadian-tire', 13, '1 an', 'fabricant · 11,99 $', 'var(--green)'),
        row('canadian-tire', 7, 'Spéciale', 'à demander en magasin', 'var(--green)'),
        Object.assign(row('canadian-tire', 0, 'Retour', 'jusqu’au 1er août 2026', 'var(--gold)'), { printed: 'Tout le reçu', name: '90 jours après l’achat, estimation de l’app (article non ouvert)', photo: null })],
      src: 'Données : reçu réel Canadian Tire numérisé avec ReFound · garantie quand l’information est disponible, les conditions du fabricant et du magasin font foi · délai général de 90 jours, articles non ouverts (canadiantire.ca, vérifié le 1er décembre 2026)' }),
    en: () => ({ eyebrow: 'A real Canadian Tire receipt · bought May 3, 2026 · 17 lines', title: 'Box opened, item defective: the warranty takes over',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty found</b>', 'What the receipt doesn’t say'],
      rows: [Object.assign(row('canadian-tire', 15, '1 year', 'manufacturer · $59.99', 'var(--green)'), { name: 'Road Warrior street hockey goalie pads, glove and blocker, youth, right-handed, 21 in.' }),
        Object.assign(row('canadian-tire', 13, '1 year', 'manufacturer · $11.99', 'var(--green)'), { name: 'Mastercraft mini wire wheel brushes, 3-pack' }),
        Object.assign(row('canadian-tire', 7, 'Special', 'ask the store', 'var(--green)'), { name: 'Mag-Torch odorized butane lighter refill, 160 g' }),
        Object.assign(row('canadian-tire', 0, 'Return', 'until August 1, 2026', 'var(--gold)'), { printed: 'Whole receipt', name: '90 days after purchase, the app’s estimate (unopened items)', photo: null })],
      src: 'Data: real Canadian Tire receipt scanned with ReFound; product names translated from the merchant’s French pages · warranty when the information is available, manufacturer and store terms apply · general 90-day window for unopened items (canadiantire.ca, checked December 1, 2026)' }) },
  // Deux reçus réels (RONA+ et Canadian Tire) dans un même visuel : « à vie », « à vie limitée », « 1 an » d'une marque d'outils.
  'garantie-a-vie': {
    file: 'recu-reel', slug: 'rona-plus',
    fr: () => ({ eyebrow: 'Deux reçus réels · RONA+ (19 avril 2026) et Canadian Tire (3 mai 2026)', title: '« À vie » sur la fiche du produit, rien sur le reçu',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie affichée</b>', 'Retour RONA+ estimé : <span class="g"><b>18 juillet 2026</b></span>'],
      rows: [row('rona-plus', 6, 'À vie', 'fabricant · 8,83 $', 'var(--green)'),
        Object.assign(row('rona-plus', 19, 'À vie limitée', 'fabricant · 58,68 $', '#5FD3AE'), { name: 'Panneau pour base de pavé Brock, polypropylène noir, 24 x 36 po (3)' }),
        row('canadian-tire', 13, '1 an', 'fabricant · 11,99 $', '#7FA8FF'),
        Object.assign(row('rona-plus', 0, 'Retour', 'jusqu’au 18 juillet 2026', 'var(--gold)'), { printed: 'Reçu RONA+', name: '90 jours après l’achat, estimation de l’app ; ensuite, seules les garanties restent', photo: null })],
      src: 'Données : reçus réels RONA+ et Canadian Tire numérisés avec ReFound · garantie quand l’information est disponible ; les conditions du fabricant font foi · délai général de 90 jours de RONA' }),
    en: () => ({ eyebrow: 'Two real receipts · RONA+ (April 19, 2026) and Canadian Tire (May 3, 2026)', title: '“Lifetime” on the product page, nothing on the receipt',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty listed</b>', 'Estimated RONA+ return deadline: <span class="g"><b>July 18, 2026</b></span>'],
      rows: [Object.assign(row('rona-plus', 6, 'Lifetime', 'manufacturer · $8.83', 'var(--green)'), { name: 'DAP Silicone Plus white kitchen and bath sealant, 319 mL' }),
        Object.assign(row('rona-plus', 19, 'Limited lifetime', 'manufacturer · $58.68', '#5FD3AE'), { name: 'Brock black polypropylene paver base panel, 24 x 36 in. (3)' }),
        Object.assign(row('canadian-tire', 13, '1 year', 'manufacturer · $11.99', '#7FA8FF'), { name: 'Mastercraft mini wire wheel brushes, 3-pack' }),
        Object.assign(row('rona-plus', 0, 'Return', 'until July 18, 2026', 'var(--gold)'), { printed: 'RONA+ receipt', name: '90 days after purchase, the app’s estimate; after that, only warranties remain', photo: null })],
      src: 'Data: real RONA+ and Canadian Tire receipts scanned with ReFound; product names translated from the merchants’ French pages · warranty when the information is available; manufacturer terms apply · RONA’s general 90-day window' }) }
  ,
  // Assurance habitation : ce qu'un expert en sinistre peut vérifier (produit, prix, date) à partir de 3 reçus réels.
  'recus-reclamation-assurance-habitation': {
    file: 'recu-reel', slug: 'walmart',
    fr: () => ({ eyebrow: 'Trois reçus réels · Canadian Tire, Sports Experts et Walmart · mai 2026', title: 'Ce qu’un expert en sinistre lit sur vos reçus',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>prix payé et date</b>', 'Le reçu seul : des abréviations'],
      rows: [row('canadian-tire', 15, '59,99 $', 'Canadian Tire · 3 mai 2026', 'var(--green)'),
        Object.assign(row('sports-experts', 0, '62,50 $', 'Sports Experts · 16 mai 2026', 'var(--green)'), { name: 'Nike Mercurial Vapor 16 Academy, chaussures de soccer pour terrain synthétique, adulte' }),
        row('walmart', 2, '34,97 $', 'Walmart · 26 mai 2026', 'var(--green)'),
        row('walmart', 1, '12,97 $', 'Walmart · 26 mai 2026', 'var(--green)'),
        Object.assign(row('walmart', 0, '357,91 $', 'reçu Walmart, taxes incluses', 'var(--gold)'), { printed: 'Tout le reçu', name: '40 lignes abrégées sur un seul reçu de caisse', photo: null })],
      src: 'Données : reçus réels numérisés avec ReFound (produit identifié quand l’information est disponible) · les preuves exigées dépendent de votre police et de votre assureur' }),
    en: () => ({ eyebrow: 'Three real receipts · Canadian Tire, Sports Experts and Walmart · May 2026', title: 'What a claims adjuster can read on your receipts',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>price paid and date</b>', 'The receipt alone: abbreviations'],
      rows: [Object.assign(row('canadian-tire', 15, '$59.99', 'Canadian Tire · May 3, 2026', 'var(--green)'), { name: 'Road Warrior street hockey goalie pads, glove and blocker, youth, right-handed, 21 in.' }),
        Object.assign(row('sports-experts', 0, '$62.50', 'Sports Experts · May 16, 2026', 'var(--green)'), { name: 'Nike Mercurial Vapor 16 Academy adult turf soccer shoes' }),
        Object.assign(row('walmart', 2, '$34.97', 'Walmart · May 26, 2026', 'var(--green)'), { name: 'T-fal Ceramic Essential 5-quart jumbo cooker' }),
        Object.assign(row('walmart', 1, '$12.97', 'Walmart · May 26, 2026', 'var(--green)'), { name: 'Mainstays 12 in. ceramic-coated aluminum non-stick frying pan' }),
        Object.assign(row('walmart', 0, '$357.91', 'Walmart receipt, taxes included', 'var(--gold)'), { printed: 'Whole receipt', name: '40 abbreviated lines on a single till receipt', photo: null })],
      src: 'Data: real receipts scanned with ReFound (product identified when the information is available); product names translated from the merchants’ French pages · the proof required depends on your policy and insurer' }) }
  ,
  // Enregistrer un produit pour la garantie : la ligne imprimée ne donne pas toujours la marque ni le modèle demandés par le fabricant.
  'enregistrer-produit-garantie': {
    file: 'recu-reel', slug: 'walmart',
    fr: () => ({ eyebrow: 'Trois reçus réels · Walmart, RONA+ et Bureau en Gros', title: 'La ligne du reçu ne dit pas toujours la marque ni le modèle',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie affichée</b>', 'Badge : garantie et prix payé'],
      rows: [Object.assign(row('walmart', 2, '1 an', 'fabricant · 34,97 $', 'var(--green)'), { name: 'T-fal Céramique Essential, faitout jumbo de 5 pintes' }),
        Object.assign(row('walmart', 4, '1 an', 'fabricant · 17,97 $', 'var(--green)'), { name: 'Bouteille inox Minecraft 13,5 oz, Zak Designs' }),
        row('rona-plus', 3, '15 ans', 'limitée, fabricant · 18,53 $', '#5FD3AE'),
        Object.assign(row('bureau-en-gros', 16, '2 ans', 'fabricant, estimée · 16,99 $', '#7FA8FF'), { name: 'LEGO Creator 3-en-1, l’araignée (31114)' })],
      src: 'Données : reçus réels numérisés avec ReFound · garantie quand l’information est disponible ; les conditions du fabricant font foi' }),
    en: () => ({ eyebrow: 'Three real receipts · Walmart, RONA+ and Staples', title: 'The receipt line doesn’t always show the brand or model',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty shown</b>', 'Badge: warranty and price paid'],
      rows: [Object.assign(row('walmart', 2, '1 year', 'manufacturer · $34.97', 'var(--green)'), { name: 'T-fal Ceramic Essential 5-quart jumbo cooker' }),
        Object.assign(row('walmart', 4, '1 year', 'manufacturer · $17.97', 'var(--green)'), { name: 'Zak Designs Minecraft stainless steel bottle, 13.5 oz' }),
        Object.assign(row('rona-plus', 3, '15 years', 'limited, manufacturer · $18.53', '#5FD3AE'), { name: 'Saman water-based interior wood varnish, clear, satin, 472 mL' }),
        row('bureau-en-gros', 16, '2 years', 'manufacturer, estimated · $16.99', '#7FA8FF')],
      src: 'Data: real receipts scanned with ReFound; some product names translated from the merchants’ French pages · warranty when the information is available; the manufacturer’s terms apply' }) }
  ,
  // Jouet brisé : quatre reçus réels (Canadian Tire, Bureau en Gros, Dollarama, Decathlon), ligne de jouet → produit → garantie affichée.
  'jouet-brise-retour-garantie': {
    file: 'recus-jouets', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Quatre reçus réels · Canadian Tire, Bureau en Gros, Dollarama, Decathlon', title: 'Ce que le reçu dit d’un jouet, et ce que l’app a trouvé',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie affichée</b>', 'Badge : garantie et prix payé'],
      rows: [row('canadian-tire', 15, '1 an', 'fabricant · 59,99 $', 'var(--green)'),
        row('canadian-tire', 0, 'Spéciale', 'détails en magasin · 14,99 $', '#5FD3AE'),
        row('bureau-en-gros', 16, '2 ans', 'fabricant, estimée · 16,99 $', '#7FA8FF'),
        row('dollarama', 12, 'Aucune', 'indiquée · 3,00 $', 'var(--muted)'),
        Object.assign(row('decathlon', 6, 'Aucune', 'indiquée · 30,00 $', 'var(--muted)'), { printed: 'ILS LEARN100 JR CAKTUS' })],
      src: 'Données : reçus réels numérisés avec ReFound · garantie quand l’information est disponible ; les conditions du fabricant ou du magasin font foi' }),
    en: () => ({ eyebrow: 'Four real receipts · Canadian Tire, Staples, Dollarama, Decathlon', title: 'What the receipt says about a toy, and what the app found',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty shown</b>', 'Badge: warranty and price paid'],
      rows: [Object.assign(row('canadian-tire', 15, '1 year', 'manufacturer · $59.99', 'var(--green)'), { name: 'Road Warrior street hockey goalie pads, glove and blocker, youth, right-handed, 21 in.' }),
        Object.assign(row('canadian-tire', 0, 'Special', 'details in store · $14.99', '#5FD3AE'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' }),
        row('bureau-en-gros', 16, '2 years', 'manufacturer, estimated · $16.99', '#7FA8FF'),
        row('dollarama', 12, 'None', 'listed · $3.00', 'var(--muted)'),
        Object.assign(row('decathlon', 6, 'None', 'listed · $30.00', 'var(--muted)'), { printed: 'ILS LEARN100 JR CAKTUS', name: 'Learn 100 kids’ inline skates' })],
      src: 'Data: real receipts scanned with ReFound; some product names translated from the merchants’ French pages · warranty when the information is available; the manufacturer’s or store’s terms apply' }) },
  // Encore sous garantie? Quatre reçus réels : garantie trouvée par ReFound et date de fin calculée depuis la date d'achat, comparée au 11 décembre 2026.
  'article-encore-sous-garantie': {
    file: 'encore-couvert', slug: 'walmart',
    fr: () => ({ eyebrow: 'Quatre reçus réels · Walmart, Bureau en Gros, RONA+, Canadian Tire', title: 'Encore sous garantie le 11 décembre 2026?',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie et date de fin</b>', 'Badge : couvert ou non à cette date'],
      rows: [Object.assign(row('walmart', 2, 'Oui', '1 an · jusqu’au 26 mai 2027', 'var(--green)'), { name: 'T-fal Céramique Essential, faitout jumbo de 5 pintes' }),
        Object.assign(row('bureau-en-gros', 16, 'Oui', '2 ans, estimée · jusqu’au 19 juin 2027', 'var(--green)'), { name: 'LEGO Creator 3-en-1, l’araignée (31114)' }),
        Object.assign(row('bureau-en-gros', 14, 'Non', '1 an, estimée · jusqu’au 19 juin 2026', 'var(--muted)'), { name: 'Stylet à pointe fine OtterBox' }),
        row('rona-plus', 12, 'Non', '90 jours · jusqu’au 18 juillet 2026', 'var(--muted)'),
        row('canadian-tire', 0, '?', 'garantie spéciale · détails en magasin', 'var(--gold)')],
      src: 'Données : reçus réels numérisés avec ReFound ; date de fin = date d’achat + durée affichée · garantie quand l’information est disponible ; les conditions du fabricant ou du magasin font foi' }),
    en: () => ({ eyebrow: 'Four real receipts · Walmart, Staples, RONA+, Canadian Tire', title: 'Still under warranty on December 11, 2026?',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty and end date</b>', 'Badge: covered or not on that date'],
      rows: [Object.assign(row('walmart', 2, 'Yes', '1 year · until May 26, 2027', 'var(--green)'), { name: 'T-fal Ceramic Essential 5-quart jumbo cooker' }),
        row('bureau-en-gros', 16, 'Yes', '2 years, estimated · until June 19, 2027', 'var(--green)'),
        Object.assign(row('bureau-en-gros', 14, 'No', '1 year, estimated · until June 19, 2026', 'var(--muted)'), { name: 'OtterBox fine point stylus' }),
        Object.assign(row('rona-plus', 12, 'No', '90 days · until July 18, 2026', 'var(--muted)'), { name: 'VALU+ BBQ grill cleaner and degreaser spray, 950 mL' }),
        Object.assign(row('canadian-tire', 0, '?', 'special warranty · details in store', 'var(--gold)'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' })],
      src: 'Data: real receipts scanned with ReFound; some product names translated from the merchants’ French pages; end date = purchase date + warranty shown · the manufacturer’s or store’s terms apply' }) },
  'retour-decorations-noel': {
    file: 'garanties-recu', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Un reçu réel · Canadian Tire', title: 'Même reçu, quatre réponses différentes sur la garantie',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie affichée</b>', 'Badge : garantie et prix payé'],
      rows: [row('canadian-tire', 11, '1 an', 'si aucune autre indiquée · 24,99 $', 'var(--green)'),
        row('canadian-tire', 0, 'Spéciale', 'détails en magasin · 14,99 $', '#5FD3AE'),
        row('canadian-tire', 6, 'Aucune', 'garantie du fabricant · 22,99 $', 'var(--muted)'),
        nf(row('canadian-tire', 2, '?', 'ligne non identifiée · 19,98 $', 'var(--gold)'), 'Produit non identifié : la ligne reste telle quelle')],
      src: 'Données : reçu réel numérisé avec ReFound · garantie quand l’information est disponible ; les conditions du fabricant ou du magasin font foi' }),
    en: () => ({ eyebrow: 'A real receipt · Canadian Tire', title: 'Same receipt, four different warranty answers',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty shown</b>', 'Badge: warranty and price paid'],
      rows: [Object.assign(row('canadian-tire', 11, '1 year', 'if no other is listed · $24.99', 'var(--green)'), { name: 'Energizer MAX AA alkaline batteries, 24-pack' }),
        Object.assign(row('canadian-tire', 0, 'Special', 'details in store · $14.99', '#5FD3AE'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' }),
        Object.assign(row('canadian-tire', 6, 'None', 'manufacturer warranty · $22.99', 'var(--muted)'), { name: 'Bennett heavy-duty plastic drop cloth, 10 x 25 ft, white' }),
        nf(row('canadian-tire', 2, '?', 'unidentified line · $19.98', 'var(--gold)'), 'Product not identified: the line stays as printed')],
      src: 'Data: real receipt scanned with ReFound; product names translated from the merchant’s French pages · warranty when the information is available; the manufacturer’s or store’s terms apply' }) },
  // Scanner de documents vs app de reçus : ce que la copie montre (ligne imprimée) et ce qu'il faut savoir pour un retour ou une garantie. Cinq lignes de quatre reçus réels.
  'scanner-recus-scanner-documents': {
    file: 'copie-vs-reponses', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Quatre reçus réels · Home Depot, Walmart, RONA+, Canadian Tire', title: 'La copie montre la ligne, pas le délai ni la garantie',
      head: ['<b>Ce que montre la copie</b> → <b>produit identifié par ReFound</b> → <b>ce qu’il faut savoir</b>', 'Aucune garantie n’est imprimée sur ces reçus'],
      rows: [row('home-depot', 3, 'Retour', '90 jours · jusqu’au 13 déc. 2026', 'var(--gold)'),
        row('walmart', 2, '1 an', 'fabricant · jusqu’au 26 mai 2027', 'var(--green)'),
        row('rona-plus', 3, '15 ans', 'garantie limitée du fabricant', 'var(--green)'),
        row('rona-plus', 6, 'À vie', 'garantie du fabricant', 'var(--green)'),
        Object.assign(row('canadian-tire', 15, '1 an', 'fabricant · jusqu’au 3 mai 2027', 'var(--green)'), { name: 'Jambières, gant et bloqueur de gardien Road Warrior, 21 po' })],
      src: 'Reçus réels numérisés avec ReFound · délai estimé selon la politique générale du magasin · garantie quand l’information est disponible ; conditions du fabricant ou du magasin' }),
    en: () => ({ eyebrow: 'Four real receipts · Home Depot, Walmart, RONA+, Canadian Tire', title: 'The copy shows the line, not the deadline or the warranty',
      head: ['<b>What the copy shows</b> → <b>product identified by ReFound</b> → <b>what you need to know</b>', 'None of these receipts prints a warranty'],
      rows: [row('home-depot', 3, 'Return', '90 days · until Dec. 13, 2026', 'var(--gold)'),
        Object.assign(row('walmart', 2, '1 year', 'manufacturer · until May 26, 2027', 'var(--green)'), { name: 'T-fal Ceramic Essential 5-quart jumbo cooker' }),
        Object.assign(row('rona-plus', 3, '15 years', 'limited manufacturer warranty', 'var(--green)'), { name: 'Saman water-based interior wood varnish, clear, satin, 472 mL' }),
        Object.assign(row('rona-plus', 6, 'Lifetime', 'manufacturer warranty', 'var(--green)'), { name: 'DAP Silicone Plus white kitchen and bath caulk, 319 mL' }),
        Object.assign(row('canadian-tire', 15, '1 year', 'manufacturer · until May 3, 2027', 'var(--green)'), { name: 'Road Warrior goalie pads, glove and blocker, 21 in.' })],
      src: 'Real receipts scanned with ReFound; some names translated · deadline estimated from the store’s general policy · warranty when the information is available; manufacturer or store terms apply' }) },
  // Comprendre son reçu : cinq types de lignes abrégées (mots coupés, un seul mot, nom de gamme, code du magasin, ligne qui n'est pas un produit), cinq reçus réels.
  'comprendre-recu-lignes-abregees': {
    file: 'types-lignes', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Cinq reçus réels · Canadian Tire, Reitmans, IKEA, Home Depot, Maxi & Cie', title: 'Cinq lignes réelles, cinq façons d’abréger un achat',
      head: ['<b>Ligne imprimée</b> → <b>ce que ReFound en a tiré</b> → <b>type de ligne</b>', 'Le reçu n’explique aucune abréviation'],
      rows: [row('canadian-tire', 0, 'Mots coupés', 'chaque mot réduit à 2 ou 3 lettres', 'var(--gold)'),
        row('reitmans', 2, 'Un seul mot', 'le rayon, pas l’article', 'var(--gold)'),
        Object.assign(row('ikea', 4, 'Nom de gamme', 'suivi d’anglais abrégé', 'var(--gold)'), { name: 'KALAS Bol, multicolore' }),
        Object.assign(row('home-depot', 3, 'Sigles', 'aucun mot « rouleau »', 'var(--gold)'), { name: 'Monture de rouleau à peinture de 18 po, dégagement rapide' }),
        Object.assign(row('maxi', 6, 'Pas un produit', 'imprimée sous la boisson consignée', 'var(--muted)'), { name: 'Consigne : montant remboursé quand on rapporte le contenant', photo: null })],
      src: 'Données : reçus réels numérisés avec ReFound (nom du produit associé par l’app ; un nom traduit de l’anglais) · consigne : Règlement Q-2, r. 16.1, consulté le 20 déc. 2026' }),
    en: () => ({ eyebrow: 'Five real receipts · Canadian Tire, Reitmans, IKEA, Home Depot, Maxi & Cie', title: 'Five real lines, five ways a purchase gets shortened',
      head: ['<b>Printed line</b> → <b>what ReFound got from it</b> → <b>type of line</b>', 'The receipt explains none of it'],
      rows: [Object.assign(row('canadian-tire', 0, 'Cut words', 'each word cut to 2 or 3 letters', 'var(--gold)'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' }),
        Object.assign(row('reitmans', 2, 'One word', 'the department, not the item', 'var(--gold)'), { name: 'Pull-on maxi skirt' }),
        Object.assign(row('ikea', 4, 'Range name', 'followed by shortened English', 'var(--gold)'), { name: 'KALAS bowl, multicolour' }),
        Object.assign(row('home-depot', 3, 'Initials', 'no “roller” in the line', 'var(--gold)'), { name: '18 inch paint roller cage with quick release' }),
        Object.assign(row('maxi', 6, 'Not a product', 'printed under the deposit drink', 'var(--muted)'), { name: 'Deposit: refunded when you bring back the container', photo: null })],
      src: 'Data: real receipts scanned with ReFound (product name matched by the app; some names translated from French) · deposit: Quebec Regulation Q-2, r. 16.1, checked Dec. 20, 2026' }) },
  // Copie d'un reçu perdu : 224 jours après l'achat, la recherche de reçu par carte (90 jours) est fermée, les garanties d'un an courent encore.
  'copie-recu-perdu': {
    file: 'recu-reel', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Un reçu réel Canadian Tire · acheté le 3 mai 2026 · payé par carte', title: '224 jours plus tard : plus de recherche de reçu, mais des garanties qui courent',
      head: ['<b>Ligne imprimée</b> → <b>produit identifié par ReFound</b> → <b>garantie</b>', 'Aujourd’hui : <span class="g"><b>13 décembre 2026</b></span>'],
      rows: [row('canadian-tire', 11, '1 an', 'jusqu’au 3 mai 2027', 'var(--green)'),
        row('canadian-tire', 15, '1 an', 'jusqu’au 3 mai 2027', 'var(--green)'),
        row('canadian-tire', 13, '1 an', 'jusqu’au 3 mai 2027', 'var(--green)'),
        row('canadian-tire', 0, 'Spéciale', 'détails en magasin', '#5FD3AE'),
        Object.assign(row('canadian-tire', 0, 'Fermés', 'depuis le 1er août 2026', 'var(--gold)'), { printed: 'Tout le reçu', name: 'Retour et recherche de reçu par carte : 90 jours après l’achat', photo: null })],
      src: 'Données : reçu réel numérisé avec ReFound (garantie quand l’information est disponible ; conditions du fabricant ou du magasin) · recherche de reçu : canadiantire.ca, consulté le 13 déc. 2026 · dates calculées' }),
    en: () => ({ eyebrow: 'A real Canadian Tire receipt · bought May 3, 2026 · paid by card', title: '224 days later: no more receipt look-up, but warranties still running',
      head: ['<b>Printed line</b> → <b>product identified by ReFound</b> → <b>warranty</b>', 'Today: <span class="g"><b>December 13, 2026</b></span>'],
      rows: [Object.assign(row('canadian-tire', 11, '1 year', 'until May 3, 2027', 'var(--green)'), { name: 'Energizer MAX AA alkaline batteries, 24-pack' }),
        Object.assign(row('canadian-tire', 15, '1 year', 'until May 3, 2027', 'var(--green)'), { name: 'Road Warrior street hockey goalie pads, glove and blocker, youth, 21 in.' }),
        Object.assign(row('canadian-tire', 13, '1 year', 'until May 3, 2027', 'var(--green)'), { name: 'Mastercraft mini wire wheel brushes, 3-pack' }),
        Object.assign(row('canadian-tire', 0, 'Special', 'details in store', '#5FD3AE'), { name: 'VIC Fused wood street hockey stick, youth, 40 in.' }),
        Object.assign(row('canadian-tire', 0, 'Closed', 'since August 1, 2026', 'var(--gold)'), { printed: 'Whole receipt', name: 'Return and card receipt look-up: 90 days after purchase', photo: null })],
      src: 'Data: real receipt scanned with ReFound (names translated; warranty when the information is available; manufacturer or store terms apply) · look-up: canadiantire.ca, checked Dec. 13, 2026 · calculated dates' }) },
  // Retrouver un reçu : le mot qu'on tape pour chercher un achat n'est pas imprimé sur la ligne (5 reçus réels).
  'retrouver-recu-achat': {
    file: 'mots', slug: 'canadian-tire',
    fr: () => ({ eyebrow: 'Cinq reçus réels · Canadian Tire, Walmart, Home Depot, IKEA, Decathlon', title: 'Le mot que vous tapez n’est pas celui du reçu',
      head: ['<b>Ligne imprimée</b> → <b>produit associé par ReFound</b> → <b>mot cherché</b>', 'Aucun de ces mots n’est imprimé sur la ligne'],
      rows: [Object.assign(row('canadian-tire', 15, '« hockey »', 'absent de la ligne', 'var(--gold)'), { name: 'Jambières, gant et bloqueur de gardien Road Warrior, 21 po' }),
        row('walmart', 2, '« faitout »', 'absent de la ligne', 'var(--gold)'),
        Object.assign(row('home-depot', 3, '« rouleau »', 'absent de la ligne', 'var(--gold)'), { name: 'Monture de rouleau à peinture de 18 po, dégagement rapide' }),
        Object.assign(row('ikea', 8, '« serviette »', 'imprimé en anglais abrégé', 'var(--gold)'), { name: 'GULVIAL Serviette de bain, blanc' }),
        Object.assign(row('decathlon', 8, '« sandales »', 'imprimé en anglais', 'var(--gold)'), { name: 'Sandales de randonnée enfant MH 900' })],
      src: 'Données : reçus réels numérisés avec ReFound (nom du produit associé par l’app ; un nom traduit de l’anglais, trois raccourcis) · calcul du 25 décembre 2026' }),
    en: () => ({ eyebrow: 'Five lines from four real receipts · Canadian Tire, Walmart, Home Depot, IKEA', title: 'The word you type isn’t the one on the receipt',
      head: ['<b>Printed line</b> → <b>product matched by ReFound</b> → <b>search word</b>', 'None of these words is printed on the line'],
      rows: [Object.assign(row('canadian-tire', 15, '“hockey”', 'not on the line', 'var(--gold)'), { name: 'Road Warrior street hockey goalie pads, glove and blocker, youth, 21 in.' }),
        Object.assign(row('walmart', 2, '“cooker”', 'not on the line', 'var(--gold)'), { name: 'T-fal Ceramic Essential 5-quart jumbo cooker' }),
        row('home-depot', 3, '“roller”', 'not on the line', 'var(--gold)'),
        Object.assign(row('ikea', 8, '“towel”', 'printed as “twl”', 'var(--gold)'), { name: 'GULVIAL bath towel, white' }),
        Object.assign(row('canadian-tire', 11, '“batteries”', 'printed in French', 'var(--gold)'), { name: 'Energizer MAX AA alkaline batteries, 24-pack' })],
      src: 'Data: real receipts scanned with ReFound (product name matched by the app; some names translated from French) · calculation of December 25, 2026' }) },
};

(async () => {
  const [, , post, out] = process.argv; const j = JOBS[post];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const l of ['fr', 'en']) {
    const p = await b.newPage({ viewport: { width: 1200, height: 675 } });
    await p.setContent(flow(j[l]())); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `${j.file}-${l}.png`) }); await p.close();
  }
  await b.close();
})();
