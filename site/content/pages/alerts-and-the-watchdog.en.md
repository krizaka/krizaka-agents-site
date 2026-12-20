---
title: "Alerts and the watchdog: every alert has an owner"
description: "A watchdog with no model reads the machine and GitHub; every alert stays in one table until someone takes it or a proof closes it."
---

### § 1 — An alert that fades away never existed

A notification appears, then disappears, and nobody knows whether it was read. Ours send nothing to the screen. An alert is a
row in one table, and it stays there until it is dealt with.

### § 2 — One table, three states

An alert is open, taken or resolved. Taking it requires a name and a note: who looked, and what they decided. Resolving it
requires a proof: what shows it is fixed. The same problem seen twice stays one row. An open alert is never deleted.

Taking an alert is not a way to bury it: after {{ackHours}} hours, one that is still not resolved opens again. And one that stays open for {{staleDays}}
days with nobody on it is itself reported.

<!--view:alert_life-->

### § 3 — Three routes, so the right reader sees it

- **The CTO session, at once.** The few cases that cannot wait, such as a control tower that no longer answers or the same failure on many pull requests.
- **The control tower.** A change stopped on its way to the main branch, or one that waits for its review.
- **The hourly digest.** Everything else, gathered in one summary per line of work rather than one interruption each.

The route of each kind of alert is written in a file, not chosen on the spot.

### § 4 — The watchdog reads, it does not repair

The watchdog is ordinary code, with no model. Every {{watchdogMinutes}} minutes it reads the machine: the scheduled jobs, the
sessions, the services. It reads GitHub less often, at least {{watchdogGithubMinutes}} minutes apart. It writes to GitHub in one case
only: when a check failed for a known passing reason, such as a service that did not answer, it runs that check again, once.

### § 5 — The table never decides

The table exists so that nothing is missed. It is a copy, and a copy can be late. Before anything is merged or called done, the
answer is read on GitHub.

[The story as told on 13 November 2026: how our agent teams talk →](https://blog.krizaka.com/story/how-our-agent-teams-talk/)
