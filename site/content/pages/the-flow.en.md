---
title: "The flow: from ticket to merged pull request"
description: "How a ticket becomes a merged pull request with Krizaka Agents: a plan made by code, one session, refusals, a review, GitHub's merge queue."
---

### § 1 — From ticket to alert, in seven stations

Everything starts from a ticket, with its « Done when » lines: what must be true once the work is done. A ticket that does not
say which files it touches is not started. From there, each ticket has one workflow that follows it until it is merged.

*Fig. 1 — The flow: ticket → plan → session → pull request → review → merge → alerts.*

### § 2 — The control tower plans, in code

The control tower is ordinary code, with no model. It makes a pass at least every {{towerPassMinutes}} minutes, and sooner when
something happens: it reads its messages, picks the tickets that are ready, starts their workflows and asks for the reviews that
are due. It wakes an agent only for what no rule can decide, and that agent never writes the fix itself.

<!--view:agents_containers-->

### § 3 — One session, one ticket

A session has no screen. It has a ticket, instructions generated from that ticket, a working copy of its own and caps on its
turns, its budget and its minutes. It always starts the same way: a declared agent, its listed tools, a fixed version of Claude Code.
When it ends, it reports each « Done when » line with a proof: a test, a run, a link or a capture.

### § 4 — Review, then GitHub's merge queue

The pull request of Krizaka Agents or of one of our open products waits for a review: first by code, then by a read-only agent
that did not write the change. The verdict holds for that exact version of the code. A sensitive change (security, a release, a workflow) is judged
by the CTO session. Our other repositories land on green checks alone.

<!--view:pr_life-->

A change that passes goes to GitHub's merge queue, where the repository has one: the checks run again on the real mix with the
main branch. A change
the queue sends back is not queued again as it is: it needs a new version.

### § 5 — After the merge

The merge closes the ticket. What breaks later is an alert, with an owner and, to close it, a proof: that is the page
« Alerts and the watchdog ».

[The story as told on 3 December 2026: five simple ideas that hold the factory →](https://blog.krizaka.com/story/before-krizaka-agents-1-3-0/)
