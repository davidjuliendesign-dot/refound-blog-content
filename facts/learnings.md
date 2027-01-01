# Nos apprentissages (ce que ReFound sait de première main)

Source de l'expertise propre à ReFound. Chaque article ou page produit s'appuie sur au moins un point de ce
fichier, présenté comme un constat de ReFound (« sur nos reçus de test… », « en vérifiant les politiques de
47 magasins, nous avons constaté… »), jamais comme une généralité inventée.

Règles :
- On n'écrit ici que des faits vérifiables : calculés à partir de `kit/receipts.json`, tirés d'articles publiés
  (avec leurs sources officielles), ou dits par David. Jamais de chiffre d'utilisateurs inventé.
- Section 1 : recalculer les chiffres si `kit/receipts.json` change (script dans la section).
- Section 3 : seulement David l'alimente (ou Claude, mot pour mot, quand David le dit).

## 1. Ce que montrent nos reçus de test (kit, calculé le 18 décembre 2026)

17 reçus réels de 17 magasins (Québec et Ottawa, 2025-2026), 258 lignes d'articles
(sans la ligne Bureau en Gros mal identifiée, voir `kit/README.md`).

- **203 lignes sur 258 (79 %) font 20 caractères ou moins** sur le papier (ex. « BAT VIC FUS HR »,
  « HLT NEO WK 4LB ») : le reçu seul dit rarement clairement ce qu'on a acheté.
- **215 lignes sur 258 ont reçu un nom de produit plus complet** que la ligne imprimée. Formulation permise :
  « ReFound a associé un nom de produit à 215 des 258 lignes ». Ne pas écrire « identifié correctement » :
  l'exactitude de chaque association n'a pas été vérifiée une à une.
- **42 lignes sur 258 ont une garantie trouvée** (41 du fabricant, 1 limitée), alors qu'aucun de ces reçus
  n'imprime la garantie de l'article.
- **Le délai de retour estimé va de 15 jours à aucune limite** selon le magasin : 15 jours (Sports Experts),
  30 jours (BMR, Bureau en Gros, Dollarama, Maxi, Metro, Princess Auto, Reitmans), 90 jours (Canadian Tire,
  Home Depot, RONA, Walmart), 365 jours (IKEA ; Decathlon pour les membres seulement), aucune date limite
  (Tigre Géant). Costco : ne pas utiliser la date du kit (voir `kit/README.md`).

- **3 reçus sur 17 ont plus de 20 lignes d'articles** : Maxi & Cie (44), Walmart (40), RONA+ (23). Un reçu
  long tient souvent sur plusieurs photos (calculé le 18 décembre 2026).
- **Sur le reçu Home Depot (9 articles de peinture), aucune ligne imprimée ne contient « peinture » ni
  « rouleau »** (ex. « CDN 18 HD <A> » = monture de rouleau de 18 po) : une recherche dans le texte d'un scan ne
  trouve que les mots imprimés (calculé le 18 décembre 2026).
- **25 lignes sur 258 tiennent en un seul mot**, souvent le rayon plutôt que l'article (« SHORTS », « T-SHIRT »,
  « BOUTEILLE » chez Walmart, « Jupes » chez Reitmans, « LIVRE » chez Dollarama) (calculé le 20 décembre 2026).
- **11 lignes sur 258 ne sont pas des produits** : écofrais (3, Canadian Tire), consignes (2, Maxi), bons du fabricant
  (2, Maxi), coupon (Bureau en Gros), promotion « 2 for $1.25 » (Dollarama), renouvellement d'adhésion (Costco), ligne
  « TIMBRE » à 0 $ (Maxi). L'écofrais et la consigne sont imprimés juste sous l'article concerné (calculé le 20 décembre 2026).
- **Des lettres de code s'ajoutent au nom** : les 9 lignes du reçu Home Depot finissent par « <A> » ; les 40 lignes de
  produits du reçu Maxi & Cie finissent par « RJ », « FRJ », « FPRJ », « RQ » ou « Q » (pas les 4 lignes de consigne et
  de bons). Le reçu n'en donne pas le sens : ne pas l'inventer (calculé le 20 décembre 2026).

- **Les 3 reçus de plus de 20 lignes portent 107 des 258 lignes (41 %)**, et la moitié du bas de chacun contient des achats
  à prouver, jamais les mêmes : Maxi & Cie 144,26 $ sur 231,09 $ (62 %), dont la dinde et les 2 vêtements (lignes 40-41,
  « SW JOGGER FPRJ », « SW HOODY FPRJ ») ; Walmart 88,97 $ sur 319,76 $ (28 %), 1 des 4 lignes avec garantie (les 3 autres
  en haut) ; RONA+ 212,89 $ sur 443,32 $ (48 %), 5 des 13 lignes avec garantie. Moitié du bas = les floor(n/2) dernières
  lignes ; montant = somme des lignes (= sous-total). On ne peut pas deviner quelle partie d'un long reçu compte le plus
  (calculé le 24 décembre 2026).

- **Pour 110 des 215 lignes auxquelles ReFound a associé un nom de produit, la ligne imprimée ne contient aucun mot entier
  de 4 lettres ou plus de ce nom** (comparaison sans accents ni majuscules) : chercher le vrai nom du produit dans le texte d'un
  scan ne trouve rien pour la moitié des articles (calculé le 25 décembre 2026).
- **10 mots de tous les jours cherchés dans le texte imprimé** (hockey, rouleau/roller, chaussures/shoes, patins/skates,
  bâche/tarp, sandales/sandals, serviette/towel, piles/batteries, short/shorts, gants/gloves) désignent 29 articles : le mot
  français en trouve 11, le mot anglais 7, l'un ou l'autre 13 ; 16 sur 29 restent introuvables dans les deux langues.
  « hockey » : 0 des 3 articles de hockey du reçu Canadian Tire ; « rouleau »/« roller » : 0 sur 4 chez Home Depot ;
  « piles » 4 sur 4 mais « batteries » 0 ; Decathlon et IKEA (Ottawa) impriment en anglais (« SANDALS », « bath twl »).
  Article cible = nom du produit associé qui contient le mot ; trouvé = le mot (ou son début) est sur la ligne imprimée
  (calculé le 25 décembre 2026).

- **L'achat fait en dernier n'expire pas forcément en dernier** : sur 3 reçus du printemps 2026, BMR (18 avril, 30 jours) expire
  le 18 mai, Sports Experts (16 mai, 15 jours pour un remboursement) le 31 mai, Canadian Tire (3 mai, 90 jours) le 1er août ;
  les chaussures achetées en dernier ne se remboursaient plus deux mois avant l'équipement acheté 13 jours plus tôt. Trier ses
  reçus par date d'achat ne montre pas quel retour presse (calculé le 28 décembre 2026 ; délais Sports Experts et Canadian Tire
  vérifiés le même jour sur leurs pages officielles). Voir pages/application-retours-magasin.json.

- **Des mois après l'achat, c'est la garantie qui reste** : 32 lignes du kit ont une garantie associée à durée connue (sans
  « Aucune » ni « Voir détails ») ; au 29 décembre 2026, 30 d'entre elles sont encore couvertes, pour 512,20 $ d'achats (BMR,
  Bureau en Gros, Canadian Tire, RONA, RONA+, Walmart), et le délai de retour estimé de chacune de ces 30 est passé (les 2 autres :
  stylo OtterBox, 1 an fini en juin 2026 ; nettoyant BBQ, 90 jours). Ex. « CER ES 5QT » (Walmart) : retour fini le 24 août 2026,
  garantie d'un an jusqu'au 26 mai 2027 ; « VERNIS FINI SAT.BASE EAU 472ML » (RONA+) : retour fini le 18 juillet 2026, garantie
  limitée de 15 ans. Fin de garantie = date d'achat + durée ; « à vie » = encore couvert (calculé le 29 décembre 2026).
  Voir recus-google-wallet.

- **Triés au 1er janvier 2027 par prochaine échéance, nos 17 reçus font 3 piles** : 4 permettent encore un retour (Tigre Géant :
  aucune date limite ; Costco : aucun délai publié pour ces articles ; IKEA : article neuf non ouvert seulement, jusqu'au 6 sept. 2027 ;
  Decathlon : membres seulement, jusqu'au 14 juin 2027), 6 ne servent plus qu'à une garantie (BMR, Bureau en Gros, Canadian Tire, RONA,
  RONA+, Walmart : 30 articles, 512,20 $), 7 n'ont plus de date connue (Dollarama, Home Depot, Maxi & Cie, Metro, Princess Auto, Reitmans,
  Sports Experts). Un reçu se garde pour son article le mieux protégé : Walmart, 40 lignes gardées pour 4 (70,38 $ sur 319,76 $) ;
  Bureau en Gros de juin 2025, retour fini en juillet 2025, encore utile pour un étui garanti à vie et un LEGO jusqu'au 19 juin 2027.
  Délais : politiques officielles vérifiées le 31 décembre 2026 ; IKEA ouvert = 90 jours, Decathlon sans compte = 30 jours
  (calculé le 31 décembre 2026). Voir organiser-ses-recus.

Recalcul : `python3 -c` sur `kit/receipts.json` (lignes, `printed` ≤ 20 caractères, `name` différent de
`printed`, `warranty.duration` présent, écart `returnDeadline` - `date`).

## 2. Ce que nous avons appris en vérifiant les politiques (articles publiés, sources officielles)

- **Le délai ne part pas toujours du même jour** : date d'achat (Best Buy en magasin, la plupart des
  magasins), date de réception (Apple, commandes en ligne), date de livraison (garantie de bon fonctionnement
  au Québec). Voir politique-retour-apple, garantie-bon-fonctionnement-quebec.
- **Les exceptions par catégorie raccourcissent le délai** : électronique, téléviseurs, ordinateurs,
  téléphones avec forfait (ex. 30 jours au lieu de 90 chez Canadian Tire et Home Depot ; 15 jours pour un
  téléphone avec forfait chez Best Buy). Voir suivre-dates-limites-retour, politique-retour-best-buy.
- **Les prolongations des Fêtes n'aident pas tout le monde** : elles excluent souvent les téléphones (Best Buy)
  et ne changent rien pour les achats faits tard en décembre quand le délai normal finit déjà après la date
  des Fêtes. Voir politique-retour-apple, retour-achat-boxing-day.
- **La garantie dure souvent bien plus longtemps que le délai de retour, mais le reçu ne l'indique pas** :
  ex. garantie d'échange de 5 ans sur une lampe Canadian Tire au délai de retour de 90 jours.
  Voir politique-retour-canadian-tire.
- **Deux dates à garder pour une garantie au Québec** : l'achat (reçu) et la livraison (courriel
  d'expédition ou bon de livraison), qui ne sont pas sur le même document.
- **Une même carte peut laisser jusqu'à une série de 4 derniers chiffres par façon de payer** : Apple crée un numéro
  propre à chaque appareil (l'Apple Watch a le sien), Google un numéro de carte virtuelle ; ex. 3 cartes sur carte physique,
  iPhone, Apple Watch et Android = jusqu'à 7 séries différentes sur les reçus d'un foyer. Après un remplacement de carte
  (effacer puis ajouter), un nouveau numéro d'appareil est créé. Voir apple-pay-4-derniers-chiffres-recu.
- **La recherche de reçu par carte ne dure que 90 jours** chez Canadian Tire et Home Depot (IKEA : aucune limite indiquée),
  alors que la garantie dure souvent plus : sur le reçu Canadian Tire du kit (3 mai 2026), recherche finie le 1er août 2026,
  garantie d'un an jusqu'au 3 mai 2027, soit 275 jours où seul le reçu prouve l'achat (vérifié le 22 décembre 2026).
- **Un article de Noël acheté après Noël ne se retourne pas chez 2 des 5 magasins de notre guide des décorations**
  (Canadian Tire : aucun retour d'articles de Noël « à partir de 7 jours avant le 25 décembre, ni à tout moment après » ;
  RONA : articles des Fêtes à retourner au plus tard le jour de la fête, achetés après = vente finale), alors que leur délai
  général est de 90 jours. Home Depot : 30 jours ; Walmart et IKEA : délai général (vérifié le 26 décembre 2026).
  Voir retour-decorations-noel.
- **Le code-barres d'un reçu est une clé de recherche, pas une copie de l'achat** : dans les guides publics des logiciels
  de caisse (Oracle Retail Xstore, SAP, Shopify POS), le scanner sert à retrouver la transaction d'origine dans le système du
  magasin ; s'il ne se lit pas, le caissier entre le numéro de reçu à la main ; si la transaction n'est pas trouvée (ou
  incomplète), le retour devient « non vérifié ». Canadian Tire et Home Depot ne disent pas sur leur page de politique si le
  code-barres d'un reçu de plus de 90 jours retrouve encore la transaction (vérifié le 27 décembre 2026).
  Voir code-barres-recu-retour.
- **La garantie d'un fabricant suit l'acheteur, la loi du Québec suit le bien** : Apple (« à compter de la date de l'achat au détail
  par l'utilisateur final initial »), Samsung (« date of purchase by the original purchaser ») et Nintendo (12 mois à compter de la date
  d'achat, pour l'acheteur original) comptent la garantie à partir de l'achat par l'acheteur initial, pas du jour où un cadeau est offert ;
  pour corriger une date de couverture, Apple demande un reçu qui montre le prix et un numéro de facture, alors qu'un cadeau Apple ne
  communique pas sa valeur au destinataire. Au Québec, la LPC permet au « consommateur acquéreur subséquent du bien » d'exercer des recours
  contre le fabricant (art. 53 et 54) et, selon l'OPC, la garantie de bon fonctionnement « suit » le bien (art. 38.6). Sur le kit, 5 articles
  du genre qu'on offre (LEGO, étui à crayons, équipement de gardien, bouteille Minecraft, faitout) sont encore garantis au 1er janvier 2027,
  retour fini pour les 5 (vérifié le 1er janvier 2027). Voir garantie-cadeau-sans-recu.
- **Le reçu-cadeau donne presque toujours un crédit, pas un remboursement** (Apple, Best Buy : carte-cadeau
  du magasin). Voir retourner-cadeau-noel.

## 3. Apprentissages de David (terrain, utilisateurs, app)

À remplir par David : ce que les utilisateurs demandent, les problèmes rencontrés en magasin, ce que l'app
réussit ou rate. Rien n'est écrit ici sans lui.

Dit par David le 18 décembre 2026 (après un an à bâtir ReFound) :
- Les lecteurs de documents et scanners existants ne conviennent pas à la lecture des reçus ni à une
  utilisation quotidienne vraiment utile : ils sont faits pour des documents, pas pour des reçus.
- La lecture OCR des lecteurs existants n'est pas assez précise sur les reçus.
- Le problème de base : savoir ce qui est sur son reçu (les lignes abrégées ne disent pas ce qu'on a acheté).
- Les numéros de carte sont différents avec Apple Pay : les derniers chiffres sur le reçu ne sont pas ceux de
  la carte physique, ce qui complique un retour.
- Le retour avec son téléphone, en reproduisant le code-barres du reçu.
- Le scan des reçus longs.
- ReFound pense autrement : on ne se contente pas de faire comme les autres, on crée une nouvelle solution,
  qui se transformera peut-être un jour en une solution 100 % automatique au moment de l'achat.

Dit par David le 18 décembre 2026 (retour sur l'article scanner-recus-scanner-documents) :
- Un scanner de documents ne connaît pas la grosseur du texte : il trouve les 4 coins du reçu et prend la photo,
  peu importe la taille du texte. Pour un reçu vraiment long, il faut se reculer très loin et le texte devient
  pratiquement illisible, même pour les lecteurs qui doivent en sortir le texte. C'est là que la plupart des
  scanners de reçus échouent.
- Les lecteurs OCR (comme ceux intégrés chez Apple ou Google) sortent les lettres, mais ne comprennent pas le
  contenu. ReFound fait lire le reçu par l'OCR, puis le fait analyser par l'IA pour qu'elle comprenne ce que c'est,
  ce qui permet parfois de rattraper des erreurs de l'OCR grâce au contexte.
  (À publier seulement ainsi : « ReFound utilise l'OCR et l'IA pour comprendre le reçu ; le contexte aide parfois
  à rattraper une erreur de lecture ». Pas de « meilleur lecteur OCR » (superlatif invérifiable), aucun
  fournisseur, aucune étape technique : section 4.)
- Pour un retour en magasin, ReFound reproduit le code-barres déjà imprimé sur le reçu, que les marchands
  utilisent pour retrouver la transaction dans leur propre système. Beaucoup de gens croient que l'information est
  dans le code-barres, mais ce n'est pas le cas : elle est dans le système du marchand, et la lecture du
  code-barres lui dit où aller chercher la transaction, qui doit donc déjà exister. Un faux code-barres ou un faux
  reçu ne fonctionne pas, car la transaction ne serait pas répertoriée dans le système du magasin.
  (Pour le sujet 6 de la série. Un fait sur le fonctionnement des systèmes de caisse se vérifie à une source
  officielle avant d'être généralisé ; sinon, le présenter comme ce que ReFound a constaté.)

Tirés des messages de David à l'agent Vibecode de l'app mobile (27-29 septembre 2026, ses tests réels) :
- Les gens cherchent un achat avec leurs mots de tous les jours, pas avec ceux du reçu : en cherchant
  « article pour dormir », David s'attendait à voir les oreillers.
- La recherche doit marcher dans les deux langues : « paint » trouvait le gallon de peinture, mais pas « peinture ».
- Les fautes de frappe sont normales (« literie » / « laiterie ») et une recherche ne doit pas pour autant
  mélanger les résultats : en cherchant « chandail noir », on ne veut pas voir des graines de chia noires.
- Un reçu long tient sur plusieurs photos, et il faut pouvoir les partager ensemble, en un seul partage.
(Dans facts/product.md, la recherche par article est dans ReFound Pro : ne jamais la dire gratuite.)

Comment l'utiliser :
- Ces constats se présentent comme l'expérience de ReFound (« en un an à bâtir ReFound, nous avons constaté
  que… »), jamais comme un test chiffré : David n'a pas donné de chiffres de précision, n'en invente aucun.
- Les lecteurs de documents sont une CATÉGORIE : ne nomme aucune app concurrente et ne lui attribue aucune
  faiblesse (skill, section 16). Décris ce dont un reçu a besoin et ce qu'un outil fait pour des documents.
- Ce que fait ReFound pour chaque problème vient UNIQUEMENT de facts/product.md : nom réel du produit
  (enrichissement), date limite de retour estimée, garanties quand l'information est disponible, noms de
  cartes (carte physique ou Apple Pay / Google Pay), mode retour (code-barres du reçu quand il a été détecté),
  reçus longs en plusieurs parties.
- La solution 100 % automatique est une VISION, pas une fonctionnalité : au plus une phrase, au conditionnel
  (« un jour, peut-être »), jamais dans un titre, une meta ou une promesse.
- Les faits externes (ex. pourquoi Apple Pay affiche d'autres chiffres) se vérifient à la source officielle
  (Apple, Google) comme tout autre fait.

## 4. Ce qu'on ne dévoile JAMAIS (pour ne pas se faire copier)

On partage les PROBLÈMES et le RÉSULTAT pour l'utilisateur, jamais le COMMENT :
- aucun fournisseur, modèle d'IA ou d'OCR, technique de lecture, de découpage ou de reconnaissance ;
- aucune méthode d'enrichissement (comment on trouve le produit, la fiche, l'image ou la garantie),
  aucune source de données, aucune « recette » par marchand ;
- aucun taux de précision interne, aucune architecture, aucun nom de composant interne ;
- aucune fonctionnalité future au-delà de la phrase de vision de la section 3.
En cas de doute : décrire ce que voit l'utilisateur dans l'app, pas ce qui se passe derrière.

## 5. Série « Ce que ReFound a appris » (sujets à traiter, un à la fois, dans l'ordre)

Règle (David, 18 décembre 2026) : un article = UN point. Ne pas couvrir dans un article les sujets prévus
pour d'autres articles de la série ; y renvoyer une fois qu'ils sont publiés.

Avant chaque sujet, vérifier la cannibalisation avec le sitemap. Pages codées déjà en ligne sur des sujets
voisins (ne pas viser la même intention, y renvoyer) : /blog/comment-faire-retour-magasin-avec-telephone,
/blog/recu-efface-quoi-faire, /blog/comment-numeriser-recus-application-mobile,
/blog/comment-choisir-application-recus.

1. Pilier (comparaison, intention d'achat) : pourquoi un scanner de documents ou la photo dans la galerie ne
   suffit pas pour des reçus, et ce qu'il faut vraiment pour un retour ou une garantie. Les problèmes vus en
   un an (sections 1 et 3), ce que fait ReFound pour chacun (facts/product.md). — publié : scanner-recus-scanner-documents (18 décembre 2026 ; resserré le même jour sur le cadrage des
   reçus longs et la lecture sans compréhension, à la demande de David).
2. Savoir ce qui est sur son reçu : les lignes abrégées décodées (79 % des lignes de nos reçus de test font
   20 caractères ou moins), exemples réels du kit. — publié : comprendre-recu-lignes-abregees (20 décembre 2026).
3. Apple Pay et Google Pay : pourquoi les derniers chiffres sur le reçu ne sont pas ceux de votre carte, et
   comment reconnaître la bonne carte au comptoir (vérifier chez Apple et Google ; noms de cartes dans ReFound). — publié : apple-pay-4-derniers-chiffres-recu (22 décembre 2026).
4. Scanner un reçu long (Costco, épicerie, rénovation) sans perdre de lignes : ce qui se perd avec une seule
   photo ; reçus longs en plusieurs parties dans ReFound. — publié : scanner-long-recu (24 décembre 2026).
5. Retrouver un article acheté il y a des mois quand le reçu dit « HLT NEO WK 4LB » : chercher avec ses
   propres mots, en français ou en anglais (constats de recherche ci-dessus ; recherche par article = Pro). — publié : retrouver-recu-achat (25 décembre 2026).
6. Le retour au comptoir avec son téléphone, vu sous l'angle du code-barres du reçu : seulement si l'angle
   ne recoupe pas /blog/comment-faire-retour-magasin-avec-telephone ; sinon, intégrer ce constat au pilier.
   Angle donné par David le 18 déc. 2026 : le code-barres ne contient pas l'achat, il dit au magasin où trouver
   la transaction dans son système ; ReFound reproduit ce code-barres ; un faux code-barres ne marche pas.
   — publié : code-barres-recu-retour (27 décembre 2026 ; angle « ce que contient le code-barres » distinct de la page codée
   sur le retour avec son téléphone, qui garde les étapes au comptoir).
