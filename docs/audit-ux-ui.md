# Audit UX/UI

Pages auditées : Parcours (accueil), Cartes, Contact, plus `/realisations` (redirection) et une 404. Réalisations est masquée.

Méthode : serveur de dev, pages ouvertes dans le navigateur, mesures du DOM par script (géométrie, contraste calculé, cibles tactiles, débordements, sauts de ligne mot à mot, ordre de tabulation) à 390, 768, 1024 et 1440 px, en thème clair et sombre (`prefers-color-scheme` émulé). La fenêtre de capture ne se redimensionne pas : il n'y a pas de captures aux quatre largeurs, les constats viennent des mesures. Le contraste n'a été calculé qu'à 390 et 1440 px.

## Corrigé

Un commit par correction, `npm run check` vert à chaque fois.

1. **Accroche de l'accueil** ([Parcours.css](../src/pages/Parcours.css)). Elle était limitée à 40 caractères, sur 3 lignes avec « transition écologique » seule en dernière ligne. Elle prend maintenant toute la largeur du contenu avec `text-wrap: balance`. Elle tient sur une ligne dès 1200 px : la taille suit la largeur du conteneur (`cqw`), sans coupure de mot. Elle tient sur 2 lignes équilibrées à 768 et 1024 px et sur 3 lignes à 390 px. Le texte est uniforme : aucun mot n'a de couleur ou de graisse propre.
2. **Statut de recherche.**
   - Il n'est pas dans l'en-tête ni sous l'accroche.
   - Il manquait dans le pied de page. Il y figure maintenant, en petit.
   - Il était dans le bloc CV de Contact. Il est maintenant en tête de page, sous l'intro.
   - Le texte vient de `site.json › recherche` dans les deux cas. Un test a été ajouté pour le pied de page.
3. **Expérience : hauteur instable au survol d'une puce.** L'image changeait de proportions (article de 1620 à 1390 px à 390 px, de 743 à 730 px à 1440 px). Le cadre est maintenant de ratio fixe 4/3 avec `object-fit: contain` ([ExperienceList.css](../src/components/ExperienceList.css)). La hauteur est identique pour les 4 puces, aux 4 largeurs, et l'image reste centrée (décalage 0).
4. **Expérience : focus perdu au clavier.** Le carrousel était remonté (`key`) à chaque survol ou focus d'une puce. En tabulant depuis la dernière puce, le focus passait sur `body` et un appui de Tab était perdu. Le carrousel n'est plus remonté : il revient à la première image quand la série change ([Carrousel.tsx](../src/components/Carrousel.tsx)). Le focus passe maintenant directement à « Image 1 ».
5. **Points du carrousel : cibles tactiles.** Ils mesuraient 28 × 44 px. Ils font 44 × 44 px sous 768 px ([Carrousel.css](../src/components/Carrousel.css)), sans débordement à 390 px.

## Vérifié, rien à corriger

- **Alignements** : titre, filet, accroche, bande de cartes, plan et Expérience ont les mêmes bords gauche et droit (112,5 / 1312,5 à 1440 ; 17,8 / 357,3 à 390). « Voir les 30 cartes » est aligné sur le bord droit de la bande.
- **Plan de métro** :
  - aucun débordement, aucune superposition, aucun mot coupé (aux 4 largeurs) ;
  - une ligne par date ;
  - les 4 boutons « Voir le détail / Fermer » font 108 × 44 px.
- **Bande de cartes** : 8 vignettes égales, sans défilement. Chaque vignette est un lien avec un nom accessible. Poids de 85 à 208 Ko, toutes inférieures à 400 Ko.
- **Navigation** :
  - menu Parcours, Cartes, Contact, sans Réalisations ;
  - `/realisations` redirige vers `#/` ;
  - la 404 est propre ;
  - chaque route a un `<title>` et une `<meta description>`.
- **Accessibilité** :
  - contraste ≥ 4,5:1 sur tout le texte, y compris le gris mono et les légendes en sombre. Les deux alertes du script (1,16:1 sur `.experience__texte`) sont de faux positifs : `color-mix` n'est pas lu par le script ;
  - focus visible partout, sauf `main:focus` volontairement sans contour ;
  - ordre de tabulation logique ;
  - aucune image sans `alt` ;
  - pas d'autre cible tactile < 44 px ;
  - `prefers-reduced-motion` géré dans le CSS et pour la caméra et la rotation (`jumpTo`).
- **Mobile 390 px** : pas de scroll horizontal. L'image d'Expérience est sous le texte, avec flèches et points de 44 px.
- **Console** : aucune erreur ni avertissement sur les 5 routes, aux 4 largeurs, dans les 2 thèmes.
- **Confidentialité** :
  - aucun numéro de téléphone dans `src/`, `public/` ni dans le texte de `cv.pdf` ;
  - ni `CV/`, ni `real/`, ni `.backup/` dans `dist/`.

## À décider (goût ou éditorial, non modifié)

1. **Titre « Paul Goullencourt » + accroche.** Le titre en 60 px et l'accroche à ~22 px donnent un contraste d'échelle fort. L'accroche d'une seule ligne est assez petite : on peut la grossir, mais elle passerait alors sur 2 lignes à 1440 px.
2. **Accroche à 390 px.** Elle fait 3 lignes à 18 px. Tenir 2 lignes imposerait ~13 px, ce qui est illisible, donc non retenu.
3. **Bande de cartes à ≤ 900 px.** Elle passe en 2 rangées de 4 (vignettes égales, sans défilement). Une seule rangée de 8 ferait des vignettes de 40 px à 390 px.
4. **Vignettes en `loading="lazy"` au premier écran.** À 1440 × 900, la bande est visible sans défiler. Passer les 4 premières en `eager` accélérerait un peu l'affichage ; c'est négligeable aujourd'hui (images de 85 à 208 Ko).
5. **Vignettes à 1080 px de large** affichées à 80–170 px. Des miniatures de ~400 px économiseraient la moitié du poids de la bande (~1 Mo en tout), au prix d'un second jeu d'images à maintenir.
6. **Statut de recherche en double sur Contact** (en tête et dans le pied de page), conformément à la consigne. À trancher si la répétition gêne.
7. **Images d'Expérience en cadre 4/3.** Les portraits comme « objets intégrés OSM » (830 × 1116) sont lettre-boxés, donc plus petits ; les paysages sont pleins. L'alternative est un cadre portrait, au prix d'images paysage plus petites.
8. **`dist/realisations/` (4,1 Mo).** Les visuels de la rubrique masquée sont publiés alors qu'ils ne sont référencés par aucune page. Ce n'est pas confidentiel (dossier public), mais c'est du poids mort tant que Réalisations reste masquée.
9. **Plan de métro : lignes de 4 colonnes à 1440 px.** Le tracé commence ~4 px à gauche du bord de contenu, ce qui est voulu pour la station. L'alignement du texte, lui, est exact.
10. **404 : `<meta description>` générique.** C'est celle de l'accueil, ce qui est acceptable.
11. **Lien LinkedIn modifié dans `site.json`** : modification éditoriale non faite par l'audit, laissée non commitée dans l'arbre de travail.
