# Krizaka Agents

[English](#english) · [Français](#français)

## English

The information site of Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com): six pages, in English and in French,
that say how we ship our products with coding agents. Krizaka Agents is in development and used internally. It is not for sale,
and its code is private: this repository holds only the site.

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

### Work on it

Node 22 or later. `npm run dev` serves the site; `npm run lint`, `npm test` and `npm run build` are the checks, all in `site/`.
The rules of the repository are in [AGENTS.md](AGENTS.md).

## Français

Le site d'information de Krizaka Agents, [agents.krizaka.com](https://agents.krizaka.com/fr/) : six pages, en français et en
anglais, qui disent comment nous livrons nos produits avec des agents de code. Krizaka Agents est en développement et utilisé en
interne. Il n'est pas à vendre, et son code est privé : ce dépôt ne contient que le site.

### Comment le site reste vrai

- Les mots sont les nôtres, dans `site/content/pages/` et `site/messages/`.
- Les chiffres et les pièces des schémas sont lus dans Krizaka Agents. `site/data/bundle/` garde ce petit extrait public, et
  `site/data/bundle.lock.json` nomme le commit lu et le sha256 de chaque fichier. Chaque page montre cette date.
- Une commande le rafraîchit (ci-dessus), et ne change rien quand rien de public n'a changé.
- Seule une liste explicite de chiffres et de noms peut entrer dans l'extrait. Les tests refusent tout le reste, et les phrases
  qui ne sont plus vraies.

## License

[Apache-2.0](LICENSE)
