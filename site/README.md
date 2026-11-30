# Site des annonces

Un site statique : une page « tous les biens », une page par bien, et un formulaire pour ajouter des biens.
Toutes les annonces sont dans un seul fichier : `data/listings.json`.

| Page | Rôle |
|---|---|
| `index.html` | Tous les biens, avec filtres vente / location, type et recherche. Les biens vendus ou loués s’affichent à part. |
| `bien.html?b=<slug>` | La page d’un bien : photos, prix, simulateur de crédit (vente), plan (terrain), carte satellite, bouton WhatsApp qui cite le bien et sa référence. |
| `ajouter.html` | Formulaire qui produit la fiche d’un bien, ou le fichier `listings.json` complet. |
| `visualisation.html`, `vue-reelle.html` | Pages 3D propres au terrain de Gammarth. |

## Ajouter un bien

1. Ouvrir `ajouter.html` et remplir la fiche (ou choisir un bien existant pour le modifier).
2. Déposer les photos dans le dossier indiqué, par exemple `biens/villa-s4-la-soukra/`.
3. Cliquer sur « Copier le fichier complet » et remplacer le contenu de `data/listings.json`.
4. Committer et publier. La page est en ligne à `bien.html?b=<slug>`.

Pour marquer un bien vendu ou loué, changer son `status` en `vendu` ou `loue` : il quitte la liste et rejoint « Vendus & loués ».

## Format d’un bien

```json
{
  "slug": "terrain-gammarth",          // adresse de la page, unique
  "ref": "ZI-001",                     // référence affichée et envoyée dans WhatsApp
  "status": "disponible",              // disponible | reserve | vendu | loue
  "transaction": "vente",              // vente | location
  "type": "Terrain",
  "title": "…", "city": "…", "area": "…", "headline": "…",
  "description": ["paragraphe 1", "paragraphe 2"],
  "price": { "amount": 3400, "unit": "m2" },   // unit : total | m2 | mois ; ou { "onRequest": true }
  "surface": 904, "rooms": null,
  "specs": [{ "label": "Façade", "value": "17,35 m" }],
  "features": ["Vue dégagée"],
  "photos": ["biens/terrain-gammarth/vue.jpg"],
  "plot": { "front": 17.35, "depth": 42.2 },   // terrains seulement, sinon null
  "location": { "lat": 36.8985, "lng": 10.307, "radius": 420, "exact": false },
  "links": [{ "label": "…", "href": "visualisation.html" }],
  "date": "2026-11-28"
}
```

Les coordonnées de la conseillère (nom, téléphone, lien Tally, Instagram) sont dans le bloc `agent` en haut du même fichier.

## Tester en local

Les pages chargent `data/listings.json` : il faut un petit serveur, pas un double-clic.

```
cd site && python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.
