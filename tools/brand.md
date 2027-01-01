# Visuels du blog ReFound

Thème du blog (sombre) :

| Rôle | Hex |
|---|---|
| Fond | #14181F |
| Texte | #F0F2F5 |
| Carte | #1D222A |
| Bordure | #272C34 |
| Texte secondaire | #8491A4 |
| Émeraude (principal) | #1EB885 |
| Doré (accent) | #F6B828 |

Polices : Funnel Display (titres, 700/800), DM Sans (texte, 400/500/700).
Logo clair pour fond sombre : `tools/assets/logo-refound-light.png`.

## Produire les images

```bash
cd tools
mkdir -p fonts && cd fonts && npm pack @fontsource/dm-sans @fontsource/funnel-display --silent \
  && for f in *.tgz; do tar xzf "$f" && mv package "${f%.tgz}"; done && cd ..
node render-example.js ../posts/<slug>/images   # adapter les gabarits cover() / timeline()
```

`render-example.js` (Playwright) contient deux gabarits : couverture 1200×630 et graphique 1200×675. Les copier et adapter pour chaque article.

## Règles

- Couverture 1200×630, sans texte dépendant de la langue si possible (elle sert en FR et EN).
- Visuels dans le texte 1200×675, une version FR et une version EN quand ils contiennent du texte.
- Données uniquement tirées de la fiche de faits ; source et date de vérification dans le visuel.
- Graphiques à l'échelle (barres et axes proportionnels).
- Pas de fausse capture d'écran de l'app ReFound, pas de logo de marchand, pas de vrai reçu avec données personnelles.
- Vérifier chaque image rendue avant de pousser (chevauchements, texte coupé).

## Gabarits supplémentaires

`render-home-depot.js` : `windows()` (délais de retour à l'échelle, avec une ligne « aucun retour ») et `vsWarranty()` (délai de retour vs garantie de bon fonctionnement, à l'échelle en années). Réutilisables pour d'autres marchands en changeant les données.

`render-ikea.js` : `windows()` utilisé deux fois, en jours (délais de retour) et en années (retour vs garanties du marchand). Montre comment réutiliser le gabarit avec une autre unité.

`render-rona.js` : `windows()` en jours (avec une ligne « 1 an ») et `vsWarranty()` avec une couleur par ligne (5e élément) et une 3e légende `lw2`, pour mêler garantie de bon fonctionnement et garantie du fabricant.

`render-walmart.js` : `calendar()` (délais sur un axe de vraies dates, barre normale dorée + prolongation émeraude, ligne pointillée sur une date repère ; ex. retours des Fêtes) et `vsWarranty()`. Réutilisable pour toute politique de retour des Fêtes en changeant les dates.

`render-costco.js` : `windows()` pour comparer un même délai entre marchands (ex. téléviseur chez Costco, Walmart, Home Depot) et `layers()` (couches de protection d'un même achat sur une ligne du temps en années : retour, fabricant, prolongation du marchand, garantie de bon fonctionnement, avec la date de fin à droite de chaque barre).

`render-garantie-bon-fonctionnement.js` : `layers()` (copie corrigée : l'étiquette d'une barre longue reste à l'intérieur de la barre) pour les dates de fin d'une garantie à l'échelle, et `twoDates()` (gros plan sur quelques semaines avec deux jalons datés et la preuve de chaque date, puis ligne du temps complète à l'échelle avec une fin « fantôme » en pointillé). Réutilisable pour toute garantie qui part d'une autre date que l'achat.

`render-retour-sans-recu.js` : `layers()` avec une surcharge `COMPACT` (5 lignes, titre plus petit) pour comparer une fenêtre courte en jours (ex. recherche de reçu de 90 jours) à des garanties en années, et une couverture sans texte dépendant de la langue (reçu manquant en pointillé + carte de paiement).

`render-sports-experts.js` : `segments()` (délais sur un axe de vraies dates avec plusieurs segments par ligne : remboursement en doré, échange seulement en émeraude, période non précisée en pointillé, et zones hachurées pour les jours sans retour, ex. Vendredi fou). Utile pour tout marchand qui a deux délais (remboursement / échange) ou des jours bloqués.

`render-best-buy.js` : `calendar()` de Walmart réutilisé pour montrer la règle « la date la plus tardive » (prolongation des Fêtes vs délai normal, avec des achats après la date de bascule) et `vsWarranty()` sur un axe de 6 ans (gros électroménagers).

`render-reitmans.js` : `calendar()` de Joe Fresh avec 6 lignes (période des Fêtes qui finit avant Noël, puis retour aux 30 jours) et une couverture cintre + reçu (ligne à ,97 $ surlignée). `render-kit.js` a un job `politique-retour-reitmans` (badge « Vente finale » sur une ligne).

`render-cadeaux-noel.js` : `deadlines()` (un même achat comparé entre marchands sur un axe de vraies dates : barre de la date d'achat à la date limite, jours sans retour hachurés par ligne, ligne verticale repère comme Noël) et une couverture sans texte dépendant de la langue (boîte-cadeau, reçu-cadeau sans prix, dates). Réutilisable pour toute comparaison de dates limites entre magasins.

`render-garantie-prolongee.js` : `pairs()` (deux barres par ligne à l'échelle en années : garantie gratuite pleine vs plan payant en pointillé, avec un verdict coloré sous l'étiquette ; utile pour toute comparaison « gratuit vs payant »), `milestones()` (échéances datées sur une ligne verticale, pour des délais de natures différentes qu'on ne peut pas mettre à l'échelle ensemble, ex. 10 jours et 4 ans) et une couverture sans texte dépendant de la langue (deux barres qui se chevauchent).

`render-combien-temps-recus.js` : `spans()` (une ligne par article, à l'échelle en années : délai de retour en doré mince par-dessus la garantie en émeraude, durée inconnue en pointillé avec « ? » ; utile pour « combien de temps garder un reçu »), `dates()` (variante compacte de `milestones()` pour 6 jalons avec l'article concerné) et une couverture sans texte (reçu qui pâlit + ligne du temps graduée).

`render-decathlon.js` : `deadlines()` de Noël avec repère vertical optionnel (`marker: null`) et étiquette placée à l'intérieur de la barre quand elle finit à plus de 80 % de l'axe (axe long, ex. 365 jours), et une barre de longueur nulle pour « Aucun retour » ; `dates()` (jalons d'un même achat : ajustement de prix, retour, garantie) ; couverture sans texte (reçu « 30 » vs carte membre « 365 »). Utile pour tout marchand dont le délai dépend du statut membre.

`render-reclamation-garantie.js` : `contacts()` (protections d'un même achat sur un axe de vraies dates, avec « à qui s'adresser » sous chaque libellé ; trois styles de barre : pleine pour une date de fin connue, pointillée en fondu pour « durée selon la marque », dégradé pour « durée raisonnable ») et une couverture sans texte (un reçu relié à trois destinations : magasin, fabricant, loi). Utile pour tout article « qui contacter et jusqu'à quand ».

`render-tigre-geant.js` : `unlimited()` (délais de retour à l'échelle en jours sur un axe 0-365, plus une zone hachurée « sans limite » au-delà de l'axe où une politique sans date limite s'affiche en barre dégradée avec flèche ; utile pour comparer une politique sans délai à des délais chiffrés) et une couverture sans texte (∞, reçu qui pâlit, ligne du temps en années qui se prolonge).

`render-rappel-produit.js` : `gap()` (écart entre l'achat et un événement, ex. avis de rappel, à l'échelle en mois avec ticks en années, et une fenêtre courte dorée superposée, ex. délai de retour de 90 jours), `where()` (deux colonnes « sur le reçu » / « sur le produit » reliées par un identifiant commun au centre) et une couverture sans texte (reçu fictif aux lignes floutées, loupe, triangle d'alerte).

`render-kit.js` : `flow()` (lignes de `kit/receipts.json` : ligne imprimée → produit identifié → garantie ou date limite, avec la photo du produit lue depuis le champ `imageFile` (fichier dans `kit/images/`) ; les URL distantes ne sont pas chargées). Les choix d'articles sont dans `JOBS`.

`render-carousel.js` : carrousels 1080×1350 (`social/README.md`). Le contenu de chaque carrousel est dans `social/<slug>/slides.js` (types `hook`, `text`, `stat`, `receipt`, `cta`) ; rendu : `node render-carousel.js <slug> ../social/<slug>`.

`render-bmr.js` : `compare()` (comparer plusieurs politiques d'une même enseigne : colonnes = canaux ou propriétaires, lignes = critères, une ligne surlignée en doré ; utile pour une bannière dont les magasins indépendants ont des règles différentes) et une couverture sans texte dépendant de la langue (un reçu « 30 » relié à trois magasins). `render-kit.js` a un job `politique-retour-bmr` (ligne non identifiée affichée comme telle, avec `nf()`).

`render-joe-fresh.js` : `calendar()` de Walmart réutilisé pour une prolongation des Fêtes définie par une période d'achat (achats du 8 nov. au 25 déc. → 24 janv.), avec des lignes avant, pendant et après la période, et une couverture sans texte dépendant de la langue (cintre + facture d'épicerie avec deux lignes de vêtements surlignées + pastille de date). `render-kit.js` a un job `politique-retour-joe-fresh` (reçu Maxi & Cie : lignes de vêtements non identifiées affichées comme telles, et une ligne identifiée avec photo pour contraste).

`render-princess-auto.js` : couverture sans texte dépendant de la langue (reçu dessiné avec les vraies lignes du kit, ligne surlignée, pastille « numéro de téléphone masqué → ✓ » pour la recherche d'achat sans reçu, clé). `render-kit.js` a un job `politique-retour-princess-auto` (badge = prix payé, utile pour la « durée raisonnable » de la garantie légale ; noms anglais substitués pour la version EN quand le kit n'a que les noms français).

`render-article-en-solde.js` : `deadlines()` de Noël réutilisé pour un achat du Vendredi fou (une ligne « aucun retour » hachurée sur tout l'axe, pour les liquidations et ventes finales) et une couverture sans texte dépendant de la langue (étiquette de prix barrée, reçu dessiné avec une ligne surlignée et une ligne « ✕ », trois barres de délais). `render-kit.js` a un job `retour-article-en-solde` (reçu réel Canadian Tire, 3 lignes avec garantie du fabricant + ligne « tout le reçu » avec la date limite estimée).

`render-jean-coutu.js` : `deadlines()` de Noël avec une ligne par **date d'achat** (même délai de 30 jours, repère à Noël, légende « aucun retour » masquée quand `lb` est vide), `compare()` de BMR généralisé (reçoit directement les textes ; ici trois chaînes de pharmacies) et une couverture sans texte dépendant de la langue (reçu de pharmacie à croix verte, boîte-cadeau, dates 27·11 → 27·12).

`render-epicerie.js` : `deadlines()` simplifié (un même achat sur un axe de vraies dates, une couleur par ligne pour séparer garanties courtes et estimation générale de l'app, encadré de note sous l'axe) et une couverture sans texte dépendant de la langue (reçu d'épicerie dessiné avec lignes surlignées, pomme, pastilles 7 et 3). `render-kit.js` a un job `retour-epicerie-quebec` (reçu Maxi : lignes visées, exclues ou non visées par une garantie par catégorie).

`render-achat-en-ligne.js` : `dates()` (5 jalons datés d'une commande, ligne verticale avec la règle au centre et l'explication à droite ; exemple calculé à partir de délais légaux), `three()` (trois colonnes « qui / recours / quand · délais · résultat » pour distinguer des recours d'un même achat : annuler, retourner, garantie) et une couverture sans texte dépendant de la langue (colis + carte de crédit + pastilles 7 / 15 / 30).

`render-carte-cadeau.js` : `unlimited()` de Tigre Géant rendu paramétrable (reçoit les textes ; étiquette « 1 an » pour 365 j) pour comparer des durées de vie de cartes et des délais d'un même magasin (ex. carte-cadeau sans expiration vs carte de remboursement d'un an), `compare4()` (`compare()` élargi à 4 colonnes, ligne surlignée choisie par `hl` ; ex. règles de 4 provinces) et une couverture sans texte dépendant de la langue (carte verte ∞ + carte dorée avec sablier et ligne du temps).

`render-photo-recu.js` : `zones()` (reçu schématique dessiné en CSS, lignes surlignées et numérotées, avec une liste « à quoi sert chaque zone » à droite ; zones grises pour les éléments exclus par `kit/README.md` ; utile pour « ce qu'une photo ou un reçu doit montrer ») et une couverture sans texte dépendant de la langue (reçu papier qui pâlit → téléphone avec copie nette et coche). `render-kit.js` a un job `photo-recu-preuve-achat` (reçu réel Canadian Tire : trois garanties différentes, dont « aucune », plus la date limite estimée).

`render-article-ouvert.js` : `compare5()` (matrice magasins × 3 critères, une couleur par cellule : vert = accepté, doré = sous condition, gris = non précisé par la politique, avec légende ; utile pour comparer une même règle entre 5 marchands) et une couverture sans texte dépendant de la langue (boîte ouverte, reçu à ligne surlignée, deux issues : retour / garantie). `render-kit.js` a un job `retourner-article-ouvert` (reçu réel Canadian Tire : trois garanties, dont « spéciale », plus la date limite estimée pour un article non ouvert).

`render-garantie-a-vie.js` : `compare5()` de `render-article-ouvert.js` réutilisé pour comparer des **garanties** plutôt que des magasins (lignes = garanties d'une marque + garantie légale ; colonnes = « à vie de quoi / preuve d'achat / ce que vous obtenez » ; première colonne élargie à 178 px pour des libellés plus longs) et une couverture sans texte dépendant de la langue (reçu qui pâlit avec une ligne surlignée, clé, pastille ∞ reliée à une ligne du temps qui se prolonge). `render-kit.js` a un job `garantie-a-vie` qui mêle **deux reçus** (RONA+ et Canadian Tire) dans un même `flow()` : la fonction `row()` accepte n'importe quel slug du kit.

`render-remboursement.js` : `compare4()` (`compare5()` réduit à 4 lignes × 3 critères, cellules plus hautes ; ex. où va le remboursement / carte absente / sans reçu), `refund()` (délais à l'échelle sur un axe de vraies dates à partir d'un jour d'événement, jour férié hachuré, ligne pointillée de départ, date de fin à droite de la barre ou à l'intérieur quand la barre dépasse 75 % de l'axe ; utile pour tout « quand l'argent arrive ») et une couverture sans texte dépendant de la langue (reçu dessiné avec la zone du paiement surlignée, flèche vers une carte et un téléphone sans contact).

`render-assurance-habitation.js` : `dates()` de `render-achat-en-ligne.js` adapté à un exemple calculé de sinistre (la colonne « date » accepte aussi un délai sans date fixe, ex. « ≈ 30 jours » ou « + 60 jours », pour mêler dates calculées et délais relatifs) et une couverture sans texte dépendant de la langue (reçu qui brûle dans une maison → copie nette sur un téléphone). `render-kit.js` a un job `recus-reclamation-assurance-habitation` (trois reçus réels dans un même `flow()`, badge = prix payé + magasin et date, ligne « tout le reçu » avec le total).

`render-argent-ct.js` : `deadlines()` de Noël avec une ligne par **date d'achat et type d'article** (barre émeraude pour un délai court de 14 ou 30 jours, dorée pour le délai général, légende à deux couleurs, ligne « aucun retour » masquée quand `lb` est vide), `settle()` (au comptoir de retour : « reçu à l'achat → au retour », 5 lignes avec une couleur par issue ; utile pour tout ce qui accompagne un achat : points, billets, cartes promo) et une couverture sans texte dépendant de la langue (reçu à ligne surlignée, flèche de retour, pièces − et +). `render-kit.js` a un job `argent-canadian-tire-retour` (badge = Argent CT retiré par ligne, au taux de base et à 4 %).

`render-jouet-brise.js` : `dates()` (délais d'un cadeau acheté en décembre sur un axe de vraies dates ; plusieurs segments par ligne, dont un segment hachuré « défaut seulement » ; une barre qui dépasse l'axe finit par « → date de fin réelle », ex. garantie de bon fonctionnement de 3 ans ; repère vertical de Noël avec étiquette à gauche de la ligne pour ne pas toucher les graduations) et une couverture sans texte dépendant de la langue (bloc-jouet fissuré, reçu dessiné avec les vraies lignes du kit dont une surlignée, flèches vers un retour « 90 » et un bouclier de garantie). `render-kit.js` a un job `jouet-brise-retour-garantie` (cinq lignes de jouets tirées de quatre reçus réels, badge = garantie affichée + prix payé ; une ligne sans photo affichée avec le cadre pointillé).

`render-electromenager.js` : `dates()` compare un même achat livré (ex. réfrigérateur acheté le 27 nov., livré le 15 déc.) chez plusieurs marchands sur un axe de vraies dates, avec deux repères verticaux (achat, livraison) et trois styles de segment (`solid`, `hatch` pour « signaler un dommage seulement », `soft` pour « retour si l'emballage n'est pas ouvert »). Trouve les dossiers de polices quelle que soit la version de @fontsource. Réutilisable pour meubles, matelas, téléviseurs livrés.

`render-enregistrement.js` : `giftline()` (garantie d'un cadeau sur un axe de vraies dates, à l'échelle en jours : barre pleine achat → fin de garantie, barre contour déballage → fin de garantie, repères verticaux pointillés pour l'achat et deux Noëls ; réutilisable pour toute garantie qui part d'une date antérieure à la remise du bien) et une couverture sans texte dépendant de la langue (boîte de produit avec étiquette, carte d'enregistrement barrée, reçu coché). `render-kit.js` a un job `enregistrer-produit-garantie` (lignes de reçus qui ne donnent ni la marque ni le modèle → produit identifié → garantie du fabricant).

`render-decorations-noel.js` : `afterSale()` (un même achat sur un axe de vraies dates d'environ un an : barres de retour en doré, barre de garantie en émeraude, ligne sans barre en pointillé quand la règle n'est pas publiée, repère vertical rouge pour le jour où l'on utilise l'article, ex. « on ressort les lumières » ; étiquette à l'intérieur de la barre au-delà de 80 % de l'axe) et une couverture sans texte dépendant de la langue (guirlande lumineuse + reçu dont la moitié inférieure est surlignée). Utile pour tout achat fait longtemps avant son usage (soldes d'après-saison). `render-kit.js` a un job `retour-decorations-noel` (quatre réponses de garantie sur un même reçu Canadian Tire, dont une ligne non identifiée).

`render-commande-en-ligne.js` : `dates()` de `render-electromenager.js` avec un style de segment `transit` (gris hachuré entre la commande et la livraison : jours déjà comptés quand le délai part de l'achat) et une prolongation des Fêtes en émeraude collée à la barre dorée ; une même commande en ligne comparée chez 5 marchands. Couverture sans texte dépendant de la langue (colis ouvert avec bordereau surligné, flèche pointillée vers une vitrine de magasin cochée). Réutilisable pour tout délai qui part de la commande chez certains marchands et de la livraison chez d'autres.

`render-encore-garantie.js` : `compare4()` de `render-remboursement.js` (première colonne élargie à 200 px) réutilisé pour comparer le **point de départ d'une garantie** entre marques et la loi (colonnes : point de départ / ce qu'il faut fournir / sans preuve d'achat) et une couverture sans texte dépendant de la langue (reçu à ligne surlignée → calendrier avec un jour doré → bouclier « ? »). `render-kit.js` a un job `article-encore-sous-garantie` (badge = couvert ou non à une date donnée, avec la date de fin calculée = date d'achat + durée affichée ; utile pour tout « encore sous garantie? »).

`render-garanties-electromenagers.js` : `household()` (plusieurs appareils d'un même foyer sur un axe de vraies dates en années, 2024-2037 ; jusqu'à 3 sous-barres par appareil : pièces et main-d'œuvre en doré, une pièce seulement en émeraude hachuré, garantie légale en émeraude plein ; date de fin à droite de chaque barre sur fond opaque pour ne pas être coupée par le repère « aujourd'hui », ou à l'intérieur au-delà de 82 % de l'axe ; note dorée sous le nom de l'appareil, ex. « acheté avant le 5 oct. 2026 ») et une couverture sans texte dépendant de la langue (réfrigérateur, laveuse, cuisinière avec des barres de garanties de longueurs différentes). Utile pour tout inventaire de garanties d'un foyer.

`render-copie-recu.js` : `matrix()` (une ligne par magasin avec pastille de statut et quatre colonnes : magasin, où est l'information, condition, au comptoir ; légende des pastilles sous le tableau ; utile pour toute comparaison « magasin par magasin » qui n'est pas une durée) et une couverture sans texte dépendant de la langue (reçu perdu en pointillé → copie lisible validée, enveloppe et téléphone). `render-kit.js` a un job `copie-recu-perdu` (reçu Canadian Tire vu 224 jours plus tard : garanties encore actives vs recherche de reçu fermée).

`render-simons.js` : `calendar()` de Reitmans réutilisé pour une prolongation des Fêtes dont le début n'est pas connu (barre normale dorée + vert « si elle s'applique », étiquettes « date normale → date prolongée » à droite de la barre grâce à un axe allongé) ; `feeShare()` (frais fixe en % du montant payé, barres à l'échelle 0-100 %, ligne « refusé » sous un minimum ; utile pour tout frais de retour ou de remise en stock) ; couverture sans texte dépendant de la langue (cintre + étiquette % + pastille 31.01).

`render-boxing-day.js` : `dates()` (un même jour d'achat, ex. le 26 déc., comparé entre magasins sur un axe de vraies dates ; 9 lignes avec pistes de 40 px ; segments remboursement en doré et échange seulement en émeraude clair ; jours sans retour en magasin en gris hachuré débordant de la piste ; repère vertical pointillé étiqueté sous l'axe, ex. « fin des retours prolongés des Fêtes » ; barre qui dépasse l'axe finie par « → date réelle ») et une couverture sans texte dépendant de la langue (sac d'achat avec étiquette %, calendrier 26 / 12, reçu dessiné à ligne surlignée, pastilles 30 / 90 / 365). Trouve les polices quelle que soit la version de @fontsource.

`render-dates-retour.js` : `timeline()` (les achats d'un foyer sur un axe de vraies dates, une barre achat → date limite par ligne, couleur par type de délai : court en doré, 90 jours en émeraude, date passée en rouge ; repère pointillé « aujourd'hui » ; étiquette à l'intérieur de la barre au-delà de 70 % de l'axe ; une info secondaire dans le sous-libellé plutôt que hors de la piste), `spread()` (délais à l'échelle en jours, groupés par durée avec le nombre et la liste des magasins ; ligne « aucune limite » hachurée sur toute la piste ; utile pour montrer l'écart entre magasins à partir des reçus du kit) et une couverture sans texte dépendant de la langue (trois reçus reliés par des pointillés colorés à trois jours d'un calendrier, cloche de rappel).

`render-apple.js` : `dates()` (plusieurs achats à des dates différentes, chacun de sa date d'achat ou de réception, pastille blanche, jusqu'à sa date limite, une couleur par marchand, sur un axe de vraies dates avec note en astérisque) et `years()` (retour, garantie du fabricant et garantie de bon fonctionnement à l'échelle en années, groupés par type de produit, avec une barre hachurée « garantie légale, sans durée fixe »). Réutilisable pour toute marque vendue chez plusieurs détaillants.

`render-scanner-recus.js` : `methods()` (matrice « façons de faire » × critères qualitatifs, 5 × 5, une pastille par cellule : vert = oui, doré = sous condition, gris = à faire soi-même ou non ; dernière ligne encadrée en émeraude) et une couverture sans texte dépendant de la langue (reçu papier qui pâlit → copie nette sur un téléphone avec une ligne surlignée → pastilles délai « 90 », garantie ✓ et carte « •••• »). `render-kit.js` a un job `scanner-recus-scanner-documents` (cinq lignes de quatre reçus réels : délai de retour estimé ou garantie qui n'est pas imprimée sur le reçu).

`render-comprendre-recu.js` : `lines()` (constats chiffrés du kit en barres horizontales à l'échelle sur un total, ex. « sur 258 lignes » ; étiquette à l'intérieur de la barre au-delà de 70 % ; réutilisable pour tout constat « n sur N » en changeant `rows`) et une couverture sans texte dépendant de la langue (reçu dessiné avec de vraies lignes abrégées du kit, ligne surlignée sous une loupe, fiches de produits cochées et une « ? »). `render-kit.js` a un job `comprendre-recu-lignes-abregees` (cinq types de lignes abrégées : mots coupés, un seul mot, nom de gamme, sigles, ligne qui n'est pas un produit ; badge = type de ligne).

`render-apple-pay-chiffres.js` : `devices()` (une colonne par carte, une pastille par façon de payer avec des 4 derniers chiffres masqués en couleurs différentes, total en bandeau doré ; utile pour « une carte, plusieurs numéros » ou tout dénombrement par foyer), `span()` (fenêtres d'un même achat à l'échelle en jours sur un axe de vraies dates, avec repère « aujourd'hui » en pointillé ; ex. recherche de reçu de 90 jours vs garantie d'un an) et une couverture sans texte (carte reliée à un téléphone et à une montre, chacun avec ses chiffres masqués, reçu avec la ligne de paiement surlignée).

`render-recu-long.js` : `strips()` (les longs reçus du kit dessinés à l'échelle, une tranche par ligne lue dans `kit/receipts.json` : lignes avec garantie en émeraude, lignes repères en doré via `key`, trait pointillé au milieu, et ce que contient la moitié du bas : montant et garanties ; réutilisable pour tout constat « où se trouvent les lignes importantes sur un reçu » en changeant `RECEIPTS`), `frames()` (méthode en plusieurs photos : reçu schématique sans vraies lignes, trois cadres qui se chevauchent avec zones hachurées dorées, zone grise pour le code-barres) et une couverture sans texte dépendant de la langue (long reçu Walmart du kit découpé en trois cadres qui se chevauchent → trois parties sur un téléphone → ✓). Trouve les polices quelle que soit la version de @fontsource.

`render-retrouver-recu.js` : `search()` (test de recherche d'un mot dans le texte imprimé : une ligne par mot, un point par article, vert = trouvé, contour = absent, une colonne par langue, total sous chaque colonne ; réutilisable pour tout test sur `kit/receipts.json` en changeant `R`) et une couverture sans texte dépendant de la langue (vrai reçu du kit aux lignes surlignées en pointillé + barre de recherche « hockey » → pastille 0). `render-kit.js` a un job `retrouver-recu-achat` (badge = mot cherché absent de la ligne).

`render-code-barres.js` : `lookup()` (processus à deux issues : trois cartes reliées par des flèches, puis embranchement vers une issue émeraude « trouvée » et une issue dorée « pas trouvée », avec une note pointillée pour le cas manuel ; réutilisable pour tout « que se passe-t-il quand… ») et une couverture sans texte dépendant de la langue (reçu dessiné avec un code-barres générique fictif, sans chiffres, relié à une base de données du magasin où une ligne est trouvée ✓). Le motif `bars()` n'est jamais un vrai code-barres de reçu.

`render-wallet-recus.js` : `timeline()` (lignes de reçus réels sur un axe de vraies dates : délai de retour estimé en doré, garantie restante en émeraude avec la date de fin, flèche quand la fin dépasse l'axe, ligne pointillée « aujourd'hui ») et une couverture sans texte dépendant de la langue (téléphone avec cartes génériques, reçu à ligne surlignée relié à un bouclier). Réutilisable pour tout « retour fini, garantie en cours ».

`render-organiser-recus.js` : `piles()` (trois colonnes « piles » avec un grand nombre en couleur, un titre et une liste de lignes « nom + date qui décide », note sous les colonnes) pour tout tri ou classement par catégorie ; couverture sans texte (trois bacs à onglets doré, émeraude, gris avec des reçus dessinés).

`render-garantie-cadeau.js` : `proofs()` (« qui a quelle preuve » : deux colonnes de couleur, une par personne, et en dessous ce que demande chaque garantie, avec des pastilles de la couleur de la personne qui détient chaque preuve) et une couverture sans texte dépendant de la langue (boîte-cadeau reliée par un ruban pointillé à un reçu, bouclier de garantie au centre). Utile quand la preuve et le produit ne sont pas chez la même personne (cadeau, famille, revente).
