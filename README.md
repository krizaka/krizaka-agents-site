# Krizaka Agents

[English](#english) · [Français](#français)

## English

The information site of Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com): six pages, in English and in French,
that say how we ship our products with coding agents. Krizaka Agents is in development and used internally.
Its code is private: this repository holds only the site.

### How the site stays true

- The words are ours, in `site/content/pages/` and `site/messages/`.
- The figures are read from Krizaka Agents. `site/data/bundle/` holds that small public extract, and `site/data/bundle.lock.json`
  names the commit it was read at and its sha256. Every page shows that date.
- The pages say what Krizaka Agents does, not how it is built. The tests refuse an architecture view, the name of its runtime and
  a link to a repository that is not public.
- One command refreshes it, and changes nothing when nothing public changed:

  ```bash
  cd site && npm ci
  node scripts/bundle.mjs sync --from <krizaka-agents checkout>
  ```

- Only an explicit list of figures and closed sets of words can enter the extract. The tests refuse anything else, and refuse the sentences
  that stopped being true. The founder's name is checked apart, against a keyed secret (`site/scripts/founder-name-guard.mjs`).

### The film of the home page

The home follows one ticket, from the GitHub board to its merge and back to the real console. The console is the real one; the GitHub
cards are redrawn on paper with our real way of naming. The tickets and the figures are invented. Record it again at each release of
Krizaka Agents, after the bundle is refreshed (the console's header shows the release of the lock):

```bash
cd site && npm ci && npx playwright install chromium
npm run film -- --from <krizaka-agents checkout>
```

- It reads the checkout and changes nothing in it; no live service is reached. It needs `ffmpeg` with libx264 and libsvtav1, and
  takes a few minutes. `--only wide-dark` records one version, `--stills <dir>` writes pictures to look at and no film,
  `--master <dir>` keeps the lossless film and the files made from it there and leaves the site as it is.
- `site/film/story.json` holds the times of the seven steps, `site/film/world.mjs` the console's invented data,
  `site/film/stage/board.mjs` the invented cards of the board, `site/film/stage/` the paper, the birds and the camera,
  `site/film/record.mjs` the recording.
- The result is `site/public/film/`: a wide and a phone framing, in both themes, each as AV1, as MP4 and as a poster. The captions
  are page text (`site/messages/`), in step with `story.json`; look at the pictures before you commit them.
- The film has no sound. A voice would be one sound file per language, cut on the times of `story.json`, and never turned on by itself.

### Work on it

Node 22 or later. `npm run dev` serves the site; `npm run lint`, `npm test` and `npm run build` are the checks, all in `site/`. After a
build, `npm test` also opens the built pages in Playwright's Chromium.
The rules of the repository are in [AGENTS.md](AGENTS.md).

## Français

Le site d'information de Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com/fr/) : six pages, en français et en
anglais, qui disent comment nous livrons nos produits avec des agents de code. Krizaka Agents est en développement et utilisé en
interne. Son code est privé : ce dépôt ne contient que le site.

### Comment le site reste vrai

- Les mots sont les nôtres, dans `site/content/pages/` et `site/messages/`.
- Les chiffres sont lus dans Krizaka Agents. `site/data/bundle/` garde ce petit extrait public, et `site/data/bundle.lock.json`
  nomme le commit lu et son sha256. Chaque page montre cette date.
- Les pages disent ce que fait Krizaka Agents, pas comment il est construit. Les tests refusent une vue d'architecture, le nom de
  son moteur et un lien vers un dépôt qui n'est pas public.
- Une commande le rafraîchit (ci-dessus), et ne change rien quand rien de public n'a changé.
- Seule une liste explicite de chiffres et d'ensembles fermés de mots peut entrer dans l'extrait. Les tests refusent tout le reste, et les phrases
  qui ne sont plus vraies.

### Le film de l'accueil

L'accueil suit un ticket, du tableau GitHub à sa fusion puis à la vraie console. La console est la vraie ; les cartes GitHub sont
redessinées sur papier avec notre vraie façon de nommer ; les tickets et les chiffres sont inventés. On refait le film à chaque version de Krizaka Agents avec la commande ci-dessus (`npm run film`) ; elle ne touche à aucun service en marche. Les légendes sont
le texte de la page, dans les deux langues.

## License

[Apache-2.0](LICENSE)
