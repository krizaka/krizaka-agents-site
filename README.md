# Krizaka Agents

[English](#english) · [Français](#français)

## English

The information site of Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com): three pages, in English and in French,
that show how a change goes from a ticket to the merge, and who can refuse it. Krizaka Agents is in development and used internally.
Its code is private: this repository holds only the site.

### How the site stays true

- The words are ours, in `site/messages/`, one key per page: the home, the method, the proofs.
- The scenes, the drawings and their motion come from our interface library, [Krizaka UI](https://ui.krizaka.com). None is written here.
- The site shows no figure of Krizaka Agents. The state on the proofs page carries the day we checked it, `CHECKED_ON` in
  `site/lib/site.ts`: read every line of the state again before you change it.
- The pages say what Krizaka Agents does, not how it is built. The tests refuse an architecture view, the name of its runtime and
  a link to a repository that is not public, and the sentences that stopped being true.
- The addresses of the former pages lead to the new ones, in the same language.
- The founder's name is checked apart, against a keyed secret (`site/scripts/founder-name-guard.mjs`).

### Work on it

Node 22 or later. `npm run dev` serves the site; `npm run lint`, `npm test` and `npm run build` are the checks, all in `site/`. After a
build, `npm test` also opens the built pages in Playwright's Chromium.
The rules of the repository are in [AGENTS.md](AGENTS.md).

## Français

Le site d'information de Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com/fr/) : trois pages, en français et en
anglais, qui montrent comment un changement va du ticket à la fusion, et qui peut le refuser. Krizaka Agents est en développement et utilisé en
interne. Son code est privé : ce dépôt ne contient que le site.

### Comment le site reste vrai

- Les mots sont les nôtres, dans `site/messages/`, une clé par page : l'accueil, la méthode, les preuves.
- Les scènes, les dessins et leur mouvement viennent de notre bibliothèque d'interface, [Krizaka UI](https://ui.krizaka.com/fr/).
  Aucun n'est écrit ici.
- Le site ne montre aucun chiffre de Krizaka Agents. L'état, sur la page des preuves, porte le jour où nous l'avons vérifié.
- Les pages disent ce que fait Krizaka Agents, pas comment il est construit. Les tests refusent une vue d'architecture, le nom de
  son moteur, un lien vers un dépôt qui n'est pas public, et les phrases qui ne sont plus vraies.
- Les adresses des anciennes pages mènent aux nouvelles, dans la même langue.

## License

[Apache-2.0](LICENSE)
