---
title: "Krizaka Agents: how we ship with coding agents"
description: "We build our products with AI agents. Here is how: one session per ticket, checks that refuse, a person who decides. Not for sale."
---

**In short** — AI agents write the changes to our products. Checks can refuse them, another agent reviews them, and a person keeps every decision that cannot be undone.

**For engineers** — What surrounds Claude Code to ship work: one session per ticket, hooks and checks that refuse, a pull request, a review, a merge that GitHub checks.

> **We build our products with it. It is not for sale for now.**

*Status: in development · used internally.*

Today: {{agentTypes}} kinds of agents in {{agentFamilies}} families, {{teams}} teams, {{hooks}} hooks around a session's work and {{denyRules}} rules of what a session may never do. These figures are read from the code of Krizaka Agents, never typed here.

<!--write-->

### § 1 — What it is

Krizaka Agents is what we put around AI models so their work can be trusted. Every change starts from a ticket, goes through
checks that can refuse it, becomes a pull request (a proposed change to the code) and reaches the main branch only
once its checks are green. The sessions run in Claude Code; Claude Code provides the agent loop, not us. What we
build is the rest: choosing the next ticket, starting the session, refusing what breaks a rule, reviewing, landing, watching.

<!--view:agents_context-->

It is one package with one command, `kg`. The long work runs as durable workflows, on the open-source library DBOS: a
workflow that is interrupted picks up where it stopped.

### § 2 — Three rules everything else follows

1. **GitHub is the source.** What we keep locally is a copy, used to show and to warn.
2. **No model where the answer must be certain.** What plans and starts a session, the checks that refuse, the step that lands a change and the monitor that raises alerts are ordinary code.
3. **What agents tell each other is written down.** A commit, a pull request, or a message kept until it is read: never a conversation that disappears.

### § 3 — Who decides

A person has the last word on money, legal matters, accounts and anything that cannot be undone. Within those limits, an AI
agent in the role of technical lead files the tickets and settles the sensitive questions. Ordinary code, the control tower,
runs the routine: what to start, what to review, what is ready to land. A session proposes; it never merges its own change.

### § 4 — Where we are

This is our own technology, the one we build our products with. It changes every week. It is neither on sale nor self-service,
and its code stays private. This site shows the method; there is nothing to buy or to request here.

### What is not proven yet
- What it saves in time or money: we publish no measure of it.
- The same method with an agent other than Claude Code.

[The story as told on 15 November 2026: the architecture of Krizaka Agents →](https://blog.krizaka.com/story/the-architecture-of-krizaka-agents/)
