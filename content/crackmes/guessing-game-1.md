---
title: "Guessing Game 1"
date: 2026-12-10
platform: "picoCTF"
category: "pwn"
difficulty: "Hard"
points: 50
arch: "x86-64"
format: "ELF"
time: "1 h"
minutes: 60
status: "wip"
tags: ["guessing game", "overflow"]
class: ["Buffer overflow"]
---

**Goal:** guess the right number, then abuse the name prompt that follows. Still working through it. (In progress.)

## Recon

![file](/img/crackmes/guessing-game-1/file.png)

![checksec](/img/crackmes/guessing-game-1/checksec.png)

The initial output:

![run](/img/crackmes/guessing-game-1/run.png)

After running a guessing script to get past the number:

![guessed](/img/crackmes/guessing-game-1/guessed.png)

It then asks for a name — enter it and the program congratulates you and loops back to the start.

## Static analysis

In Ghidra, `main`:

![main in Ghidra](/img/crackmes/guessing-game-1/main.png)

And `do_stuff()`:

![do_stuff](/img/crackmes/guessing-game-1/do-stuff.png)
