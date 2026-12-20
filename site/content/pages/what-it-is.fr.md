---
title: "Krizaka Agents : comment nous livrons avec des agents"
description: "Nous construisons nos produits avec des agents IA. Voici comment : une session par ticket, des contrôles qui refusent, une personne qui décide. Pas à vendre."
---

**En bref** — Des agents IA écrivent les changements de nos produits. Des contrôles peuvent les refuser, un autre agent les relit, et une personne garde chaque décision qui ne peut pas se défaire.

**Pour les ingénieurs** — Ce qui entoure Claude Code pour livrer : une session par ticket, des hooks et des contrôles qui refusent, une pull request, une relecture, une fusion que GitHub contrôle.

> **Nous construisons nos produits avec. Il n'est pas à vendre pour l'instant.**

*Statut : en développement · utilisé en interne.*

Aujourd'hui : {{agentTypes}} sortes d'agents en {{agentFamilies}} familles, {{teams}} équipes, {{hooks}} hooks autour du travail d'une session et {{denyRules}} règles de ce qu'une session ne peut jamais faire. Ces chiffres sont lus dans le code de Krizaka Agents, jamais écrits ici à la main.

<!--write-->

### § 1 — Ce que c'est

Krizaka Agents, c'est ce que nous mettons autour des modèles d'IA pour que leur travail soit fiable. Chaque changement part d'un
ticket, passe par des contrôles qui peuvent le refuser, devient une pull request (une proposition de changement du code)
et ne rejoint la branche principale qu'une fois ses contrôles verts. Les sessions tournent dans Claude Code ;
c'est lui qui fournit la boucle d'agent, pas nous. Nous construisons le reste : choisir le prochain ticket, démarrer la session,
refuser ce qui casse une règle, relire, fusionner, surveiller.

<!--view:agents_context-->

C'est un seul paquet, avec une seule commande, `kg`. Le travail long tourne en flux durables, sur la bibliothèque libre DBOS :
un flux interrompu reprend là où il s'était arrêté.

### § 2 — Trois règles, dont tout le reste découle

1. **GitHub est la source.** Ce que nous gardons en local est une copie, pour montrer et pour avertir.
2. **Pas de modèle là où la réponse doit être certaine.** Ce qui planifie et démarre une session, les contrôles qui refusent, l'étape qui fusionne et le moniteur qui lève les alertes sont du code ordinaire.
3. **Ce que les agents se disent est écrit.** Un commit, une pull request, ou un message gardé jusqu'à ce qu'il soit lu : jamais une conversation qui disparaît.

### § 3 — Qui décide

Une personne a le dernier mot sur l'argent, le juridique, les comptes et tout ce qui ne peut pas se défaire. Dans ces limites, un
agent IA qui joue le rôle de responsable technique écrit les tickets et tranche les questions sensibles. Du code ordinaire, la
tour de contrôle, mène la routine : quoi démarrer, quoi faire relire, quoi fusionner. Une session propose ; elle ne fusionne
jamais son propre changement.

### § 4 — Où nous en sommes

C'est notre propre technologie, celle avec laquelle nous construisons nos produits. Elle évolue chaque semaine. Elle n'est ni en
vente ni en libre-service, et son code reste privé. Ce site montre la méthode ; il n'y a rien à acheter ni à demander ici.

### Ce qui n'est pas encore prouvé
- Ce qu'elle fait gagner en temps ou en argent : nous n'en publions aucune mesure.
- La même méthode avec un autre agent que Claude Code.

[Le récit, tel qu'écrit le 15 novembre 2026 : l'architecture de Krizaka Agents →](https://blog.krizaka.com/fr/story/the-architecture-of-krizaka-agents/)
