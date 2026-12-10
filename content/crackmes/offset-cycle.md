---
title: "offset-cycle"
date: 2026-12-08
platform: "picoCTF"
category: "pwn"
difficulty: "Medium"
points: 30
format: "ELF"
time: "30 min"
minutes: 30
tags: ["ret2win", "stack overflow", "automation"]
class: ["Buffer overflow"]
---

**Goal:** a straightforward ret2win where the source is given — read the buffer size, find the real crash offset, and drive it with a reusable solve script.

## Recon

What the challenge presents:

![challenge prompt](/img/crackmes/offset-cycle/challenge.png)

![file](/img/crackmes/offset-cycle/file.png)

![checksec](/img/crackmes/offset-cycle/checksec.png)

Source is provided:

![source.c](/img/crackmes/offset-cycle/source.png)

## Exploit

A reusable pwntools solver — feed it the binary name and the total offset:

![solve script](/img/crackmes/offset-cycle/solve.png)

The workflow end to end:

![workflow](/img/crackmes/offset-cycle/workflow.png)

1. Read `source.c`
2. Buffer size here was **18**
3. In gdb, send `cyclic 300`
4. Crash offset was **30** — so 12 bytes past the buffer
5. Run `solve.py`, enter the binary name, enter total offset 30
6. Flag:

![flag](/img/crackmes/offset-cycle/flag.png)
