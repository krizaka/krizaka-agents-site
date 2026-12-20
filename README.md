# Krizaka Agents

[English](#english) · [Français](#français)

## English

The information site of Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com): six pages, in English and in French,
that say how we ship our products with coding agents. Krizaka Agents is in development and used internally.
Its code is private: this repository holds only the site.

### How the site stays true

- The words are ours, in `site/content/pages/` and `site/messages/`.
- The figures and the parts of the diagrams are read from Krizaka Agents. `site/data/bundle/` holds that small public extract,
  and `site/data/bundle.lock.json` names the commit it was read at and the sha256 of each file. Every page shows that date.
- One command refreshes it, and changes nothing when nothing public changed:

  ```bash
  cd site && npm ci
  node scripts/bundle.mjs sync --from <krizaka-agents checkout>
  ```

- Only an explicit list of figures and names can enter the extract. The tests refuse anything else, and refuse the sentences
  that stopped being true. The founder's name is checked apart, against a keyed secret (`site/scripts/founder-name-guard.mjs`).

### The film of the home page

The home shows the real console at work, filmed with invented projects, teams and tickets. Record it again at each release of
Krizaka Agents, after the bundle is refreshed (the console's header shows the release of the lock):

```bash
cd site && npm ci && npx playwright install chromium
npm run film -- --from <krizaka-agents checkout>
```

- It reads the checkout and changes nothing in it; no live service is reached. It needs `ffmpeg` with libx264 and libsvtav1, and
  takes a few minutes. `--only wide-dark` records one version, `--stills <dir>` writes pictures to look at and no film.
- `site/film/story.json` holds the times of the five steps, `site/film/world.mjs` the invented data, `site/film/stage/` the paper,
  the birds and the camera, `site/film/record.mjs` the recording.
- The result is `site/public/film/`: a wide and a phone framing, in both themes, each as AV1, as MP4 and as a poster. The captions
  are page text (`site/messages/`), in step with `story.json`; look at the pictures before you commit them.
- The film has no sound. A voice would be one sound file per language, cut on the times of `story.json`, and never turned on by itself.

### Work on it

Node 22 or later. `npm run dev` serves the site; `npm run lint`, `npm test` and `npm run build` are the checks, all in `site/`. After a
build, `npm test` also opens the built home in Playwright's Chromium.
The rules of the repository are in [AGENTS.md](AGENTS.md).

## Français

Le site d'information de Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com/fr/) : six pages, en français et en
anglais, qui disent comment nous livrons nos produits avec des agents de code. Krizaka Agents est en développement et utilisé en
interne. Son code est privé : ce dépôt ne contient que le site.

### Comment le site reste vrai

- Les mots sont les nôtres, dans `site/content/pages/` et `site/messages/`.
- Les chiffres et les pièces des schémas sont lus dans Krizaka Agents. `site/data/bundle/` garde ce petit extrait public, et
  `site/data/bundle.lock.json` nomme le commit lu et le sha256 de chaque fichier. Chaque page montre cette date.
- Une commande le rafraîchit (ci-dessus), et ne change rien quand rien de public n'a changé.
- Seule une liste explicite de chiffres et de noms peut entrer dans l'extrait. Les tests refusent tout le reste, et les phrases
  qui ne sont plus vraies.

### Le film de l'accueil

L'accueil montre la vraie console au travail, filmée avec des projets, des équipes et des tickets inventés. On le refait à chaque
version de Krizaka Agents avec la commande ci-dessus (`npm run film`) ; elle ne touche à aucun service en marche. Les légendes sont
le texte de la page, dans les deux langues.

## License

[Apache-2.0](LICENSE)
