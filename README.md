# NutriSport

Application web (PWA) de suivi **nutrition + musculation**, pensée pour l'iPhone. Elle tient en un seul fichier HTML, sans serveur ni compte : les données restent sur ton appareil.

## Fonctionnalités

- **Nutrition**
  - Recherche parmi environ 960 aliments, avec un code couleur (vert / orange / rouge) et des conseils selon ton objectif.
  - Scan de code-barres et aliments personnalisés.
  - Constructeur de plats et de recettes.
  - **Mode de cuisson** : huile d'olive, beurre végétal ou sans matière grasse, avec la dose (1 c. à café ou 1 c. à soupe), ajouté aux calories et aux lipides. Pour les aliments qui se cuisent forcément (œufs au plat, steaks, escalopes…), la dernière matière grasse utilisée est proposée d'office.
- **Journal**
  - Anneau calorique, macros (protéines, lipides, glucides, fibres) et bilan énergétique du jour.
  - Hydratation, pas, courbe de poids et bilan des 7 derniers jours.
  - Courbe d'insuline estimée selon l'heure des repas, avec zones de digestion et fenêtres d'entraînement conseillées (estimation indicative, pas une mesure).
- **Sport**
  - Routines avec supersets, séances chronométrées, temps de repos et historique.
  - Estimation des calories dépensées (MET par type d'exercice).
- **Thèmes** de couleur, **export / import** des données en JSON.

## Comment l'app calcule tes objectifs

| Élément | Calcul |
|---|---|
| Métabolisme de base | Katch-McArdle sur la masse maigre si la masse grasse (InBody) est renseignée, sinon Mifflin-St Jeor |
| Dépense hors sport | métabolisme × activité du quotidien (1,2 assis · 1,35 normale · 1,5 debout) |
| **Objectif calorique** | dépense hors sport − **déficit visé** (perte 450 · recompo 300 · prise −250, modifiable) |
| **Protéines** | 2,0 g/kg (perte, recompo) · 1,8 g/kg (prise), modifiable |
| **Jours de séance** | objectif + bonus (kcal) les jours cochés ou quand une séance est enregistrée |
| **Lipides / glucides** | lipides manuels ou 28 % des kcal · glucides = le reste |
| **Zone de déficit** | déficit min – max (ex. 300–500), visible dans l'accueil, le bilan du jour (avec ce qu'il reste à manger) et le graphique 7 jours |
| Bilan du jour | (dépense hors sport + pas au-delà de 5 000 + séances) − apport |

L'objectif est une limite fixe : les jours de séance, le sport creuse le déficit en plus. Les calories et les protéines peuvent aussi être fixées à la main dans le profil.

## Installer sur iPhone

1. Héberger le dépôt avec GitHub Pages (Settings → Pages → branche `main`, dossier racine).
2. Ouvrir `https://<utilisateur>.github.io/NutriSport/` dans **Safari**.
3. Partager → **Sur l'écran d'accueil**.

L'app s'ouvre alors en plein écran, respecte l'encoche et la barre d'accueil, et fonctionne **hors ligne** grâce au service worker (`sw.js`).

## Tes données

Tout est stocké dans le `localStorage` du navigateur, **sur cet appareil uniquement**. Pense à faire régulièrement **Profil → Exporter** : l'app te le rappelle. Le fichier `.json` se réimporte sur un autre appareil.

## Structure

```
nutrisport.html         l'application (HTML + CSS + JS)
index.html              redirection vers l'app
manifest.webmanifest    manifeste PWA
sw.js                   service worker (mode hors ligne)
icons/                  icônes 180 / 192 / 512 / maskable
apple-touch-icon.png    icône iOS 180 px
```

Les valeurs nutritionnelles sont indicatives. Les données de référence pour la France sont celles de la table [Ciqual de l'Anses](https://ciqual.anses.fr/) (version 2025). Toutes les valeurs sont données **pour 100 g** ; les aliments vendus à l'unité (biscuits, portions de fromage, verres…) ont en plus une portion par défaut. Les glucides s'entendent **hors fibres**, comme sur les étiquettes françaises. Les viandes sont comptées **cuites sans matière grasse** : la matière grasse se rajoute avec le mode de cuisson. Les viandes courantes (hachés, blanc de poulet, escalopes, rumsteck, bavette, faux-filet, filet mignon, saumon) existent aussi en version **crue** : pèse la viande avant cuisson et choisis l'entrée « cru »/« crue ». Les poissons sans mention de cuisson (cabillaud, lieu…) ont déjà des valeurs crues.
