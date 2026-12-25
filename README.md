# Krizaka Agents

[English](#english) · [Français](#français)

## English

The information site of Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com): six pages, in English and in French,
that say how we ship our products with coding agents. Krizaka Agents is in development and used internally.
Its code is private: this repository holds only the site.

### How the site stays true

- The words are ours, in `site/content/pages/` and, for the home, `site/messages/`.
- The figures are read from Krizaka Agents. `site/data/bundle/` holds that small public extract, and `site/data/bundle.lock.json`
  names the commit it was read at and its sha256. Every page but the home shows that date.
- The pages say what Krizaka Agents does, not how it is built. The tests refuse an architecture view, the name of its runtime and
  a link to a repository that is not public.
- One command refreshes it, and changes nothing when nothing public changed:

  ```bash
  cd site && npm ci
  node scripts/bundle.mjs sync --from <krizaka-agents checkout>
  ```

- Only an explicit list of figures and closed sets of words can enter the extract. The tests refuse anything else, and refuse the sentences
  that stopped being true. The founder's name is checked apart, against a keyed secret (`site/scripts/founder-name-guard.mjs`).

### The console on the home page

The home shows the real console of Krizaka Agents, as stills and as short silent recordings, answered with neutral demo data: the
products, the teams, the tickets and the figures are examples. Make them again when the console changes:

```bash
cd site && npm ci && npx playwright install chromium
npm run film -- --from <krizaka-agents checkout>
```

- It reads the checkout and changes nothing in it; no live service is reached. It needs `ffmpeg` with libx264 and libsvtav1, and
  takes a few minutes. It runs `site/film/loops.mjs`, then `site/film/stills.mjs`; `node film/loops.mjs --stills <dir>` writes
  pictures to look at and no recording.
- `site/film/demo-world.mjs` holds the story and its demo data, `site/film/server.mjs` answers the console with it.
- The result is `site/public/media/`, named by `site/lib/media.ts`: each picture in both themes, and in a wide and a narrow cut;
  each recording as AV1, as MP4 and as a poster. Look at the pictures before you commit them.
- A visitor fetches only the recordings of the theme and the cut on the screen, and none under reduced motion.

### Work on it

Node 22 or later. `npm run dev` serves the site; `npm run lint`, `npm test` and `npm run build` are the checks, all in `site/`. After a
build, `npm test` also opens the built pages in Playwright's Chromium.
The rules of the repository are in [AGENTS.md](AGENTS.md).

## Français

Le site d'information de Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com/fr/) : six pages, en français et en
anglais, qui disent comment nous livrons nos produits avec des agents de code. Krizaka Agents est en développement et utilisé en
interne. Son code est privé : ce dépôt ne contient que le site.

### Comment le site reste vrai

- Les mots sont les nôtres, dans `site/content/pages/` et, pour l'accueil, `site/messages/`.
- Les chiffres sont lus dans Krizaka Agents. `site/data/bundle/` garde ce petit extrait public, et `site/data/bundle.lock.json`
  nomme le commit lu et son sha256. Chaque page, sauf l'accueil, montre cette date.
- Les pages disent ce que fait Krizaka Agents, pas comment il est construit. Les tests refusent une vue d'architecture, le nom de
  son moteur et un lien vers un dépôt qui n'est pas public.
- Une commande le rafraîchit (ci-dessus), et ne change rien quand rien de public n'a changé.
- Seule une liste explicite de chiffres et d'ensembles fermés de mots peut entrer dans l'extrait. Les tests refusent tout le reste, et les phrases
  qui ne sont plus vraies.

### La console sur l'accueil

L'accueil montre la vraie console de Krizaka Agents, en images et en courts enregistrements sans son, avec des données de
démonstration neutres : les produits, les équipes, les tickets et les chiffres sont des exemples. On les refait quand la console
change, avec la commande ci-dessus (`npm run film`) ; elle ne touche à aucun service en marche. Un visiteur ne charge que les
enregistrements du thème et de la taille d'écran affichés, et aucun s'il demande moins de mouvement.

## License

[Apache-2.0](LICENSE)
