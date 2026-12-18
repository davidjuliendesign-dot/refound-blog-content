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
- **Le reçu-cadeau donne presque toujours un crédit, pas un remboursement** (Apple, Best Buy : carte-cadeau
  du magasin). Voir retourner-cadeau-noel.

## 3. Apprentissages de David (terrain, utilisateurs, app)

À remplir par David : ce que les utilisateurs demandent, les problèmes rencontrés en magasin, ce que l'app
réussit ou rate. Rien n'est écrit ici sans lui.
